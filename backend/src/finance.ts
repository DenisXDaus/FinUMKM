import { prisma } from "./db.js";

const PLATFORMS = ["GOFOOD", "GRABFOOD", "SHOPEEFOOD"] as const;
const MONTHS = [
  "Januari", "Februari", "Maret", "April", "Mei", "Juni",
  "Juli", "Agustus", "September", "Oktober", "November", "Desember",
];
const MONTHS_SHORT = [
  "Jan", "Feb", "Mar", "Apr", "Mei", "Jun",
  "Jul", "Agu", "Sep", "Okt", "Nov", "Des",
];

export function dateOnly(value: Date | string) {
  const date = value instanceof Date ? value : new Date(value);
  return date.toISOString().slice(0, 10);
}

export function monthKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

export function calculateCommission(
  grossAmount: number,
  channel: string,
  fee: { percent: number; fixedFee: number } | undefined,
  orderCount = 1,
) {
  if (!fee || channel === "LANGSUNG" || grossAmount <= 0) return 0;
  const percentage = Math.round((grossAmount * fee.percent) / 100);
  const fixed = Math.round(fee.fixedFee * Math.max(1, orderCount));
  return Math.min(grossAmount, percentage + fixed);
}

function pricePerBaseUnit(price: {
  packPrice: number;
  quantityBaseUnit: number;
} | undefined) {
  if (!price || price.quantityBaseUnit <= 0) return 0;
  return price.packPrice / price.quantityBaseUnit;
}

function calculateHpp(
  recipe: Array<{
    quantityBaseUnit: number;
    ingredient: { prices: Array<{ packPrice: number; quantityBaseUnit: number }> };
  }>,
) {
  return Math.round(
    recipe.reduce(
      (sum, line) =>
        sum +
        line.quantityBaseUnit *
          pricePerBaseUnit(line.ingredient.prices[0]),
      0,
    ),
  );
}

function daysBetween(left: Date, right: Date) {
  const leftDay = Date.UTC(left.getFullYear(), left.getMonth(), left.getDate());
  const rightDay = Date.UTC(right.getFullYear(), right.getMonth(), right.getDate());
  return Math.round((rightDay - leftDay) / 86_400_000);
}

