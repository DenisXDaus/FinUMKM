import bcrypt from "bcryptjs";
import cookieParser from "cookie-parser";
import cors from "cors";
import dotenv from "dotenv";
import express, { type RequestHandler } from "express";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { authOf, clearSession, requireAuth, setSession } from "./auth.js";
import { prisma } from "./db.js";
import {
  calculateCommission,
  dateOnly,
  getBusinessState,
} from "./finance.js";
import { GeminiError, generateGeminiReply } from "./gemini.js";
import { APP_HELP_GUIDE, getAppHelpReply } from "./appHelp.js";

const backendDir = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(backendDir, "../../.env") });
dotenv.config();

export const app = express();
const allowedOrigins = (process.env.CORS_ORIGIN || "http://localhost:3000")
  .split(",")
  .map((origin) => origin.trim());

app.use(
  cors((req, callback) => {
    const origin = req.headers.origin;
    const forwardedHost = req.headers["x-forwarded-host"];
    const requestHost =
      typeof forwardedHost === "string"
        ? forwardedHost.split(",")[0].trim()
        : req.headers.host;

    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, { origin: true, credentials: true });
      return;
    }

    try {
      if (requestHost && new URL(origin).host === requestHost) {
        callback(null, { origin: false, credentials: true });
        return;
      }
    } catch {
      callback(new Error("Origin tidak diizinkan oleh kebijakan CORS."));
      return;
    }

    callback(new Error("Origin tidak diizinkan oleh kebijakan CORS."));
  }),
);
app.use(express.json({ limit: "1mb" }));
app.use(cookieParser());

class HttpError extends Error {
  constructor(
    message: string,
    public status = 400,
  ) {
    super(message);
  }
}

function asyncRoute(handler: RequestHandler): RequestHandler {
  return (req, res, next) => {
    Promise.resolve(handler(req, res, next)).catch(next);
  };
}

function bodyOf<T extends z.ZodTypeAny>(schema: T, req: express.Request) {
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    throw new HttpError(
      parsed.error.issues.map((issue) => issue.message).join(" "),
    );
  }
  return parsed.data as z.infer<T>;
}

function audit(
  businessId: string,
  actor: string,
  action: string,
  detail: Prisma.InputJsonValue,
) {
  return prisma.auditLog.create({
    data: { businessId, actor, action, detail },
  });
}

const money = z.number().int().min(0).max(2_000_000_000);
const dateString = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const platformSchema = z.enum(["GOFOOD", "GRABFOOD", "SHOPEEFOOD"]);
const businessIdOf = (req: express.Request) => authOf(req).businessId;
const actorOf = (req: express.Request) => authOf(req).userId;
function routeParam(req: express.Request, name: string) {
  const value = req.params[name];
  if (typeof value !== "string") {
    throw new HttpError("Parameter permintaan tidak valid.");
  }
  return value;
}
const refreshState = async (res: express.Response, businessId: string) => {
  res.json(await getBusinessState(businessId));
};

function formatRp(value: number) {
  const num = Math.round(Number(value) || 0);
  const formatted = new Intl.NumberFormat("id-ID").format(Math.abs(num));
  return num < 0 ? `-Rp${formatted}` : `Rp${formatted}`;
}

const feeShape = z.object({
  GOFOOD: z.object({ percent: z.number().int().min(0).max(100), fixedFee: money }),
  GRABFOOD: z.object({ percent: z.number().int().min(0).max(100), fixedFee: money }),
  SHOPEEFOOD: z.object({ percent: z.number().int().min(0).max(100), fixedFee: money }),
});

app.get("/api/health", asyncRoute(async (_req, res) => {
  await prisma.$queryRaw`SELECT 1`;
  res.json({ ok: true, database: "connected" });
}));

app.post("/api/auth/register", asyncRoute(async (req, res) => {
  const input = bodyOf(
    z.object({
      email: z.string().email().max(254).transform((value) => value.toLowerCase()),
      password: z.string().min(8).max(128),
      ownerName: z.string().trim().min(1).max(100),
      businessName: z.string().trim().min(2).max(120),
    }),
    req,
  );
  const passwordHash = await bcrypt.hash(input.password, 12);
  const business = await prisma.$transaction(async (tx) => {
    const user = await tx.user.create({
      data: { email: input.email, passwordHash, name: input.ownerName },
    });
    const newBusiness = await tx.business.create({
      data: {
        ownerId: user.id,
        name: input.businessName,
        platformFees: {
          create: [
            { platform: "GOFOOD", percent: 20, fixedFee: 1000 },
            { platform: "GRABFOOD", percent: 20, fixedFee: 0 },
            { platform: "SHOPEEFOOD", percent: 20, fixedFee: 0 },
          ],
        },
      },
    });
    await tx.auditLog.create({
      data: {
        businessId: newBusiness.id,
        actor: user.id,
        action: "BUSINESS_REGISTERED",
        detail: { email: input.email },
      },
    });
    return { user, business: newBusiness };
  });

  setSession(res, {
    userId: business.user.id,
    businessId: business.business.id,
    email: business.user.email,
  });
  res.status(201).json({
    user: { id: business.user.id, email: business.user.email, name: business.user.name },
    businessId: business.business.id,
  });
}));

app.post("/api/auth/login", asyncRoute(async (req, res) => {
  const input = bodyOf(
    z.object({
      email: z.string().email().max(254).transform((value) => value.toLowerCase()),
      password: z.string().min(1).max(128),
    }),
    req,
  );
  const user = await prisma.user.findUnique({
    where: { email: input.email },
    include: { business: true },
  });
  if (!user || !(await bcrypt.compare(input.password, user.passwordHash))) {
    throw new HttpError("Email atau kata sandi tidak sesuai.", 401);
  }
  if (!user.business) throw new HttpError("Akun belum memiliki profil usaha.", 409);

  setSession(res, {
    userId: user.id,
    businessId: user.business.id,
    email: user.email,
  });
  res.json({ user: { id: user.id, email: user.email, name: user.name } });
}));

app.post("/api/auth/logout", (_req, res) => {
  clearSession(res);
  res.json({ ok: true });
});

app.get("/api/auth/me", requireAuth, asyncRoute(async (req, res) => {
  const auth = authOf(req);
  const user = await prisma.user.findUnique({
    where: { id: auth.userId },
    select: { id: true, email: true, name: true },
  });
  if (!user) throw new HttpError("Akun tidak ditemukan.", 401);
  res.json({ user });
}));

app.get("/api/state", requireAuth, asyncRoute(async (req, res) => {
  await refreshState(res, businessIdOf(req));
}));

app.patch("/api/profile", requireAuth, asyncRoute(async (req, res) => {
  const input = bodyOf(
    z.object({
      businessName: z.string().trim().min(2).max(120),
      culinaryType: z.string().trim().min(1).max(120),
      ownerName: z.string().trim().min(1).max(100),
      location: z.string().trim().max(300),
      startDate: dateString,
      initialCashBalance: money,
      ingredientAlertThreshold: z.number().int().min(1).max(50),
      safeInstallmentRatio: z.number().int().min(5).max(60),
      commissionPresets: feeShape,
    }),
    req,
  );
  const businessId = businessIdOf(req);
  await prisma.$transaction(async (tx) => {
    await tx.business.update({
      where: { id: businessId },
      data: {
        name: input.businessName,
        culinaryType: input.culinaryType,
        location: input.location,
        startDate: new Date(`${input.startDate}T12:00:00.000Z`),
        initialCashBalance: input.initialCashBalance,
        ingredientAlertThreshold: input.ingredientAlertThreshold,
        safeInstallmentRatio: input.safeInstallmentRatio,
        owner: { update: { name: input.ownerName } },
      },
    });
    for (const [platform, fee] of Object.entries(input.commissionPresets)) {
      await tx.platformFee.upsert({
        where: { businessId_platform: { businessId, platform } },
        create: { businessId, platform, ...fee },
        update: fee,
      });
    }
    await tx.auditLog.create({
      data: {
        businessId,
        actor: actorOf(req),
        action: "BUSINESS_PROFILE_UPDATED",
        detail: { businessName: input.businessName },
      },
    });
  });
  await refreshState(res, businessId);
}));

const menuSchema = z.object({
  id: z.string().optional(),
  name: z.string().trim().min(1).max(120),
  category: z.string().trim().min(1).max(80),
  basePrice: money,
  appPrices: z.record(platformSchema, money).optional(),
  recipe: z.array(
    z.object({
      ingredientId: z.string().min(1),
      qtyBase: z.number().int().positive().max(10_000_000),
    }),
  ),
});

app.post("/api/menus/quote", requireAuth, asyncRoute(async (req, res) => {
  const input = bodyOf(
    z.object({
      basePrice: money,
      recipe: z.array(
        z.object({
          ingredientId: z.string().min(1),
          qtyBase: z.number().int().positive().max(10_000_000),
        }),
      ),
    }),
    req,
  );
  const businessId = businessIdOf(req);
  const ids = [...new Set(input.recipe.map((line) => line.ingredientId))];
  const ingredients = await prisma.ingredient.findMany({
    where: { id: { in: ids }, businessId },
    include: { prices: { orderBy: { effectiveAt: "desc" }, take: 1 } },
  });
  if (ingredients.length !== ids.length) {
    throw new HttpError("Resep berisi bahan baku yang tidak ditemukan.", 400);
  }
  const ingredientById = new Map(ingredients.map((item) => [item.id, item]));
  const recipeCosts = Object.fromEntries(
    input.recipe.map((line) => {
      const ingredient = ingredientById.get(line.ingredientId);
      const price = ingredient?.prices[0];
      const unitPrice =
        price && price.quantityBaseUnit > 0
          ? price.packPrice / price.quantityBaseUnit
          : 0;
      return [line.ingredientId, Math.round(line.qtyBase * unitPrice)];
    }),
  );
  const hpp = Object.values(recipeCosts).reduce((sum, amount) => sum + amount, 0);
  res.json({
    hpp,
    directProfit: input.basePrice - hpp,
    marginPct:
      input.basePrice > 0
        ? Math.round(((input.basePrice - hpp) / input.basePrice) * 100)
        : 0,
    recipeCosts,
  });
}));

