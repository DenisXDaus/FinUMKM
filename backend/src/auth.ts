import type { Request, Response } from "express";
import jwt, { type JwtPayload } from "jsonwebtoken";
import type { RequestHandler } from "express";

const COOKIE_NAME = "finumkm_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7;

function getSecret() {
  const value =
    process.env.SESSION_SECRET ||
    (process.env.NODE_ENV === "production"
      ? ""
      : "local-development-secret-change-before-deploy-32chars");
  if (!value) throw new Error("SESSION_SECRET wajib disetel di production.");
  return value;
}

export type AuthContext = { userId: string; businessId: string; email: string };

declare global {
  namespace Express {
    interface Request {
      auth?: AuthContext;
    }
  }
}

export function setSession(res: Response, auth: AuthContext) {
  const token = jwt.sign(auth, getSecret(), { expiresIn: SESSION_TTL_SECONDS });
  res.cookie(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_TTL_SECONDS * 1000,
  });
}

export function clearSession(res: Response) {
  res.clearCookie(COOKIE_NAME, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
  });
}

export const requireAuth: RequestHandler = (req, res, next) => {
  const token = req.cookies?.[COOKIE_NAME];
  if (!token) {
    res.status(401).json({ error: "Silakan masuk untuk melanjutkan." });
    return;
  }

  try {
    const payload = jwt.verify(token, getSecret()) as JwtPayload & AuthContext;
    if (!payload.userId || !payload.businessId || !payload.email) {
      res.status(401).json({ error: "Sesi tidak valid. Silakan masuk kembali." });
      return;
    }
    req.auth = {
      userId: payload.userId,
      businessId: payload.businessId,
      email: payload.email,
    };
    next();
  } catch {
    res.status(401).json({ error: "Sesi berakhir. Silakan masuk kembali." });
  }
};

export function authOf(req: Request): AuthContext {
  if (!req.auth) throw new Error("Konteks autentikasi tidak tersedia.");
  return req.auth;
}
