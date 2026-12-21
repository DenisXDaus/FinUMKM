import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();
const email = process.env.DEMO_EMAIL || "demo@finumkm.local";
const password = process.env.DEMO_PASSWORD || "FinUMKM-demo-2026";

function dayOffset(days: number) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  date.setHours(12, 0, 0, 0);
  return date;
}

function dateForMonthOffset(monthOffset: number) {
  const now = new Date();
  return new Date(Date.UTC(now.getFullYear(), now.getMonth() + monthOffset, 15, 12));
}

async function main() {
  if (await prisma.user.findUnique({ where: { email } })) return;

  const passwordHash = await bcrypt.hash(password, 12);
  await prisma.$transaction(async (tx) => {
    const user = await tx.user.create({
      data: { email, passwordHash, name: "Bu Berkah" },
    });
    const business = await tx.business.create({
      data: {
        ownerId: user.id,
        name: "Warung Nusantara Berkah",
        culinaryType: "Kuliner Nusantara & Katering",
        location: "Jl. Margonda Raya No. 48, Depok",
        startDate: new Date("2024-03-10T12:00:00.000Z"),
        initialCashBalance: 3_400_000,
      },
    });

    await tx.platformFee.createMany({
      data: [
        { businessId: business.id, platform: "GOFOOD", percent: 20, fixedFee: 1000 },
        { businessId: business.id, platform: "GRABFOOD", percent: 20, fixedFee: 0 },
        { businessId: business.id, platform: "SHOPEEFOOD", percent: 20, fixedFee: 0 },
      ],
    });

    const eggs = await tx.ingredient.create({
      data: {
        businessId: business.id,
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
        businessId: business.id,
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
        businessId: business.id,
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

    const nasiGoreng = await tx.menuItem.create({
      data: {
        businessId: business.id,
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
    const ayamGeprek = await tx.menuItem.create({
      data: {
        businessId: business.id,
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

    const transactions = [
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

    const customer = await tx.customer.create({
      data: {
        businessId: business.id,
        name: "Bu Sari",
        type: "LANGGANAN",
        phone: "081288903341",
      },
    });

    let dpTransactionId: string | undefined;
    for (const [index, item] of transactions.entries()) {
      const created = await tx.transaction.create({
        data: {
          businessId: business.id,
          customerId: index === 2 ? customer.id : null,
          type: item.type,
          channel: item.channel,
          title: item.title,
          grossAmount: item.grossAmount,
          receivedAmount: item.netAmount,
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
        businessId: business.id,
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

    const officeCustomer = await tx.customer.create({
      data: {
        businessId: business.id,
        name: "Kantor Pak Budi",
        type: "BARU",
        phone: "081377129018",
      },
    });
    await tx.pendingPayment.create({
      data: {
        businessId: business.id,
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
        { businessId: business.id, name: "Listrik, Air & Gas Dapur", category: "Operasional Dapur", amount: 950_000, dueDay: 15, notes: "Tagihan rutin pertengahan bulan" },
        { businessId: business.id, name: "Gaji Tim Dapur (2 Orang)", category: "Tenaga Kerja", amount: 4_000_000, dueDay: 20, notes: "Gaji juru masak & asisten bungkus" },
        { businessId: business.id, name: "Sewa Tempat", category: "Sewa & Tempat", amount: 12_500_000, dueDay: 25, notes: "Termin sewa ruko jatuh tempo tanggal 25" },
        { businessId: business.id, name: "Cicilan Freezer Dapur", category: "Cicilan Alat", amount: 650_000, dueDay: 28, notes: "Angsuran ke-7 dari 12 bulan" },
      ],
    });

    for (const [offset, grossRevenue, appCommissionCut, operationalExpenses] of [
      [-2, 21_800_000, 2_750_000, 9_400_000],
      [-1, 23_400_000, 3_020_000, 9_680_000],
    ] as const) {
      const date = dateForMonthOffset(offset);
      const month = `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}`;
      await tx.monthlyReportAdjustment.create({
        data: { businessId: business.id, month, grossRevenue, appCommissionCut, operationalExpenses },
      });
    }

    await tx.auditLog.create({
      data: {
        businessId: business.id,
        actor: "system",
        action: "DEMO_SEED_CREATED",
        detail: { menuIds: [nasiGoreng.id, ayamGeprek.id], generatedBy: "prisma-seed" },
      },
    });
  }, { maxWait: 10_000, timeout: 60_000 });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error: unknown) => {
    console.error(error);
    await prisma.$disconnect();
    process.exitCode = 1;
  });