app.post("/api/menus", requireAuth, asyncRoute(async (req, res) => {
  const input = bodyOf(menuSchema, req);
  const businessId = businessIdOf(req);
  const ingredientIds = input.recipe.map((line) => line.ingredientId);
  const ownedIngredients = await prisma.ingredient.findMany({
    where: { id: { in: ingredientIds }, businessId },
    select: { id: true },
  });
  if (ownedIngredients.length !== new Set(ingredientIds).size) {
    throw new HttpError("Resep berisi bahan baku yang tidak ditemukan.", 400);
  }

  await prisma.$transaction(async (tx) => {
    const existing = input.id
      ? await tx.menuItem.findFirst({ where: { id: input.id, businessId } })
      : await tx.menuItem.findFirst({ where: { businessId, name: input.name } });
    if (input.id && !existing) throw new HttpError("Menu tidak ditemukan.", 404);
    if (!input.id && existing && existing.active) {
      throw new HttpError(
        "Nama menu ini sudah terdaftar. Silakan ubah menu yang sudah ada.",
        409,
      );
    }
    if (existing) {
      const updated = await tx.menuItem.update({
        where: { id: existing.id },
        data: {
          active: true,
          name: input.name,
          category: input.category,
          basePrice: input.basePrice,
          recipe: {
            deleteMany: {},
            create: input.recipe.map((line) => ({
              ingredientId: line.ingredientId,
              quantityBaseUnit: line.qtyBase,
            })),
          },
        },
      });
      if (existing.basePrice !== input.basePrice) {
        await tx.menuPriceHistory.create({
          data: {
            menuItemId: updated.id,
            oldPrice: existing.basePrice,
            newPrice: input.basePrice,
            reason: "Perubahan harga dasar dari pemilik",
          },
        });
      }
      for (const platform of ["GOFOOD", "GRABFOOD", "SHOPEEFOOD"] as const) {
        const nextPrice = input.appPrices?.[platform] ?? input.basePrice;
        const previous = await tx.menuPlatformPrice.findUnique({
          where: { menuItemId_platform: { menuItemId: updated.id, platform } },
        });
        await tx.menuPlatformPrice.upsert({
          where: { menuItemId_platform: { menuItemId: updated.id, platform } },
          create: { menuItemId: updated.id, platform, salePrice: nextPrice },
          update: { salePrice: nextPrice },
        });
        if (previous && previous.salePrice !== nextPrice) {
          await tx.menuPriceHistory.create({
            data: {
              menuItemId: updated.id,
              platform,
              oldPrice: previous.salePrice,
              newPrice: nextPrice,
              reason: "Perubahan harga aplikasi dari pemilik",
            },
          });
        }
      }
    } else {
      await tx.menuItem.create({
        data: {
          businessId,
          name: input.name,
          category: input.category,
          basePrice: input.basePrice,
          platformPrices: {
            create: (["GOFOOD", "GRABFOOD", "SHOPEEFOOD"] as const).map((platform) => ({
              platform,
              salePrice: input.appPrices?.[platform] ?? input.basePrice,
            })),
          },
          recipe: {
            create: input.recipe.map((line) => ({
              ingredientId: line.ingredientId,
              quantityBaseUnit: line.qtyBase,
            })),
          },
        },
      });
    }
    await tx.auditLog.create({
      data: {
        businessId,
        actor: actorOf(req),
        action: existing ? "MENU_UPDATED" : "MENU_CREATED",
        detail: { name: input.name, basePrice: input.basePrice },
      },
    });
  });
  await refreshState(res, businessId);
}));

app.delete("/api/menus/:id", requireAuth, asyncRoute(async (req, res) => {
  const businessId = businessIdOf(req);
  const menu = await prisma.menuItem.findFirst({
    where: { id: routeParam(req, "id"), businessId, active: true },
  });
  if (!menu) throw new HttpError("Menu tidak ditemukan.", 404);
  await prisma.menuItem.update({ where: { id: menu.id }, data: { active: false } });
  await audit(businessId, actorOf(req), "MENU_ARCHIVED", { menuId: menu.id });
  await refreshState(res, businessId);
}));

const ingredientSchema = z.object({
  name: z.string().trim().min(1).max(120),
  unit: z.enum(["gram", "ml", "pcs"]),
  pricePerUnit: z.number().positive().max(2_000_000),
  supplier: z.string().trim().max(120).optional().default(""),
});

app.post("/api/ingredients", requireAuth, asyncRoute(async (req, res) => {
  const input = bodyOf(ingredientSchema, req);
  const businessId = businessIdOf(req);
  const quantityBaseUnit = input.unit === "pcs" ? 1 : 1000;
  await prisma.ingredient.create({
    data: {
      businessId,
      name: input.name,
      baseUnit: input.unit,
      supplier: input.supplier,
      prices: {
        create: {
          packPrice: Math.round(input.pricePerUnit * quantityBaseUnit),
          quantityBaseUnit,
          note: "Bahan baru ditambahkan",
        },
      },
    },
  });
  await audit(businessId, actorOf(req), "INGREDIENT_CREATED", { name: input.name });
  await refreshState(res, businessId);
}));

const priceUpdateSchema = z.object({
  pricePerUnit: z.number().positive().max(2_000_000),
  note: z.string().trim().max(300).optional().default("Pembaruan harga pasar"),
});

async function createIngredientImpactProposal(
  businessId: string,
  ingredientId: string,
  actor: string,
) {
  const ingredient = await prisma.ingredient.findFirst({
    where: { id: ingredientId, businessId },
    include: { prices: { orderBy: { effectiveAt: "desc" }, take: 2 } },
  });
  if (!ingredient) throw new HttpError("Bahan baku tidak ditemukan.", 404);
  const current = ingredient.prices[0];
  const previous = ingredient.prices[1] ?? current;
  const oldUnitPrice =
    previous && previous.quantityBaseUnit > 0
      ? previous.packPrice / previous.quantityBaseUnit
      : 0;
  const currentUnitPrice =
    current && current.quantityBaseUnit > 0
      ? current.packPrice / current.quantityBaseUnit
      : 0;
  const increasePct =
    oldUnitPrice > 0
      ? Number((((currentUnitPrice - oldUnitPrice) / oldUnitPrice) * 100).toFixed(1))
      : 0;
  const affected = await prisma.menuItem.findMany({
    where: { businessId, active: true, recipe: { some: { ingredientId } } },
    include: {
      recipe: {
        include: {
          ingredient: { include: { prices: { orderBy: { effectiveAt: "desc" }, take: 2 } } },
        },
      },
    },
  });

  if (!affected.length) throw new HttpError("Belum ada menu yang memakai bahan ini.", 409);
  const affectedMenus = affected.map((menu) => {
    const oldHpp = Math.round(
      menu.recipe.reduce((sum, line) => {
        const price =
          line.ingredientId === ingredientId
            ? oldUnitPrice
            : line.ingredient.prices[0]
              ? line.ingredient.prices[0].packPrice /
                line.ingredient.prices[0].quantityBaseUnit
              : 0;
        return sum + line.quantityBaseUnit * price;
      }, 0),
    );
    const newHpp = Math.round(
      menu.recipe.reduce((sum, line) => {
        const price = line.ingredient.prices[0]
          ? line.ingredient.prices[0].packPrice /
            line.ingredient.prices[0].quantityBaseUnit
          : 0;
        return sum + line.quantityBaseUnit * price;
      }, 0),
    );
    const affectedLine = menu.recipe.find((line) => line.ingredientId === ingredientId);
    const oldLinePrice = affectedLine?.ingredient.prices[1]
      ? affectedLine.ingredient.prices[1].packPrice /
        affectedLine.ingredient.prices[1].quantityBaseUnit
      : oldUnitPrice;
    const savingQty = Math.max(
      1,
      Math.round((affectedLine?.quantityBaseUnit ?? 1) * 0.82),
    );
    const savedByPortion = Math.round(
      ((affectedLine?.quantityBaseUnit ?? 1) - savingQty) * currentUnitPrice,
    );
    const increase = Math.max(
      1500,
      Math.ceil((Math.max(newHpp - oldHpp, 500) * 1.6) / 500) * 500,
    );
    const suggestedPrice = menu.basePrice + increase;
    return {
      menuId: menu.id,
      menuName: menu.name,
      currentPrice: menu.basePrice,
      oldHpp,
      newHpp,
      options: [
        {
          id: "OPSI_1",
          shortTitle: `Naikkan Harga +${formatRp(suggestedPrice - menu.basePrice)}`,
          badge: "Pilihan 1 • Naikkan Harga",
          title: `Naikkan harga warung ${formatRp(menu.basePrice)} → ${formatRp(suggestedPrice)}`,
          newPrice: suggestedPrice,
          newMarginRp: suggestedPrice - newHpp,
          newMarginPct: Math.round(((suggestedPrice - newHpp) / suggestedPrice) * 100),
          summary: `Untung tetap aman ${formatRp(suggestedPrice - newHpp)} per porsi walau harga bahan naik.`,
          actionPatch: { type: "UPDATE_BASE_PRICE", basePrice: suggestedPrice },
        },
        {
          id: "OPSI_2",
          shortTitle: "Sesuaikan Takaran",
          badge: "Pilihan 2 • Kurangi Takaran",
          title: `Kurangi sedikit takaran ${ingredient.name} (${affectedLine?.quantityBaseUnit ?? 0} ${ingredient.baseUnit} → ${savingQty} ${ingredient.baseUnit})`,
          newPrice: menu.basePrice,
          newMarginRp: menu.basePrice - (newHpp - savedByPortion),
          newMarginPct: Math.round(
            ((menu.basePrice - (newHpp - savedByPortion)) / menu.basePrice) * 100,
          ),
          summary: `Harga jual tetap ${formatRp(menu.basePrice)}, hemat bahan sekitar ${formatRp(savedByPortion)} per porsi.`,
          actionPatch: {
            type: "UPDATE_RECIPE_QTY",
            ingredientId,
            qtyBase: savingQty,
          },
        },
        {
          id: "OPSI_3",
          shortTitle: "Cari Langganan Lain",
          badge: "Pilihan 3 • Cari Toko Lain",
          title: `Harga & resep tetap, cari penjual ${ingredient.name} yang lebih murah`,
          newPrice: menu.basePrice,
          newMarginRp: menu.basePrice - oldHpp,
          newMarginPct: Math.round(((menu.basePrice - oldHpp) / menu.basePrice) * 100),
          summary: "Tidak mengubah harga menu maupun takaran resep di aplikasi.",
          actionPatch: { type: "NOTE_ONLY" },
        },
      ],
      oldLinePrice,
    };
  });
  const packMult = ingredient.baseUnit === "pcs" ? 1 : 1000;
  const packLabel =
    ingredient.baseUnit === "pcs"
      ? "pcs"
      : ingredient.baseUnit === "ml"
        ? "liter"
        : "kg";
  const oldPackRp = formatRp(oldUnitPrice * packMult);
  const newPackRp = formatRp(currentUnitPrice * packMult);
  const payload = {
    ingredientId,
    selectedOptions: Object.fromEntries(
      affectedMenus.map((menu) => [menu.menuId, "OPSI_1"]),
    ),
    affectedMenus,
  };
  const proposalData = {
    title: `Harga ${ingredient.name} Naik (${increasePct >= 0 ? "+" : ""}${increasePct}%)`,
    triggerReason: `Harga beli naik dari ${oldPackRp}/${packLabel} menjadi ${newPackRp}/${packLabel} (${increasePct >= 0 ? "+" : ""}${increasePct}%).`,
    beforeLabel: `Harga lama ${oldPackRp}/${packLabel}`,
    afterLabel: `Harga baru ${newPackRp}/${packLabel}`,
    payload,
    expiresAt: new Date(Date.now() + 7 * 86_400_000),
  };
  const existingPending = await prisma.agentProposal.findMany({
    where: { businessId, type: "KENAIKAN_BAHAN", status: "MENUNGGU" },
  });
  const duplicate = existingPending.find(
    (item) => (item.payload as Record<string, unknown>)?.ingredientId === ingredientId,
  );
  const proposal = duplicate
    ? await prisma.agentProposal.update({
        where: { id: duplicate.id },
        data: proposalData,
      })
    : await prisma.agentProposal.create({
        data: {
          businessId,
          type: "KENAIKAN_BAHAN",
          ...proposalData,
        },
      });
  await audit(businessId, actor, "INGREDIENT_IMPACT_PROPOSED", {
    proposalId: proposal.id,
    ingredientId,
  });
  return proposal;
}