export async function getBusinessState(businessId: string) {
  const business = await prisma.business.findUnique({
    where: { id: businessId },
    include: { owner: true, platformFees: true },
  });
  if (!business) throw new Error("Profil usaha tidak ditemukan.");

  const [ingredientsDb, menusDb, transactionsDb, pendingDb, obligationsDb, proposalsDb, adjustmentsDb] =
    await Promise.all([
      prisma.ingredient.findMany({
        where: { businessId },
        include: { prices: { orderBy: { effectiveAt: "desc" } } },
        orderBy: { name: "asc" },
      }),
      prisma.menuItem.findMany({
        where: { businessId, active: true },
        include: {
          platformPrices: true,
          recipe: {
            include: {
              ingredient: {
                include: { prices: { orderBy: { effectiveAt: "desc" }, take: 2 } },
              },
            },
          },
        },
        orderBy: { name: "asc" },
      }),
      prisma.transaction.findMany({
        where: { businessId },
        orderBy: [{ date: "desc" }, { createdAt: "desc" }],
      }),
      prisma.pendingPayment.findMany({
        where: { businessId },
        include: {
          customer: true,
          reminderLogs: { orderBy: { createdAt: "desc" }, take: 1 },
        },
        orderBy: { dueDate: "asc" },
      }),
      prisma.recurringObligation.findMany({
        where: { businessId },
        orderBy: { dueDay: "asc" },
      }),
      prisma.agentProposal.findMany({
        where: { businessId },
        orderBy: { createdAt: "desc" },
      }),
      prisma.monthlyReportAdjustment.findMany({ where: { businessId } }),
    ]);

  const fees = Object.fromEntries(
    business.platformFees.map((fee) => [
      fee.platform,
      { percent: fee.percent, fixedFee: fee.fixedFee },
    ]),
  );
  const commissionPresets = Object.fromEntries(
    PLATFORMS.map((platform) => [
      platform,
      {
        label:
          platform === "GOFOOD"
            ? "GoFood"
            : platform === "GRABFOOD"
              ? "GrabFood"
              : "ShopeeFood",
        percent: fees[platform]?.percent ?? 20,
        fixedFee: fees[platform]?.fixedFee ?? 0,
      },
    ]),
  );

  const ingredients = ingredientsDb.map((ingredient) => {
    const currentPrice = ingredient.prices[0];
    const previousPrice = ingredient.prices[1] ?? currentPrice;
    return {
      id: ingredient.id,
      name: ingredient.name,
      unit: ingredient.baseUnit,
      supplier: ingredient.supplier,
      pricePerUnit: pricePerBaseUnit(currentPrice),
      previousPricePerUnit: pricePerBaseUnit(previousPrice),
      lastUpdated: currentPrice ? dateOnly(currentPrice.effectiveAt) : "",
      priceHistory: ingredient.prices
        .slice()
        .reverse()
        .map((price) => ({
          date: dateOnly(price.effectiveAt),
          packPrice: price.packPrice,
          perUnit: pricePerBaseUnit(price),
          note: price.note,
        })),
    };
  });

  const menus = menusDb.map((menu) => {
    const recipe = menu.recipe.map((line) => ({
      ingredientId: line.ingredientId,
      qtyBase: line.quantityBaseUnit,
      cost: Math.round(
        line.quantityBaseUnit * pricePerBaseUnit(line.ingredient.prices[0]),
      ),
    }));
    const hpp = calculateHpp(menu.recipe);
    const directProfit = menu.basePrice - hpp;
    const appPrices = Object.fromEntries(
      menu.platformPrices.map((price) => [price.platform, price.salePrice]),
    );
    const platformAnalysis = [
      {
        key: "LANGSUNG",
        label: "Makan / Beli Langsung",
        price: menu.basePrice,
        cut: 0,
        netIn: menu.basePrice,
        profit: directProfit,
        suggestedPrice: menu.basePrice,
      },
      ...PLATFORMS.map((platform) => {
        const price = appPrices[platform] ?? menu.basePrice;
        const fee = fees[platform];
        const cut = calculateCommission(price, platform, fee);
        const profit = price - cut - hpp;
        const rate = (fee?.percent ?? 20) / 100;
        const fixed = fee?.fixedFee ?? 0;
        const targetNet = Math.max(menu.basePrice, hpp + 2000);
        const suggestedPrice =
          rate >= 1
            ? price
            : Math.ceil(((targetNet + fixed) / (1 - rate)) / 500) * 500;
        return {
          key: platform,
          label:
            platform === "GOFOOD"
              ? "GoFood"
              : platform === "GRABFOOD"
                ? "GrabFood"
                : "ShopeeFood",
          price,
          cut,
          netIn: price - cut,
          profit,
          suggestedPrice,
        };
      }),
    ];
    const appOnly = platformAnalysis.slice(1);
    const bestApp = appOnly.reduce((best, item) =>
      item.profit > best.profit ? item : best,
    );
    const weakestApp = appOnly.reduce((worst, item) =>
      item.profit < worst.profit ? item : worst,
    );
    return {
      id: menu.id,
      name: menu.name,
      category: menu.category,
      basePrice: menu.basePrice,
      appPrices,
      recipe,
      hpp,
      directProfit,
      marginPct:
        menu.basePrice > 0
          ? Math.round((directProfit / menu.basePrice) * 100)
          : 0,
      platformAnalysis,
      bestApp,
      weakestApp,
      isThinOrLoss:
        weakestApp.profit <= 0 || weakestApp.profit < directProfit * 0.72,
    };
  });

  const now = new Date();
  const today = dateOnly(now);
  const transactions = transactionsDb.map((transaction) => ({
    id: transaction.id,
    date: dateOnly(transaction.date),
    type: transaction.type,
    channel: transaction.channel,
    title: transaction.title,
    grossAmount: transaction.grossAmount,
    receivedAmount: transaction.receivedAmount ?? transaction.grossAmount,
    commissionCut: transaction.commissionCut,
    netAmount: transaction.netAmount,
    notes: transaction.notes,
  }));
  const income = transactionsDb.filter((transaction) => transaction.type === "PEMASUKAN");
  const expenses = transactionsDb.filter((transaction) => transaction.type === "PENGELUARAN");
  const grossRevenue = income.reduce(
    (sum, item) => sum + (item.receivedAmount ?? item.grossAmount),
    0,
  );
  const totalCommissionCut = income.reduce((sum, item) => sum + item.commissionCut, 0);
  const netIncome = income.reduce((sum, item) => sum + item.netAmount, 0);
  const totalExpenses = expenses.reduce((sum, item) => sum + item.netAmount, 0);
  const currentCash = business.initialCashBalance + netIncome - totalExpenses;
  const netProfit = grossRevenue - totalCommissionCut - totalExpenses;
  const kpis = {
    currentCash,
    grossRevenue,
    totalCommissionCut,
    totalExpenses,
    netProfit,
  };

  const elevatedIngredients = ingredients
    .map((ingredient) => {
      const previous = ingredient.previousPricePerUnit || ingredient.pricePerUnit;
      const increasePct =
        previous > 0
          ? Number((((ingredient.pricePerUnit - previous) / previous) * 100).toFixed(1))
          : 0;
      return { ...ingredient, increasePct };
    })
    .filter((ingredient) => ingredient.increasePct >= business.ingredientAlertThreshold)
    .sort((left, right) => right.increasePct - left.increasePct);

  const receivables = pendingDb.map((payment) => {
    const dueDate = dateOnly(payment.dueDate);
    const daysUntilDue = daysBetween(now, payment.dueDate);
    const ageDays = Math.abs(Math.min(0, daysUntilDue));
    const agingBucket =
      daysUntilDue < 0
        ? ageDays <= 7
          ? "0-7"
          : ageDays <= 30
            ? "8-30"
            : ">30"
        : daysUntilDue <= 7
        ? "0-7"
        : daysUntilDue <= 30
          ? "8-30"
          : ">30";
    const daysInfo =
      daysUntilDue < 0
        ? `Lewat jatuh tempo ${Math.abs(daysUntilDue)} hari`
        : daysUntilDue === 0
          ? "Jatuh tempo hari ini"
          : `Jatuh tempo ${daysUntilDue} hari lagi`;
    const latestLog = payment.reminderLogs[0];
    return {
      id: payment.id,
      transactionId: payment.transactionId,
      customerName: payment.customer.name,
      customerType: payment.customer.type,
      phone: payment.customer.phone,
      orderDescription: payment.orderDescription,
      orderDate: dateOnly(payment.orderDate),
      dueDate,
      agingBucket,
      daysInfo,
      totalAmount: payment.totalAmount,
      paidAmount: payment.paidAmount,
      remainingAmount: payment.remainingAmount,
      status: payment.status,
      waStatus: latestLog?.status === "DIBUKA_WA" ? "DIBUKA_WA" : "BELUM_DIKIRIM",
      lastWaOpenedAt: latestLog?.createdAt.toISOString() ?? null,
    };
  });

  const recurringExpenses = obligationsDb.map((obligation) => ({
    id: obligation.id,
    name: obligation.name,
    category: obligation.category,
    amount: obligation.amount,
    dueDay: obligation.dueDay,
    frequency: obligation.frequency,
    notes: obligation.notes,
  }));
  const unpaid = receivables.filter((payment) => payment.status !== "LUNAS");
  const netLast30Days = transactionsDb
    .filter((transaction) => transaction.date >= new Date(now.getTime() - 30 * 86_400_000))
    .reduce(
      (sum, transaction) =>
        sum +
        (transaction.type === "PEMASUKAN"
          ? transaction.netAmount
          : -transaction.netAmount),
      0,
    );
  const dailyOperatingNet = Math.round(netLast30Days / 30);
  type ProjectionDay = {
    index: number;
    dateLabel: string;
    date: string;
    dayOfMonth: number;
    saldo: number;
    saldoDenganTagihan: number;
    routineOut: number;
    dueNames: string[];
    isMinus: boolean;
  };
  const days: ProjectionDay[] = [];
  let runningCash = currentCash;
  let runningCashWithPayments = currentCash;
  let firstDeficit: ProjectionDay | null = null;
  let worstDeficit: ProjectionDay | null = null;

  const isObligationDueOnDate = (
    item: (typeof recurringExpenses)[number],
    date: Date,
    index: number,
  ) => {
    if (index <= 0) return false;
    if (item.frequency === "MINGGUAN") return index % 7 === 0;
    const lastDayOfMonth = new Date(
      date.getFullYear(),
      date.getMonth() + 1,
      0,
    ).getDate();
    return Math.min(item.dueDay, lastDayOfMonth) === date.getDate();
  };

  for (let index = 0; index <= 30; index += 1) {
    const date = new Date(now);
    date.setDate(now.getDate() + index);
    const dueItems = recurringExpenses.filter((item) =>
      isObligationDueOnDate(item, date, index),
    );
    let routineOut = 0;
    if (index > 0) {
      runningCash += dailyOperatingNet;
      runningCashWithPayments += dailyOperatingNet;
      routineOut = dueItems.reduce((sum, item) => sum + item.amount, 0);
      runningCash -= routineOut;
      runningCashWithPayments -= routineOut;
      const paymentDueToday = unpaid
        .filter((payment) => payment.dueDate === dateOnly(date))
        .reduce((sum, payment) => sum + payment.remainingAmount, 0);
      runningCashWithPayments += paymentDueToday;
    }

    const point = {
      index,
      dateLabel: `${date.getDate()} ${MONTHS_SHORT[date.getMonth()]}`,
      date: dateOnly(date),
      dayOfMonth: date.getDate(),
      saldo: Math.round(runningCash),
      saldoDenganTagihan: Math.round(runningCashWithPayments),
      routineOut,
      dueNames: dueItems.map((item) => item.name),
      isMinus: runningCash < 0,
    };
    if (point.saldo < 0) {
      firstDeficit ??= point;
      if (!worstDeficit || point.saldo < worstDeficit.saldo) worstDeficit = point;
    }
    days.push(point);
  }
  const cashProjection30Days = {
    days,
    firstDeficit,
    worstDeficit,
    dailyOperatingNet,
    suggestions: firstDeficit
      ? unpaid
          .slice()
          .sort((left, right) => left.dueDate.localeCompare(right.dueDate))
          .map((payment) => ({
            receivableId: payment.id,
            customerName: payment.customerName,
            remainingAmount: payment.remainingAmount,
          }))
      : [],
  };

  const adjustments = new Map(
    adjustmentsDb.map((adjustment) => [adjustment.month, adjustment]),
  );
  const rows = [];
  for (let offset = -2; offset <= 0; offset += 1) {
    const firstOfMonth = new Date(now.getFullYear(), now.getMonth() + offset, 1);
    const nextMonth = new Date(now.getFullYear(), now.getMonth() + offset + 1, 1);
    const key = monthKey(firstOfMonth);
    const monthTransactions = transactionsDb.filter(
      (transaction) => transaction.date >= firstOfMonth && transaction.date < nextMonth,
    );
    const monthlyIncome = monthTransactions.filter(
      (transaction) => transaction.type === "PEMASUKAN",
    );
    const monthlyExpenses = monthTransactions.filter(
      (transaction) => transaction.type === "PENGELUARAN",
    );
    const savedAdjustment = adjustments.get(key);
    const rowGross =
      savedAdjustment?.grossRevenue ??
      monthlyIncome.reduce(
        (sum, transaction) => sum + (transaction.receivedAmount ?? transaction.grossAmount),
        0,
      );
    const rowCommission =
      savedAdjustment?.appCommissionCut ??
      monthlyIncome.reduce((sum, transaction) => sum + transaction.commissionCut, 0);
    const rowExpenses =
      savedAdjustment?.operationalExpenses ??
      monthlyExpenses.reduce((sum, transaction) => sum + transaction.netAmount, 0);
    rows.push({
      id: key,
      month: key,
      monthLabel: `${MONTHS[firstOfMonth.getMonth()]} ${firstOfMonth.getFullYear()}`,
      shortLabel: MONTHS_SHORT[firstOfMonth.getMonth()],
      grossRevenue: rowGross,
      appCommissionCut: rowCommission,
      operationalExpenses: rowExpenses,
      netProfit: rowGross - rowCommission - rowExpenses,
      notes: offset === 0 ? "Catatan transaksi bulan berjalan" : "Rekap bulanan tersimpan",
    });
  }
  const totals = rows.reduce(
    (sum, row) => ({
      grossRevenue: sum.grossRevenue + row.grossRevenue,
      appCommissionCut: sum.appCommissionCut + row.appCommissionCut,
      operationalExpenses: sum.operationalExpenses + row.operationalExpenses,
      netProfit: sum.netProfit + row.netProfit,
    }),
    { grossRevenue: 0, appCommissionCut: 0, operationalExpenses: 0, netProfit: 0 },
  );
  const avgMonthlyNet = Math.round(totals.netProfit / rows.length);
  const ratio = business.safeInstallmentRatio;
  const threeMonthSummary = {
    rows,
    totals,
    avgMonthlyNet,
    safeInstallmentLimit: Math.round((avgMonthlyNet * ratio) / 100),
    ratio,
  };

  const todayDate = new Date(`${today}T00:00:00`);
  const trend7Days = [];
  for (let offset = 6; offset >= 0; offset -= 1) {
    const date = new Date(todayDate);
    date.setDate(date.getDate() - offset);
    const key = dateOnly(date);
    const dayTransactions = transactionsDb.filter(
      (transaction) => dateOnly(transaction.date) === key,
    );
    const masuk = dayTransactions
      .filter((transaction) => transaction.type === "PEMASUKAN")
      .reduce((sum, transaction) => sum + transaction.netAmount, 0);
    const keluar = dayTransactions
      .filter((transaction) => transaction.type === "PENGELUARAN")
      .reduce((sum, transaction) => sum + transaction.netAmount, 0);
    const balanceAtDate = business.initialCashBalance + transactionsDb
      .filter((transaction) => transaction.date <= new Date(`${key}T23:59:59.999`))
      .reduce(
        (sum, transaction) =>
          sum +
          (transaction.type === "PEMASUKAN"
            ? transaction.netAmount
            : -transaction.netAmount),
        0,
      );
    trend7Days.push({
      day: `${date.getDate()} ${MONTHS_SHORT[date.getMonth()]}`,
      masuk,
      keluar,
      kasAkhir: balanceAtDate,
    });
  }

  return {
    user: { id: business.owner.id, email: business.owner.email, name: business.owner.name },
    profile: {
      businessName: business.name,
      culinaryType: business.culinaryType,
      ownerName: business.owner.name,
      location: business.location,
      startDate: dateOnly(business.startDate),
      initialCashBalance: business.initialCashBalance,
      ingredientAlertThreshold: business.ingredientAlertThreshold,
      safeInstallmentRatio: business.safeInstallmentRatio,
      commissionPresets,
    },
    ingredients,
    elevatedIngredients,
    menus,
    transactions,
    receivables,
    recurringExpenses,
    approvals: proposalsDb.map((proposal) => ({
      id: proposal.id,
      type: proposal.type,
      status: proposal.status,
      title: proposal.title,
      triggerReason: proposal.triggerReason,
      beforeLabel: proposal.beforeLabel,
      afterLabel: proposal.afterLabel,
      createdAt: proposal.createdAt.toISOString(),
      resolvedAt: proposal.decidedAt?.toISOString() ?? null,
      ...((proposal.payload ?? {}) as Record<string, unknown>),
    })),
    monthlyHistory: rows,
    kpis,
    trend7Days,
    cashProjection30Days,
    threeMonthSummary,
    pendingApprovalsCount: proposalsDb.filter(
      (proposal) => proposal.status === "MENUNGGU",
    ).length,
  };
}