app.patch("/api/ingredients/:id/price", requireAuth, asyncRoute(async (req, res) => {
  const input = bodyOf(priceUpdateSchema, req);
  const businessId = businessIdOf(req);
  const ingredient = await prisma.ingredient.findFirst({
    where: { id: routeParam(req, "id"), businessId },
  });
  if (!ingredient) throw new HttpError("Bahan baku tidak ditemukan.", 404);
  const quantityBaseUnit = ingredient.baseUnit === "pcs" ? 1 : 1000;
  await prisma.ingredientPrice.create({
    data: {
      ingredientId: ingredient.id,
      packPrice: Math.round(input.pricePerUnit * quantityBaseUnit),
      quantityBaseUnit,
      note: input.note,
    },
  });
  await audit(businessId, actorOf(req), "INGREDIENT_PRICE_UPDATED", {
    ingredientId: ingredient.id,
    pricePerUnit: input.pricePerUnit,
  });
  await refreshState(res, businessId);
}));

const ingredientUpdateSchema = ingredientSchema.extend({
  note: z.string().trim().max(300).optional().default("Pembaruan data bahan"),
});

app.patch("/api/ingredients/:id", requireAuth, asyncRoute(async (req, res) => {
  const input = bodyOf(ingredientUpdateSchema, req);
  const businessId = businessIdOf(req);
  const id = routeParam(req, "id");
  const existing = await prisma.ingredient.findFirst({
    where: { id, businessId },
    include: { prices: { orderBy: { effectiveAt: "desc" }, take: 1 } },
  });
  if (!existing) throw new HttpError("Bahan baku tidak ditemukan.", 404);

  const quantityBaseUnit = input.unit === "pcs" ? 1 : 1000;
  const newPackPrice = Math.round(input.pricePerUnit * quantityBaseUnit);
  const latestPrice = existing.prices[0];
  const priceChanged =
    !latestPrice ||
    latestPrice.packPrice !== newPackPrice ||
    latestPrice.quantityBaseUnit !== quantityBaseUnit;

  await prisma.ingredient.update({
    where: { id },
    data: {
      name: input.name,
      baseUnit: input.unit,
      supplier: input.supplier,
      ...(priceChanged
        ? {
            prices: {
              create: {
                packPrice: newPackPrice,
                quantityBaseUnit,
                note: input.note || "Pembaruan data bahan",
              },
            },
          }
        : {}),
    },
  });

  await audit(businessId, actorOf(req), "INGREDIENT_UPDATED", {
    ingredientId: id,
    name: input.name,
  });
  await refreshState(res, businessId);
}));

app.delete("/api/ingredients/:id", requireAuth, asyncRoute(async (req, res) => {
  const businessId = businessIdOf(req);
  const id = routeParam(req, "id");
  const existing = await prisma.ingredient.findFirst({
    where: { id, businessId },
  });
  if (!existing) throw new HttpError("Bahan baku tidak ditemukan.", 404);

  await prisma.$transaction([
    prisma.recipeLine.deleteMany({ where: { ingredientId: id } }),
    prisma.ingredient.delete({ where: { id } }),
  ]);

  await audit(businessId, actorOf(req), "INGREDIENT_DELETED", {
    ingredientId: id,
    name: existing.name,
  });
  await refreshState(res, businessId);
}));

app.post("/api/ingredients/:id/impact", requireAuth, asyncRoute(async (req, res) => {
  const proposal = await createIngredientImpactProposal(
    businessIdOf(req),
    routeParam(req, "id"),
    actorOf(req),
  );
  res.status(201).json({ proposal });
}));

app.post("/api/transactions/quote", requireAuth, asyncRoute(async (req, res) => {
  const input = bodyOf(
    z.object({
      type: z.enum(["PEMASUKAN", "PENGELUARAN"]),
      channel: z.enum(["LANGSUNG", "GOFOOD", "GRABFOOD", "SHOPEEFOOD"]),
      grossAmount: money,
      orderCount: z.number().int().min(1).max(100_000).optional().default(1),
    }),
    req,
  );
  const business = await prisma.business.findUnique({
    where: { id: businessIdOf(req) },
    include: { platformFees: true },
  });
  if (!business) throw new HttpError("Profil usaha tidak ditemukan.", 404);
  const fee = business.platformFees.find((item) => item.platform === input.channel);
  const commissionCut =
    input.type === "PENGELUARAN"
      ? 0
      : calculateCommission(input.grossAmount, input.channel, fee, input.orderCount);
  res.json({
    grossAmount: input.grossAmount,
    commissionCut,
    netAmount: input.grossAmount - commissionCut,
  });
}));

const newReceivableShape = z.object({
  customerName: z.string().trim().min(1).max(120),
  customerType: z.enum(["LANGGANAN", "BARU"]).default("BARU"),
  phone: z.string().trim().max(32).optional().default(""),
  orderDescription: z.string().trim().min(1).max(300),
  totalAmount: money,
  paidAmount: money,
  remainingAmount: money,
  dueDate: dateString.optional(),
});
const ingredientPurchaseShape = z.object({
  ingredientId: z.string().min(1),
  packPrice: money,
  quantityBaseUnit: z.number().int().positive().max(10_000_000),
  note: z.string().trim().max(300).optional().default("Pembelian bahan"),
});
const transactionShape = z.object({
  id: z.string().optional(),
  date: dateString.optional(),
  type: z.enum(["PEMASUKAN", "PENGELUARAN"]),
  channel: z.enum(["LANGSUNG", "GOFOOD", "GRABFOOD", "SHOPEEFOOD"]),
  title: z.string().trim().min(1).max(200),
  grossAmount: money,
  receivedAmount: money.optional(),
  notes: z.string().max(1000).optional().default(""),
  newReceivable: newReceivableShape.optional(),
  ingredientPurchase: ingredientPurchaseShape.optional(),
});

async function createTransaction(req: express.Request, res: express.Response) {
  const input = bodyOf(transactionShape, req);
  const businessId = businessIdOf(req);
  const business = await prisma.business.findUnique({
    where: { id: businessId },
    include: { platformFees: true },
  });
  if (!business) throw new HttpError("Profil usaha tidak ditemukan.", 404);

  let customerId: string | undefined;
  if (input.newReceivable) {
    const customer = await prisma.customer.upsert({
      where: {
        businessId_name: { businessId, name: input.newReceivable.customerName },
      },
      create: {
        businessId,
        name: input.newReceivable.customerName,
        type: input.newReceivable.customerType,
        phone: input.newReceivable.phone,
      },
      update: {
        type: input.newReceivable.customerType,
        ...(input.newReceivable.phone ? { phone: input.newReceivable.phone } : {}),
      },
    });
    customerId = customer.id;
  }
  if (input.ingredientPurchase) {
    const ingredient = await prisma.ingredient.findFirst({
      where: { id: input.ingredientPurchase.ingredientId, businessId },
    });
    if (!ingredient) throw new HttpError("Bahan pembelian tidak ditemukan.", 404);
  }

  const receivedAmount =
    input.type === "PENGELUARAN"
      ? input.grossAmount
      : input.receivedAmount ?? input.newReceivable?.paidAmount ?? input.grossAmount;
  const fee = business.platformFees.find((item) => item.platform === input.channel);
  const commissionCut =
    input.type === "PENGELUARAN"
      ? 0
      : calculateCommission(receivedAmount, input.channel, fee);
  const netAmount =
    input.type === "PENGELUARAN" ? input.grossAmount : receivedAmount - commissionCut;
  const transaction = await prisma.$transaction(async (tx) => {
    const created = await tx.transaction.create({
      data: {
        businessId,
        customerId,
        type: input.type,
        channel: input.type === "PENGELUARAN" ? "LANGSUNG" : input.channel,
        title: input.title,
        grossAmount: input.grossAmount,
        receivedAmount,
        commissionCut,
        netAmount,
        date: input.date ? new Date(`${input.date}T12:00:00.000Z`) : new Date(),
        notes: input.notes,
      },
    });
    if (input.newReceivable && customerId) {
      const details = input.newReceivable;
      const remaining =
        details.remainingAmount ||
        Math.max(0, details.totalAmount - details.paidAmount);
      await tx.pendingPayment.create({
        data: {
          businessId,
          customerId,
          transactionId: created.id,
          orderDescription: details.orderDescription,
          orderDate: created.date,
          dueDate: details.dueDate
            ? new Date(`${details.dueDate}T12:00:00.000Z`)
            : new Date(Date.now() + 7 * 86_400_000),
          totalAmount: details.totalAmount,
          paidAmount: details.paidAmount,
          remainingAmount: remaining,
          status: remaining === 0 ? "LUNAS" : "BELUM_LUNAS",
          ...(remaining === 0 ? { paidAt: new Date() } : {}),
        },
      });
    }
    if (input.ingredientPurchase) {
      await tx.ingredientPrice.create({
        data: {
          ingredientId: input.ingredientPurchase.ingredientId,
          packPrice: input.ingredientPurchase.packPrice,
          quantityBaseUnit: input.ingredientPurchase.quantityBaseUnit,
          note: input.ingredientPurchase.note,
        },
      });
    }
    await tx.auditLog.create({
      data: {
        businessId,
        actor: actorOf(req),
        action: "TRANSACTION_CREATED",
        detail: {
          transactionId: created.id,
          type: created.type,
          channel: created.channel,
          grossAmount: created.grossAmount,
          commissionCut: created.commissionCut,
        },
      },
    });
    return created;
  });
  if (input.ingredientPurchase) {
    await createIngredientImpactProposal(
      businessId,
      input.ingredientPurchase.ingredientId,
      actorOf(req),
    ).catch((error: unknown) => {
      if (error instanceof HttpError && error.status === 409) return null;
      throw error;
    });
  }
  res.status(201).json({ transaction, state: await getBusinessState(businessId) });
}

app.post("/api/transactions", requireAuth, asyncRoute(createTransaction));

app.patch("/api/transactions/:id", requireAuth, asyncRoute(async (req, res) => {
  const patchSchema = transactionShape
    .omit({ id: true, ingredientPurchase: true })
    .extend({
      newReceivable: transactionShape.shape.newReceivable.nullable().optional(),
    });
  const input = bodyOf(patchSchema, req);
  const businessId = businessIdOf(req);
  const existing = await prisma.transaction.findFirst({
    where: { id: routeParam(req, "id"), businessId },
    include: { pendingPayment: true },
  });
  if (!existing) throw new HttpError("Transaksi tidak ditemukan.", 404);

  let customerId: string | null | undefined = existing.customerId;
  if (input.type === "PEMASUKAN" && input.newReceivable) {
    const customer = await prisma.customer.upsert({
      where: {
        businessId_name: { businessId, name: input.newReceivable.customerName },
      },
      create: {
        businessId,
        name: input.newReceivable.customerName,
        type: input.newReceivable.customerType,
        phone: input.newReceivable.phone,
      },
      update: {
        type: input.newReceivable.customerType,
        ...(input.newReceivable.phone ? { phone: input.newReceivable.phone } : {}),
      },
    });
    customerId = customer.id;
  }

  const receivedAmount =
    input.type === "PENGELUARAN"
      ? input.grossAmount
      : input.newReceivable
        ? input.receivedAmount ?? input.newReceivable.paidAmount
        : input.newReceivable === null
          ? input.grossAmount
          : input.receivedAmount ?? existing.receivedAmount ?? input.grossAmount;
  const business = await prisma.business.findUnique({
    where: { id: businessId },
    include: { platformFees: true },
  });
  if (!business) throw new HttpError("Profil usaha tidak ditemukan.", 404);
  const fee = business.platformFees.find((item) => item.platform === input.channel);
  const commissionCut =
    input.type === "PENGELUARAN"
      ? 0
      : calculateCommission(receivedAmount, input.channel, fee);
  const netAmount =
    input.type === "PENGELUARAN" ? input.grossAmount : receivedAmount - commissionCut;
  const trxDate = input.date ? new Date(`${input.date}T12:00:00.000Z`) : existing.date;

  await prisma.$transaction(async (tx) => {
    await tx.transaction.update({
      where: { id: existing.id },
      data: {
        date: trxDate,
        type: input.type,
        channel: input.type === "PENGELUARAN" ? "LANGSUNG" : input.channel,
        title: input.title,
        grossAmount: input.grossAmount,
        receivedAmount,
        commissionCut,
        netAmount,
        notes: input.notes,
        ...(customerId !== undefined ? { customerId } : {}),
      },
    });

    if (input.type === "PEMASUKAN" && input.newReceivable && customerId) {
      const details = input.newReceivable;
      const remaining = Math.max(0, details.totalAmount - details.paidAmount);
      const dueDate = details.dueDate
        ? new Date(`${details.dueDate}T12:00:00.000Z`)
        : new Date(Date.now() + 7 * 86_400_000);
      if (existing.pendingPayment) {
        await tx.pendingPayment.update({
          where: { id: existing.pendingPayment.id },
          data: {
            customerId,
            orderDescription: details.orderDescription,
            orderDate: trxDate,
            dueDate,
            totalAmount: details.totalAmount,
            paidAmount: details.paidAmount,
            remainingAmount: remaining,
            status: remaining === 0 ? "LUNAS" : "BELUM_LUNAS",
            paidAt: remaining === 0 ? new Date() : null,
          },
        });
      } else {
        await tx.pendingPayment.create({
          data: {
            businessId,
            customerId,
            transactionId: existing.id,
            orderDescription: details.orderDescription,
            orderDate: trxDate,
            dueDate,
            totalAmount: details.totalAmount,
            paidAmount: details.paidAmount,
            remainingAmount: remaining,
            status: remaining === 0 ? "LUNAS" : "BELUM_LUNAS",
            ...(remaining === 0 ? { paidAt: new Date() } : {}),
          },
        });
      }
    } else if (input.newReceivable === null && existing.pendingPayment) {
      await tx.pendingPayment.delete({ where: { id: existing.pendingPayment.id } });
    } else if (existing.pendingPayment) {
      const remainingAmount = Math.max(0, input.grossAmount - receivedAmount);
      await tx.pendingPayment.update({
        where: { id: existing.pendingPayment.id },
        data: {
          totalAmount: input.grossAmount,
          paidAmount: receivedAmount,
          remainingAmount,
          status: remainingAmount === 0 ? "LUNAS" : "BELUM_LUNAS",
          paidAt: remainingAmount === 0 ? new Date() : null,
        },
      });
    }

    await tx.auditLog.create({
      data: {
        businessId,
        actor: actorOf(req),
        action: "TRANSACTION_UPDATED",
        detail: { transactionId: existing.id },
      },
    });
  });
  await refreshState(res, businessId);
}));

app.delete("/api/transactions/:id", requireAuth, asyncRoute(async (req, res) => {
  const businessId = businessIdOf(req);
  const transaction = await prisma.transaction.findFirst({
    where: { id: routeParam(req, "id"), businessId },
  });
  if (!transaction) throw new HttpError("Transaksi tidak ditemukan.", 404);
  await prisma.transaction.delete({ where: { id: transaction.id } });
  await audit(businessId, actorOf(req), "TRANSACTION_DELETED", {
    transactionId: transaction.id,
  });
  await refreshState(res, businessId);
}));

function numberFromText(text: string) {
  const normalized = text.toLowerCase().replace(/\s+/g, " ");
  const scaled = normalized.match(/(\d+(?:[.,]\d+)?)\s*(juta|jt|ribu|rb|k)\b/);
  if (scaled) {
    const amount = Number(scaled[1].replace(",", "."));
    const multiplier = /juta|jt/.test(scaled[2]) ? 1_000_000 : 1000;
    return Math.round(amount * multiplier);
  }
  const formatted = normalized.match(/\b\d{1,3}(?:\.\d{3})+\b/);
  if (formatted) return Number(formatted[0].replace(/\./g, ""));
  const plain = normalized.match(/\b\d{5,9}\b/);
  return plain ? Number(plain[0]) : 0;
}

function parseBaseQuantity(text: string, unit: string) {
  const match = text.match(/(\d+(?:[.,]\d+)?)\s*(kg|kilo|gram|gr|g|liter|litre|l|ml|pcs|buah)/i);
  if (!match) return null;
  const quantity = Number(match[1].replace(",", "."));
  const inputUnit = match[2].toLowerCase();
  if (unit === "gram" && ["kg", "kilo"].includes(inputUnit)) return Math.round(quantity * 1000);
  if (unit === "gram" && ["gram", "gr", "g"].includes(inputUnit)) return Math.round(quantity);
  if (unit === "ml" && ["liter", "litre", "l"].includes(inputUnit)) return Math.round(quantity * 1000);
  if (unit === "ml" && inputUnit === "ml") return Math.round(quantity);
  if (unit === "pcs" && ["pcs", "buah"].includes(inputUnit)) return Math.round(quantity);
  return null;
}

function findMenuInText<T extends { name: string }>(
  segmentLower: string,
  menus: T[],
): T | undefined {
  const exact = menus.find((menu) =>
    segmentLower.includes(menu.name.toLowerCase()),
  );
  if (exact) return exact;
  const normalized = segmentLower
    .replace(/\bnasgor\b/g, "nasi goreng")
    .replace(/\besteh\b/g, "es teh");
  let best: { menu: T; score: number } | null = null;
  for (const menu of menus) {
    const words = menu.name
      .toLowerCase()
      .split(/\s+/)
      .filter((w) => w.length >= 4);
    let score = 0;
    for (const word of words) {
      if (normalized.includes(word)) score += word.length;
    }
    if (score > 0 && (!best || score > best.score)) {
      best = { menu, score };
    }
  }
  return best?.menu;
}

function findIngredientInText<T extends { name: string }>(
  textLower: string,
  ingredients: T[],
): T | undefined {
  const exact = ingredients.find((item) =>
    textLower.includes(item.name.toLowerCase()),
  );
  if (exact) return exact;
  const stopWords = new Set(["negeri", "pulen", "setra", "ramos", "fillet", "segar", "merah", "putih"]);
  let best: { item: T; score: number } | null = null;
  for (const item of ingredients) {
    const tokens = item.name
      .toLowerCase()
      .split(/\s+/)
      .filter((w) => w.length >= 4 && !stopWords.has(w));
    for (const token of tokens) {
      if (textLower.includes(token)) {
        const score = token.length;
        if (!best || score > best.score) {
          best = { item, score };
        }
      }
    }
  }
  return best?.item;
}

app.post("/api/transactions/parse", requireAuth, asyncRoute(async (req, res) => {
  const input = bodyOf(z.object({ text: z.string().trim().min(1).max(3000) }), req);
  const state = await getBusinessState(businessIdOf(req));
  const text = input.text.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, " ");
  const lower = text.toLowerCase();
  const drafts: Record<string, unknown>[] = [];
  const defaultMenu = findMenuInText(lower, state.menus) ?? state.menus[0];

  for (const platform of ["GOFOOD", "GRABFOOD", "SHOPEEFOOD"] as const) {
    const label = platform === "GOFOOD" ? "gofood" : platform === "GRABFOOD" ? "grabfood" : "shopeefood";
    const prettyLabel =
      platform === "GOFOOD"
        ? "GoFood"
        : platform === "GRABFOOD"
          ? "GrabFood"
          : "ShopeeFood";
    const quantity = lower.match(new RegExp(`${label}[^0-9]{0,40}(\\d+)`, "i"));
    if (!quantity || !defaultMenu) continue;
    const matchStart = quantity.index ?? 0;
    const rest = lower.slice(matchStart + label.length);
    const nextPlatformIdx = rest.search(/\b(gofood|grabfood|shopeefood)\b|[,.;]/i);
    const clause =
      nextPlatformIdx >= 0
        ? lower.slice(matchStart, matchStart + label.length + nextPlatformIdx)
        : lower.slice(matchStart);
    const matchedMenu = findMenuInText(clause, state.menus) ?? defaultMenu;
    const appPrice = matchedMenu.appPrices[platform] ?? matchedMenu.basePrice;
    const grossAmount = appPrice * Number(quantity[1]);
    const commissionCut = calculateCommission(
      grossAmount,
      platform,
      state.profile.commissionPresets[platform],
    );
    drafts.push({
      draftId: `${platform.toLowerCase()}-${Date.now()}-${drafts.length}`,
      type: "PEMASUKAN",
      channel: platform,
      title: `Penjualan ${quantity[1]} porsi ${matchedMenu.name} via ${prettyLabel}`,
      grossAmount,
      receivedAmount: grossAmount,
      commissionCut,
      netAmount: grossAmount - commissionCut,
      notes: "Mohon periksa angka ini sebelum disimpan.",
    });
  }

  if (/(dp|belum lunas|sisa pelunasan|pesanan)/i.test(text) && /(total|juta|rb|ribu)/i.test(text)) {
    const totalAmount = numberFromText((lower.match(/total[^,.;]*/)?.[0] ?? text));
    const paidAmount = numberFromText((lower.match(/dp[^,.;]*/)?.[0] ?? ""));
    if (totalAmount > 0 && paidAmount < totalAmount) {
      const customerMatch = text.match(
        /\b(Bu|Pak|Ibu|Bapak|Kantor)\s+([A-Z][\p{L}]+(?:\s+[A-Z][\p{L}]+)?)/u,
      );
      const customerName = customerMatch
        ? `${customerMatch[1]} ${customerMatch[2]}`
        : "Pelanggan";
      const dueDate = new Date(Date.now() + 7 * 86_400_000).toISOString().slice(0, 10);
      drafts.push({
        draftId: `dp-${Date.now()}`,
        type: "PEMASUKAN",
        channel: "LANGSUNG",
        title: `Uang Muka Pesanan ${customerName}`,
        grossAmount: totalAmount,
        receivedAmount: paidAmount,
        commissionCut: 0,
        netAmount: paidAmount,
        notes: `Total pesanan ${formatRp(totalAmount)}; DP diterima ${formatRp(paidAmount)}.`,
        newReceivable: {
          customerName,
          customerType: "LANGGANAN",
          phone: "",
          orderDescription: `Pelunasan pesanan ${customerName}`,
          totalAmount,
          paidAmount,
          remainingAmount: totalAmount - paidAmount,
          dueDate,
        },
      });
    }
  }

  if (/(beli|belanja)/i.test(text)) {
    const ingredient = findIngredientInText(lower, state.ingredients);
    if (ingredient) {
      const quantityBaseUnit = parseBaseQuantity(text, ingredient.unit);
      const purchaseTotal = numberFromText(text);
      if (quantityBaseUnit && purchaseTotal > 0) {
        drafts.push({
          draftId: `purchase-${Date.now()}`,
          type: "PENGELUARAN",
          channel: "LANGSUNG",
          title: `Belanja ${ingredient.name}`,
          grossAmount: purchaseTotal,
          receivedAmount: purchaseTotal,
          commissionCut: 0,
          netAmount: purchaseTotal,
          notes: "Catatan belanja bahan; harga bahan terbaru ikut diperbarui saat disimpan.",
          ingredientPurchase: {
            ingredientId: ingredient.id,
            packPrice: Math.round((purchaseTotal * (ingredient.unit === "pcs" ? 1 : 1000)) / quantityBaseUnit),
            quantityBaseUnit: ingredient.unit === "pcs" ? 1 : 1000,
            note: `Pembelian ${quantityBaseUnit} ${ingredient.unit}`,
          },
        });
      }
    }
  }

  if (!drafts.length) {
    const amount = numberFromText(text);
    if (amount <= 0) throw new HttpError("Nominal transaksi belum terbaca. Contoh: Beli telur 5 kg 170rb.");
    const isExpense = /(beli|belanja|bayar|pengeluaran)/i.test(text);
    const channel = lower.includes("gofood")
      ? "GOFOOD"
      : lower.includes("grabfood")
        ? "GRABFOOD"
        : lower.includes("shopeefood")
          ? "SHOPEEFOOD"
          : "LANGSUNG";
    const commissionCut = isExpense
      ? 0
      : calculateCommission(amount, channel, state.profile.commissionPresets[channel]);
    drafts.push({
      draftId: `note-${Date.now()}`,
      type: isExpense ? "PENGELUARAN" : "PEMASUKAN",
      channel: isExpense ? "LANGSUNG" : channel,
      title: text.slice(0, 120),
      grossAmount: amount,
      receivedAmount: amount,
      commissionCut,
      netAmount: amount - commissionCut,
      notes: "Mohon periksa angka ini sebelum disimpan.",
    });
  }
  await audit(businessIdOf(req), actorOf(req), "TRANSACTION_TEXT_PARSED", {
    draftCount: drafts.length,
    inputLength: text.length,
  });
  res.json({ drafts });
}));

app.get("/api/approvals", requireAuth, asyncRoute(async (req, res) => {
  const proposals = await prisma.agentProposal.findMany({
    where: { businessId: businessIdOf(req) },
    orderBy: { createdAt: "desc" },
  });
  res.json(proposals);
}));

async function upsertPlatformPriceProposal(params: {
  businessId: string;
  menuId: string;
  menuName: string;
  menuHpp: number;
  platform: "GOFOOD" | "GRABFOOD" | "SHOPEEFOOD";
  platformLabel: string;
  currentPrice: number;
  currentProfit: number;
  suggestedPrice: number;
  preset: { percent: number; fixedFee: number };
}) {
  const newCut = calculateCommission(
    params.suggestedPrice,
    params.platform,
    params.preset,
  );
  const newProfit = params.suggestedPrice - newCut - params.menuHpp;
  const proposalData = {
    title: `Sesuaikan Harga ${params.menuName} di ${params.platformLabel}`,
    triggerReason: `Agar untung bersih di ${params.platformLabel} setelah potongan ${params.preset.percent}% setara dengan makan di warung.`,
    beforeLabel: `Harga sekarang ${formatRp(params.currentPrice)} (Untung ${formatRp(params.currentProfit)}/porsi)`,
    afterLabel: `Saran harga ${formatRp(params.suggestedPrice)} (Untung ${formatRp(newProfit)}/porsi)`,
    payload: {
      menuId: params.menuId,
      platform: params.platform,
      beforeValue: params.currentPrice,
      afterValue: params.suggestedPrice,
    },
    expiresAt: new Date(Date.now() + 7 * 86_400_000),
  };
  const existingPending = await prisma.agentProposal.findMany({
    where: { businessId: params.businessId, type: "HARGA_APLIKASI", status: "MENUNGGU" },
  });
  const duplicate = existingPending.find((item) => {
    const p = item.payload as Record<string, unknown>;
    return p?.menuId === params.menuId && p?.platform === params.platform;
  });
  if (duplicate) {
    return prisma.agentProposal.update({
      where: { id: duplicate.id },
      data: proposalData,
    });
  }
  return prisma.agentProposal.create({
    data: {
      businessId: params.businessId,
      type: "HARGA_APLIKASI",
      ...proposalData,
    },
  });
}

app.post("/api/platform-price-proposals", requireAuth, asyncRoute(async (req, res) => {
  const input = bodyOf(
    z.object({ menuId: z.string().min(1), platform: platformSchema }),
    req,
  );
  const businessId = businessIdOf(req);
  const state = await getBusinessState(businessId);
  const menu = state.menus.find((item) => item.id === input.menuId);
  if (!menu) throw new HttpError("Menu tidak ditemukan.", 404);
  const analysis = menu.platformAnalysis.find((item) => item.key === input.platform);
  if (!analysis) throw new HttpError("Kanal aplikasi tidak ditemukan.", 404);
  const proposal = await upsertPlatformPriceProposal({
    businessId,
    menuId: menu.id,
    menuName: menu.name,
    menuHpp: menu.hpp,
    platform: input.platform,
    platformLabel: analysis.label,
    currentPrice: analysis.price,
    currentProfit: analysis.profit,
    suggestedPrice: analysis.suggestedPrice,
    preset: state.profile.commissionPresets[input.platform],
  });
  await audit(businessId, actorOf(req), "PLATFORM_PRICE_PROPOSED", {
    proposalId: proposal.id,
    menuId: menu.id,
    platform: input.platform,
  });
  res.status(201).json({ proposal, state: await getBusinessState(businessId) });
}));

const selectionSchema = z.object({
  menuId: z.string().min(1),
  optionId: z.enum(["OPSI_1", "OPSI_2", "OPSI_3"]),
});

app.patch("/api/approvals/:id/selection", requireAuth, asyncRoute(async (req, res) => {
  const input = bodyOf(selectionSchema, req);
  const businessId = businessIdOf(req);
  const proposal = await prisma.agentProposal.findFirst({
    where: { id: routeParam(req, "id"), businessId, status: "MENUNGGU" },
  });
  if (!proposal) throw new HttpError("Usulan menunggu tidak ditemukan.", 404);
  const payload = proposal.payload as Record<string, unknown>;
  const affectedMenus = payload.affectedMenus;
  if (!Array.isArray(affectedMenus) || !affectedMenus.some(
    (menu) => (menu as { menuId?: string }).menuId === input.menuId,
  )) {
    throw new HttpError("Menu tersebut tidak termasuk dalam usulan.", 400);
  }
  const selectedOptions = {
    ...((payload.selectedOptions as Record<string, string> | undefined) ?? {}),
    [input.menuId]: input.optionId,
  };
  await prisma.agentProposal.update({
    where: { id: proposal.id },
    data: { payload: { ...payload, selectedOptions } },
  });
  await audit(businessId, actorOf(req), "PROPOSAL_OPTION_SELECTED", {
    proposalId: proposal.id,
    menuId: input.menuId,
    optionId: input.optionId,
  });
  res.json({ ok: true });
}));

async function decideProposal(
  req: express.Request,
  decision: "DISETUJUI" | "DITOLAK",
  customAfterValue: unknown,
) {
  const businessId = businessIdOf(req);
  const proposal = await prisma.agentProposal.findFirst({
    where: { id: routeParam(req, "id"), businessId },
  });
  if (!proposal) throw new HttpError("Usulan tidak ditemukan.", 404);
  if (proposal.status !== "MENUNGGU") throw new HttpError("Usulan sudah diproses.", 409);
  if (proposal.expiresAt < new Date()) {
    await prisma.agentProposal.update({
      where: { id: proposal.id },
      data: { status: "KEDALUWARSA", decidedAt: new Date() },
    });
    throw new HttpError("Usulan sudah kedaluwarsa.", 409);
  }

  const payload = proposal.payload as Record<string, unknown>;
  if (decision === "DISETUJUI") {
    if (proposal.type === "HARGA_APLIKASI") {
      const menuId = String(payload.menuId);
      const platform = String(payload.platform);
      const proposedPrice = Number(payload.afterValue);
      const finalPrice =
        typeof customAfterValue === "number" && Number.isInteger(customAfterValue)
          ? customAfterValue
          : proposedPrice;
      if (!Number.isSafeInteger(finalPrice) || finalPrice <= 0) {
        throw new HttpError("Harga persetujuan tidak valid.");
      }
      const menu = await prisma.menuItem.findFirst({
        where: { id: menuId, businessId, active: true },
      });
      if (!menu) throw new HttpError("Menu dalam usulan tidak ditemukan.", 404);
      await prisma.$transaction(async (tx) => {
        await tx.menuPlatformPrice.upsert({
          where: { menuItemId_platform: { menuItemId: menuId, platform } },
          create: { menuItemId: menuId, platform, salePrice: finalPrice },
          update: { salePrice: finalPrice },
        });
        await tx.menuPriceHistory.create({
          data: {
            menuItemId: menuId,
            platform,
            oldPrice: Number(payload.beforeValue),
            newPrice: finalPrice,
            reason: `Usulan ${proposal.id} disetujui pemilik`,
          },
        });
      });
    } else if (proposal.type === "KENAIKAN_BAHAN") {
      const affectedMenus = payload.affectedMenus as Array<{
        menuId: string;
        options: Array<{
          id: string;
          actionPatch: Record<string, unknown>;
        }>;
      }>;
      const selectedOptions = (payload.selectedOptions ?? {}) as Record<string, string>;
      const customPrices = (customAfterValue ?? {}) as Record<string, number>;
      await prisma.$transaction(async (tx) => {
        for (const affected of affectedMenus) {
          const menu = await tx.menuItem.findFirst({
            where: { id: affected.menuId, businessId, active: true },
          });
          if (!menu) throw new HttpError("Menu terdampak sudah tidak tersedia.", 409);
          const chosenId = selectedOptions[menu.id] ?? "OPSI_1";
          const option = affected.options.find((item) => item.id === chosenId);
          if (!option) throw new HttpError("Opsi usulan tidak valid.", 400);
          const patch = option.actionPatch;
          if (patch.type === "UPDATE_BASE_PRICE") {
            const newPrice = customPrices[menu.id] ?? Number(patch.basePrice);
            if (!Number.isInteger(newPrice) || newPrice <= 0) {
              throw new HttpError("Harga menu tidak valid.");
            }
            await tx.menuItem.update({ where: { id: menu.id }, data: { basePrice: newPrice } });
            await tx.menuPlatformPrice.updateMany({
              where: { menuItemId: menu.id, salePrice: { lt: newPrice } },
              data: { salePrice: newPrice },
            });
            await tx.menuPriceHistory.create({
              data: {
                menuItemId: menu.id,
                oldPrice: menu.basePrice,
                newPrice,
                reason: `Usulan ${proposal.id} disetujui pemilik`,
              },
            });
          } else if (patch.type === "UPDATE_RECIPE_QTY") {
            const ingredientId = String(patch.ingredientId);
            const quantityBaseUnit = Number(patch.qtyBase);
            if (!Number.isInteger(quantityBaseUnit) || quantityBaseUnit < 1) {
              throw new HttpError("Takaran resep tidak valid.");
            }
            await tx.recipeLine.updateMany({
              where: { menuItemId: menu.id, ingredientId },
              data: { quantityBaseUnit },
            });
          }
        }
      });
    } else {
      throw new HttpError("Jenis usulan tidak didukung.", 400);
    }
  }

  await prisma.agentProposal.update({
    where: { id: proposal.id },
    data: { status: decision, decidedAt: new Date() },
  });
  await audit(businessId, actorOf(req), `PROPOSAL_${decision}`, {
    proposalId: proposal.id,
    proposalType: proposal.type,
  });
  return { proposalId: proposal.id, decision };
}

app.post("/api/approvals/:id/decision", requireAuth, asyncRoute(async (req, res) => {
  const input = bodyOf(
    z.object({
      decision: z.enum(["DISETUJUI", "DITOLAK"]),
      customAfterValue: z.union([money, z.record(z.string(), money)]).optional(),
    }),
    req,
  );
  await decideProposal(req, input.decision, input.customAfterValue);
  await refreshState(res, businessIdOf(req));
}));

app.post("/api/chat/approval/:id", requireAuth, asyncRoute(async (req, res) => {
  const input = bodyOf(
    z.object({
      decision: z.enum(["DISETUJUI", "DITOLAK"]),
      customAfterValue: z.union([money, z.record(z.string(), money)]).optional(),
    }),
    req,
  );
  await decideProposal(req, input.decision, input.customAfterValue);
  await refreshState(res, businessIdOf(req));
}));

app.post("/api/receivables/:id/reminder-draft", requireAuth, asyncRoute(async (req, res) => {
  const businessId = businessIdOf(req);
  const payment = await prisma.pendingPayment.findFirst({
    where: { id: routeParam(req, "id"), businessId, status: "BELUM_LUNAS" },
    include: { customer: true, business: true },
  });
  if (!payment) throw new HttpError("Tagihan belum lunas tidak ditemukan.", 404);
  const date = dateOnly(payment.dueDate);
  const amount = new Intl.NumberFormat("id-ID").format(payment.remainingAmount);
  const due = new Intl.DateTimeFormat("id-ID", {
    dateStyle: "long",
    timeZone: "Asia/Jakarta",
  }).format(payment.dueDate);
  const message =
    payment.customer.type === "LANGGANAN"
      ? `Assalamualaikum ${payment.customer.name}, semoga sehat selalu 🙏\n\nTerima kasih sudah mempercayakan pesanan ${payment.orderDescription} di ${payment.business.name}. Izin mengingatkan dengan santai untuk sisa pelunasan Rp${amount} yang jatuh tempo pada ${due}.\n\nTerima kasih banyak atas kerja samanya.`
      : `Selamat siang Bapak/Ibu ${payment.customer.name},\n\nKami dari ${payment.business.name} mengucapkan terima kasih atas pesanan ${payment.orderDescription}. Berikut rincian tagihan yang masih belum lunas:\n• Total pesanan: Rp${new Intl.NumberFormat("id-ID").format(payment.totalAmount)}\n• Sudah dibayar: Rp${new Intl.NumberFormat("id-ID").format(payment.paidAmount)}\n• Sisa pelunasan: Rp${amount}\n• Jatuh tempo: ${due}\n\nMohon konfirmasi apabila pembayaran telah dijadwalkan. Terima kasih.`;
  await prisma.paymentReminderLog.create({
    data: {
      pendingPaymentId: payment.id,
      message,
      status: "DRAF",
    },
  });
  await audit(businessId, actorOf(req), "PAYMENT_REMINDER_DRAFTED", {
    paymentId: payment.id,
    dueDate: date,
  });
  res.json({ message, phone: payment.customer.phone });
}));

app.post("/api/receivables/:id/reminder-opened", requireAuth, asyncRoute(async (req, res) => {
  const input = bodyOf(z.object({ message: z.string().trim().min(1).max(3000) }), req);
  const businessId = businessIdOf(req);
  const payment = await prisma.pendingPayment.findFirst({
    where: { id: routeParam(req, "id"), businessId, status: "BELUM_LUNAS" },
    select: { id: true },
  });
  if (!payment) throw new HttpError("Tagihan belum lunas tidak ditemukan.", 404);
  await prisma.paymentReminderLog.create({
    data: {
      pendingPaymentId: payment.id,
      message: input.message,
      status: "DIBUKA_WA",
    },
  });
  await audit(businessId, actorOf(req), "PAYMENT_REMINDER_OPENED", {
    paymentId: payment.id,
  });
  await refreshState(res, businessId);
}));

app.post("/api/receivables/:id/paid", requireAuth, asyncRoute(async (req, res) => {
  const businessId = businessIdOf(req);
  const payment = await prisma.pendingPayment.findFirst({
    where: { id: routeParam(req, "id"), businessId, status: "BELUM_LUNAS" },
    include: { customer: true },
  });
  if (!payment) throw new HttpError("Tagihan belum lunas tidak ditemukan.", 404);
  await prisma.$transaction(async (tx) => {
    await tx.pendingPayment.update({
      where: { id: payment.id },
      data: { paidAmount: payment.totalAmount, remainingAmount: 0, status: "LUNAS", paidAt: new Date() },
    });
    await tx.transaction.create({
      data: {
        businessId,
        customerId: payment.customerId,
        type: "PEMASUKAN",
        channel: "LANGSUNG",
        title: `Pelunasan Tagihan ${payment.customer.name}`,
        grossAmount: payment.remainingAmount,
        receivedAmount: payment.remainingAmount,
        commissionCut: 0,
        netAmount: payment.remainingAmount,
        date: new Date(),
        notes: payment.orderDescription,
      },
    });
    await tx.auditLog.create({
      data: {
        businessId,
        actor: actorOf(req),
        action: "PAYMENT_MARKED_PAID",
        detail: { paymentId: payment.id, amount: payment.remainingAmount },
      },
    });
  });
  await refreshState(res, businessId);
}));

const obligationShape = z.object({
  id: z.string().optional(),
  name: z.string().trim().min(1).max(120),
  category: z.string().trim().min(1).max(80),
  amount: money,
  dueDay: z.number().int().min(1).max(31),
  frequency: z.enum(["BULANAN", "MINGGUAN"]).optional().default("BULANAN"),
  notes: z.string().max(500).optional().default(""),
});

app.post("/api/obligations", requireAuth, asyncRoute(async (req, res) => {
  const input = bodyOf(obligationShape, req);
  const businessId = businessIdOf(req);
  if (input.id) {
    const existing = await prisma.recurringObligation.findFirst({
      where: { id: input.id, businessId },
    });
    if (!existing) throw new HttpError("Pengeluaran rutin tidak ditemukan.", 404);
    await prisma.recurringObligation.update({
      where: { id: existing.id },
      data: input,
    });
  } else {
    await prisma.recurringObligation.create({
      data: { businessId, ...input },
    });
  }
  await audit(businessId, actorOf(req), "RECURRING_OBLIGATION_SAVED", {
    name: input.name,
    amount: input.amount,
  });
  await refreshState(res, businessId);
}));

app.delete("/api/obligations/:id", requireAuth, asyncRoute(async (req, res) => {
  const businessId = businessIdOf(req);
  const result = await prisma.recurringObligation.deleteMany({
    where: { id: routeParam(req, "id"), businessId },
  });
  if (!result.count) throw new HttpError("Pengeluaran rutin tidak ditemukan.", 404);
  await audit(businessId, actorOf(req), "RECURRING_OBLIGATION_DELETED", {
    obligationId: routeParam(req, "id"),
  });
  await refreshState(res, businessId);
}));

app.patch("/api/reports/monthly/:month", requireAuth, asyncRoute(async (req, res) => {
  const input = bodyOf(
    z.object({
      grossRevenue: money.optional(),
      appCommissionCut: money.optional(),
      operationalExpenses: money.optional(),
    }).refine((value) => Object.keys(value).length > 0),
    req,
  );
  const month = routeParam(req, "month");
  if (!/^\d{4}-\d{2}$/.test(month)) {
    throw new HttpError("Periode laporan tidak valid.");
  }
  const businessId = businessIdOf(req);
  await prisma.monthlyReportAdjustment.upsert({
    where: { businessId_month: { businessId, month } },
    create: { businessId, month, ...input },
    update: input,
  });
  await audit(businessId, actorOf(req), "MONTHLY_REPORT_CORRECTED", {
    month,
    changes: input,
  });
  await refreshState(res, businessId);
}));

app.post("/api/reports/export", requireAuth, asyncRoute(async (req, res) => {
  const input = bodyOf(
    z.object({
      periodStart: dateString,
      periodEnd: dateString,
    }),
    req,
  );
  const businessId = businessIdOf(req);
  const start = new Date(`${input.periodStart}T00:00:00.000Z`);
  const end = new Date(`${input.periodEnd}T23:59:59.999Z`);
  if (start > end) throw new HttpError("Rentang periode laporan tidak valid.");
  const [state, records] = await Promise.all([
    getBusinessState(businessId),
    prisma.transaction.findMany({
      where: { businessId, date: { gte: start, lte: end } },
      orderBy: { date: "asc" },
    }),
  ]);
  const snapshotData = {
    profile: state.profile,
    periodStart: input.periodStart,
    periodEnd: input.periodEnd,
    summary: state.threeMonthSummary,
    transactions: records.map((item) => ({
      date: dateOnly(item.date),
      title: item.title,
      type: item.type,
      grossAmount: item.grossAmount,
      commissionCut: item.commissionCut,
      netAmount: item.netAmount,
    })),
    printedAt: new Date().toISOString(),
    source: "Pencatatan mandiri pemilik usaha",
  };
  const report = await prisma.reportExport.create({
    data: {
      businessId,
      periodStart: start,
      periodEnd: end,
      snapshotData,
    },
  });
  await audit(businessId, actorOf(req), "REPORT_EXPORTED", {
    reportId: report.id,
    periodStart: input.periodStart,
    periodEnd: input.periodEnd,
  });
  res.json({ id: report.id, snapshot: snapshotData });
}));

app.post("/api/demo/reset", requireAuth, asyncRoute(async (req, res) => {
  if (authOf(req).email !== (process.env.DEMO_EMAIL || "demo@finumkm.local")) {
    throw new HttpError("Fitur ini hanya untuk akun contoh (demo).", 403);
  }
  const businessId = businessIdOf(req);
  const dayOffset = (days: number) => {
    const d = new Date();
    d.setDate(d.getDate() + days);
    d.setHours(12, 0, 0, 0);
    return d;
  };
  const dateForMonthOffset = (monthOffset: number) => {
    const now = new Date();
    return new Date(Date.UTC(now.getFullYear(), now.getMonth() + monthOffset, 15, 12));
  };

  await prisma.$transaction(async (tx) => {
    await tx.paymentReminderLog.deleteMany({ where: { pendingPayment: { businessId } } });
    await tx.pendingPayment.deleteMany({ where: { businessId } });
    await tx.transactionItem.deleteMany({ where: { transaction: { businessId } } });
    await tx.transaction.deleteMany({ where: { businessId } });
    await tx.customer.deleteMany({ where: { businessId } });
    await tx.agentProposal.deleteMany({ where: { businessId } });
    await tx.recurringObligation.deleteMany({ where: { businessId } });
    await tx.monthlyReportAdjustment.deleteMany({ where: { businessId } });
    await tx.menuPriceHistory.deleteMany({ where: { menuItem: { businessId } } });
    await tx.menuPlatformPrice.deleteMany({ where: { menuItem: { businessId } } });
    await tx.recipeLine.deleteMany({ where: { menuItem: { businessId } } });
    await tx.menuItem.deleteMany({ where: { businessId } });
    await tx.ingredientPrice.deleteMany({ where: { ingredient: { businessId } } });
    await tx.ingredient.deleteMany({ where: { businessId } });
    await tx.platformFee.deleteMany({ where: { businessId } });

    await tx.business.update({
      where: { id: businessId },
      data: {
        name: "Warung Nusantara Berkah",
        culinaryType: "Kuliner Nusantara & Katering",
        location: "Jl. Margonda Raya No. 48, Depok",
        startDate: new Date("2024-03-10T12:00:00.000Z"),
        initialCashBalance: 3_400_000,
        ingredientAlertThreshold: 5,
        safeInstallmentRatio: 30,
        owner: { update: { name: "Bu Berkah" } },
      },
    });

    await tx.platformFee.createMany({
      data: [
        { businessId, platform: "GOFOOD", percent: 20, fixedFee: 1000 },
        { businessId, platform: "GRABFOOD", percent: 20, fixedFee: 0 },
        { businessId, platform: "SHOPEEFOOD", percent: 20, fixedFee: 0 },
      ],
    });

    const eggs = await tx.ingredient.create({
      data: {
        businessId,
        name: "Telur Ayam Negeri",
        baseUnit: "gram",
        supplier: "Agen Telur Pasar Kemiri",
        prices: {
          create: [
            {
              packPrice: 28_000,
              quantityBaseUnit: 1000,
              source: "Catatan pemilik",
              note: "Harga awal normal",
              effectiveAt: dayOffset(-30),
            },
          ],
        },
      },
    });
    const rice = await tx.ingredient.create({
      data: {
        businessId,
        name: "Beras Pulen Setra Ramos",
        baseUnit: "gram",
        supplier: "Toko Beras Makmur",
        prices: {
          create: [
            {
              packPrice: 15_000,
              quantityBaseUnit: 1000,
              source: "Catatan pemilik",
              note: "Harga stabil",
            },
          ],
        },
      },
    });
    const chicken = await tx.ingredient.create({
      data: {
        businessId,
        name: "Daging Ayam Fillet",
        baseUnit: "gram",
        supplier: "Potong Ayam H. Ridwan",
        prices: {
          create: [
            {
              packPrice: 40_000,
              quantityBaseUnit: 1000,
              source: "Catatan pemilik",
              note: "Harga langganan",
            },
          ],
        },
      },
    });

    await tx.menuItem.create({
      data: {
        businessId,
        name: "Nasi Goreng Spesial",
        category: "Makanan Utama",
        basePrice: 22_000,
        platformPrices: {
          create: [
            { platform: "GOFOOD", salePrice: 22_000 },
            { platform: "GRABFOOD", salePrice: 25_000 },
            { platform: "SHOPEEFOOD", salePrice: 25_000 },
          ],
        },
        recipe: {
          create: [
            { ingredientId: eggs.id, quantityBaseUnit: 60 },
            { ingredientId: rice.id, quantityBaseUnit: 160 },
          ],
        },
      },
    });
    await tx.menuItem.create({
      data: {
        businessId,
        name: "Ayam Geprek Sambal Matah",
        category: "Makanan Utama",
        basePrice: 24_000,
        platformPrices: {
          create: [
            { platform: "GOFOOD", salePrice: 28_500 },
            { platform: "GRABFOOD", salePrice: 27_500 },
            { platform: "SHOPEEFOOD", salePrice: 27_500 },
          ],
        },
        recipe: {
          create: [
            { ingredientId: chicken.id, quantityBaseUnit: 130 },
            { ingredientId: rice.id, quantityBaseUnit: 150 },
          ],
        },
      },
    });

    const customer = await tx.customer.create({
      data: {
        businessId,
        name: "Bu Sari",
        type: "LANGGANAN",
        phone: "081288903341",
      },
    });
    const officeCustomer = await tx.customer.create({
      data: {
        businessId,
        name: "Kantor Pak Budi",
        type: "BARU",
        phone: "081377129018",
      },
    });

    const demoTrx = [
      { type: "PEMASUKAN", channel: "GOFOOD", title: "Penjualan 15 Nasi Goreng Spesial via GoFood", grossAmount: 330_000, commissionCut: 67_000, netAmount: 263_000, daysAgo: 0 },
      { type: "PEMASUKAN", channel: "GRABFOOD", title: "Penjualan 10 Ayam Geprek via GrabFood", grossAmount: 275_000, commissionCut: 55_000, netAmount: 220_000, daysAgo: 0 },
      { type: "PEMASUKAN", channel: "LANGSUNG", title: "DP Pesanan Nasi Kotak Bu Sari", grossAmount: 500_000, commissionCut: 0, netAmount: 500_000, daysAgo: 0 },
      { type: "PENGELUARAN", channel: "LANGSUNG", title: "Beli Telur Ayam Negeri 5 kg", grossAmount: 170_000, commissionCut: 0, netAmount: 170_000, daysAgo: 0 },
      { type: "PEMASUKAN", channel: "GOFOOD", title: "Rekap Mingguan GoFood", grossAmount: 7_695_000, commissionCut: 1_538_000, netAmount: 6_157_000, daysAgo: 1 },
      { type: "PEMASUKAN", channel: "GRABFOOD", title: "Rekap Mingguan GrabFood", grossAmount: 4_700_000, commissionCut: 940_000, netAmount: 3_760_000, daysAgo: 2 },
      { type: "PEMASUKAN", channel: "SHOPEEFOOD", title: "Rekap Mingguan ShopeeFood", grossAmount: 3_000_000, commissionCut: 600_000, netAmount: 2_400_000, daysAgo: 3 },
      { type: "PEMASUKAN", channel: "LANGSUNG", title: "Penjualan Makan di Warung & Katering", grossAmount: 8_000_000, commissionCut: 0, netAmount: 8_000_000, daysAgo: 4 },
      { type: "PENGELUARAN", channel: "LANGSUNG", title: "Belanja Bahan Pokok", grossAmount: 6_480_000, commissionCut: 0, netAmount: 6_480_000, daysAgo: 5 },
      { type: "PENGELUARAN", channel: "LANGSUNG", title: "Kemasan & Operasional Dapur", grossAmount: 3_200_000, commissionCut: 0, netAmount: 3_200_000, daysAgo: 6 },
    ];
    let dpTransactionId: string | undefined;
    for (const [index, item] of demoTrx.entries()) {
      const created = await tx.transaction.create({
        data: {
          businessId,
          customerId: index === 2 ? customer.id : null,
          type: item.type,
          channel: item.channel,
          title: item.title,
          grossAmount: item.grossAmount,
          receivedAmount: item.grossAmount,
          commissionCut: item.commissionCut,
          netAmount: item.netAmount,
          date: dayOffset(-item.daysAgo),
          notes: index === 2 ? "Total Rp1.000.000, sisa DP Rp500.000" : "",
        },
      });
      if (index === 2) dpTransactionId = created.id;
    }

    await tx.pendingPayment.create({
      data: {
        businessId,
        customerId: customer.id,
        transactionId: dpTransactionId,
        orderDescription: "Sisa DP Pesanan 40 Paket Nasi Kotak",
        orderDate: dayOffset(0),
        dueDate: dayOffset(4),
        totalAmount: 1_000_000,
        paidAmount: 500_000,
        remainingAmount: 500_000,
      },
    });
    await tx.pendingPayment.create({
      data: {
        businessId,
        customerId: officeCustomer.id,
        orderDescription: "Langganan Makan Siang Karyawan (20 Pax)",
        orderDate: dayOffset(-14),
        dueDate: dayOffset(10),
        totalAmount: 900_000,
        paidAmount: 500_000,
        remainingAmount: 400_000,
      },
    });

    await tx.recurringObligation.createMany({
      data: [
        { businessId, name: "Listrik, Air & Gas Dapur", category: "Operasional Dapur", amount: 950_000, dueDay: 15, notes: "Tagihan rutin pertengahan bulan" },
        { businessId, name: "Gaji Tim Dapur (2 Orang)", category: "Tenaga Kerja", amount: 4_000_000, dueDay: 20, notes: "Gaji juru masak & asisten bungkus" },
        { businessId, name: "Sewa Tempat", category: "Sewa & Tempat", amount: 12_500_000, dueDay: 25, notes: "Termin sewa ruko jatuh tempo tanggal 25" },
        { businessId, name: "Cicilan Freezer Dapur", category: "Cicilan Alat", amount: 650_000, dueDay: 28, notes: "Angsuran ke-7 dari 12 bulan" },
      ],
    });

    for (const [offset, grossRevenue, appCommissionCut, operationalExpenses] of [
      [-2, 21_800_000, 2_750_000, 9_400_000],
      [-1, 23_400_000, 3_020_000, 9_680_000],
    ] as const) {
      const d = dateForMonthOffset(offset);
      const month = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
      await tx.monthlyReportAdjustment.create({
        data: { businessId, month, grossRevenue, appCommissionCut, operationalExpenses },
      });
    }

    await tx.auditLog.create({
      data: {
        businessId,
        actor: actorOf(req),
        action: "DEMO_DATA_RESET",
        detail: { resetAt: new Date().toISOString() },
      },
    });
  }, { maxWait: 10_000, timeout: 60_000 });

  await refreshState(res, businessId);
}));

app.post("/api/chat", requireAuth, asyncRoute(async (req, res) => {
  const input = bodyOf(
    z.object({
      message: z.string().trim().min(1).max(1000),
      page: z.string().max(100).optional(),
    }),
    req,
  );
  const businessId = businessIdOf(req);
  const state = await getBusinessState(businessId);
  const message = input.message.toLowerCase();
  const appHelpReply = getAppHelpReply(input.message, input.page ?? "");
  let reply = "";
  let proposal: Record<string, unknown> | null = null;

  const geminiApiKey = process.env.GEMINI_API_KEY?.trim();
  if (geminiApiKey) {
    let result: Awaited<ReturnType<typeof generateGeminiReply>>;
    try {
      result = await generateGeminiReply({
        apiKey: geminiApiKey,
        model: process.env.GEMINI_MODEL || "gemini-2.0-flash",
        message: input.message,
        page: input.page ?? "",
        appGuide: APP_HELP_GUIDE,
        financeContext: appHelpReply
          ? {}
          : {
              kpis: state.kpis,
              pendingApprovalsCount: state.pendingApprovalsCount,
              commissionPresets: state.profile.commissionPresets,
              menuPerformance: state.menus.map((menu) => ({
                id: menu.id,
                name: menu.name,
                hpp: menu.hpp,
                platforms: menu.platformAnalysis.map((platform) => ({
                  key: platform.key,
                  label: platform.label,
                  price: platform.price,
                  commission: platform.cut,
                  profit: platform.profit,
                  suggestedPrice: platform.suggestedPrice,
                })),
              })),
              ingredientAlerts: state.elevatedIngredients.map((ingredient) => ({
                name: ingredient.name,
                increasePct: ingredient.increasePct,
              })),
              cashProjection: {
                dailyOperatingNet: state.cashProjection30Days.dailyOperatingNet,
                firstDeficit: state.cashProjection30Days.firstDeficit
                  ? {
                      dateLabel: state.cashProjection30Days.firstDeficit.dateLabel,
                      amount: Math.abs(state.cashProjection30Days.firstDeficit.saldo),
                    }
                  : null,
              },
              receivables: {
                unpaidCount: state.receivables.filter((item) => item.status !== "LUNAS").length,
                totalRemaining: state.receivables
                  .filter((item) => item.status !== "LUNAS")
                  .reduce((sum, item) => sum + item.remainingAmount, 0),
              },
              threeMonthSummary: state.threeMonthSummary,
            },
        allowFinancialActions: !appHelpReply,
      });
    } catch (error) {
      if (error instanceof GeminiError) throw new HttpError(error.message, error.status);
      throw error;
    }

    reply = result.text;
    if (!appHelpReply && result.functionCall?.name === "propose_app_price_change") {
      const { menuName, platform } = result.functionCall.args;
      const menu = state.menus.find(
        (item) => item.name.toLocaleLowerCase() === menuName.toLocaleLowerCase(),
      );
      if (!menu) throw new HttpError("Gemini memilih menu yang tidak tersedia.", 502);
      const analysis = menu.platformAnalysis.find((item) => item.key === platform);
      if (!analysis) throw new HttpError("Gemini memilih platform yang tidak tersedia.", 502);

      const created = await upsertPlatformPriceProposal({
        businessId,
        menuId: menu.id,
        menuName: menu.name,
        menuHpp: menu.hpp,
        platform,
        platformLabel: analysis.label,
        currentPrice: analysis.price,
        currentProfit: analysis.profit,
        suggestedPrice: analysis.suggestedPrice,
        preset: state.profile.commissionPresets[platform],
      });
      proposal = {
        kind: "CRUD_MUTATION",
        proposalId: created.id,
        title: created.title,
        beforeText: created.beforeLabel,
        afterText: created.afterLabel,
        suggestedPrice: analysis.suggestedPrice,
        status: "MENUNGGU",
      };
      if (!reply) {
        reply = `Saya sudah menyiapkan saran harga baru untuk ${menu.name} di ${analysis.label}. Harga belum berubah sampai Bapak/Ibu menekan tombol Pakai Harga Ini.`;
      }
    }
  }

  if (!geminiApiKey && appHelpReply) {
    reply = appHelpReply;
  } else if (
    !geminiApiKey &&
    /(saldo kas|kas saat ini|saldo sekarang|uang tunai|uang kas)/.test(message) &&
    !/(30 hari|prediksi|minus|aman|cukup)/.test(message)
  ) {
    reply = `Uang kas Bapak/Ibu saat ini sebesar ${formatRp(state.kpis.currentCash)}.`;
  } else if (!geminiApiKey && /(komisi|potongan)/.test(message)) {
    const platforms = [
      ["GOFOOD", /\bgofood\b/],
      ["GRABFOOD", /\bgrabfood\b/],
      ["SHOPEEFOOD", /\bshopeefood\b/],
    ] as const;
    const selected = platforms.filter(([, pattern]) => pattern.test(message));
    const fees = selected.length
      ? selected
      : platforms;
    reply =
      "Potongan aplikasi saat ini: " +
      fees
        .map(([platform]) => {
          const fee = state.profile.commissionPresets[platform];
          return `${fee.label} ${fee.percent}%${fee.fixedFee ? ` + ${formatRp(fee.fixedFee)}` : ""}`;
        })
        .join(", ") +
      ".";
  } else if (!geminiApiKey && /(boncos|menu mana|margin terendah|untung paling rendah|untungnya tipis|untung tipis)/.test(message)) {
    const worst = state.menus
      .flatMap((menu) => menu.platformAnalysis.slice(1).map((platform) => ({ menu, platform })))
      .sort((left, right) => left.platform.profit - right.platform.profit)[0];
    if (worst) {
      const platformKey = worst.platform.key as "GOFOOD" | "GRABFOOD" | "SHOPEEFOOD";
      reply = `${worst.menu.name} di ${worst.platform.label} untung bersihnya paling tipis: ${formatRp(worst.platform.profit)} per porsi setelah dikurangi potongan aplikasi dan modal bahan. Harga sekarang ${formatRp(worst.platform.price)}; saran harga aman agar untungnya setara makan di warung adalah ${formatRp(worst.platform.suggestedPrice)}.`;
      const created = await upsertPlatformPriceProposal({
        businessId,
        menuId: worst.menu.id,
        menuName: worst.menu.name,
        menuHpp: worst.menu.hpp,
        platform: platformKey,
        platformLabel: worst.platform.label,
        currentPrice: worst.platform.price,
        currentProfit: worst.platform.profit,
        suggestedPrice: worst.platform.suggestedPrice,
        preset: state.profile.commissionPresets[platformKey],
      });
      proposal = {
        kind: "CRUD_MUTATION",
        proposalId: created.id,
        title: created.title,
        beforeText: created.beforeLabel,
        afterText: created.afterLabel,
        suggestedPrice: worst.platform.suggestedPrice,
        status: "MENUNGGU",
      };
    }
  } else if (!geminiApiKey && /(kas|30 hari|minus|sewa|aman|cukup)/.test(message)) {
    const deficit = state.cashProjection30Days.firstDeficit;
    if (deficit) {
      const amount = formatRp(Math.abs(deficit.saldo));
      const candidates = state.cashProjection30Days.suggestions
        .map((item) => `${item.customerName} (${formatRp(item.remainingAmount)})`)
        .join(" dan ");
      reply = `Pada ${deficit.dateLabel}, uang kas diperkirakan kurang ${amount}${deficit.dueNames.length ? ` untuk bayar ${deficit.dueNames.join(", ")}` : ""}. Pesanan belum lunas yang bisa segera ditagih: ${candidates || "belum ada"}. Bapak/Ibu bisa buka menu Catat & Tagihan untuk mengirim pengingat WhatsApp.`;
    } else {
      reply = `Alhamdulillah, perkiraan uang kas Bapak/Ibu aman untuk 30 hari ke depan (rata-rata arus kas harian ${formatRp(state.cashProjection30Days.dailyOperatingNet)}/hari).`;
    }
  } else if (!geminiApiKey && /(tagih|pengingat|wa|pelunasan|bu sari|belum lunas)/.test(message)) {
    const unpaid = state.receivables.filter((item) => item.status !== "LUNAS");
    const total = unpaid.reduce((sum, item) => sum + item.remainingAmount, 0);
    reply = `Saat ini ada ${unpaid.length} pesanan yang belum lunas dengan total sisa ${formatRp(total)}. Bapak/Ibu bisa buka menu Catat & Tagihan lalu pilih tab Tagihan Belum Lunas untuk mengirim pesan WhatsApp yang sopan.`;
  } else if (!geminiApiKey && /(hpp|bahan|telur|harga bahan|modal bahan)/.test(message)) {
    const alerts = state.elevatedIngredients;
    reply = alerts.length
      ? `Harga bahan yang naik cukup tinggi: ${alerts.map((item) => `${item.name} (+${item.increasePct}%)`).join(", ")}. Bapak/Ibu bisa buka menu Menu & Harga lalu klik Hitung Dampak Kenaikan Harga untuk melihat pilihan penyesuaiannya.`
      : "Saat ini belum ada kenaikan harga bahan pokok yang melewati batas peringatan.";
  } else if (!geminiApiKey && /(cicilan|laporan|untung|laba)/.test(message)) {
    reply = `Rata-rata untung bersih 3 bulan terakhir sebesar ${formatRp(state.threeMonthSummary.avgMonthlyNet)} per bulan. Batas cicilan yang aman (${state.threeMonthSummary.ratio}%) adalah sekitar ${formatRp(state.threeMonthSummary.safeInstallmentLimit)} per bulan.`;
  }

  if (!reply) {
    reply =
      "Halo Bapak/Ibu, saya siap membantu cek uang kas, untung menu di GoFood/Grab/Shopee, tagihan pelanggan belum lunas, atau cara pakai menu di aplikasi ini. Silakan pilih pertanyaan di bawah atau ketik saja pertanyaan Bapak/Ibu.";
  }

  await audit(businessId, actorOf(req), "COPILOT_QUERY", {
    page: input.page ?? "",
    messageLength: input.message.length,
    proposalId: proposal?.proposalId ?? null,
  });
  res.json({ reply, proposal });
}));

app.use((error: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  if (error instanceof HttpError) {
    res.status(error.status).json({ error: error.message });
    return;
  }
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2002") {
      res.status(409).json({ error: "Data dengan nilai tersebut sudah terdaftar." });
      return;
    }
    if (error.code === "P2003") {
      res.status(409).json({ error: "Data terkait masih digunakan dan tidak dapat dihapus." });
      return;
    }
  }
  console.error("Permintaan backend gagal:", error);
  res.status(500).json({ error: "Terjadi kesalahan pada backend." });
});

export default app;
