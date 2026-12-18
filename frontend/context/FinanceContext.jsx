"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";
import {
  INITIAL_APPROVALS,
  INITIAL_INGREDIENTS,
  INITIAL_MENUS,
  INITIAL_MONTHLY_HISTORY,
  INITIAL_PROFILE,
  INITIAL_RECEIVABLES,
  INITIAL_RECURRING_EXPENSES,
  INITIAL_TRANSACTIONS,
  INITIAL_TREND_7_DAYS,
} from "@/data/mockData";
import { formatRupiah, hitungHppMenu, hitungPotonganKanal } from "@/utils/format";

const FinanceContext = createContext(null);

const clone = (obj) => JSON.parse(JSON.stringify(obj));

export function FinanceProvider({ children }) {
  const [profile, setProfile] = useState(() => clone(INITIAL_PROFILE));
  const [ingredients, setIngredients] = useState(() => clone(INITIAL_INGREDIENTS));
  const [menus, setMenus] = useState(() => clone(INITIAL_MENUS));
  const [transactions, setTransactions] = useState(() => clone(INITIAL_TRANSACTIONS));
  const [receivables, setReceivables] = useState(() => clone(INITIAL_RECEIVABLES));
  const [recurringExpenses, setRecurringExpenses] = useState(() =>
    clone(INITIAL_RECURRING_EXPENSES)
  );
  const [approvals, setApprovals] = useState(() => clone(INITIAL_APPROVALS));
  const [monthlyHistory, setMonthlyHistory] = useState(() =>
    clone(INITIAL_MONTHLY_HISTORY)
  );
  const [toasts, setToasts] = useState([]);
  const [copilotOpen, setCopilotOpen] = useState(false);
  const [copilotMessages, setCopilotMessages] = useState([
    {
      id: "msg-welcome-1",
      role: "assistant",
      timestamp: "09:40",
      text: "Bu, telur naik jadi **Rp34.000/kg** (+21,4%). Nasi Goreng Spesial terdampak. Mau hitung ulang HPP?",
      proposal: null,
    },
    {
      id: "msg-welcome-2",
      role: "user",
      timestamp: "09:41",
      text: "Beli telur 5 kg 170rb",
    },
    {
      id: "msg-welcome-3",
      role: "assistant",
      timestamp: "09:41",
      text: "Catatan belanja telur tersimpan. Berikut usulan penyesuaian harga **Nasi Goreng Spesial** agar margin tetap aman:",
      proposal: {
        kind: "INLINE_BASE_PRICE",
        menuId: "menu-nasgor",
        title: "Update Harga Nasi Goreng Spesial",
        beforeText: "Rp22.000",
        afterText: "Rp24.000 (+15% margin)",
        suggestedPrice: 24000,
        status: "MENUNGGU",
      },
    },
  ]);

  const showToast = useCallback((message, variant = "success") => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-2), { id, message, variant }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // KPI Dasbor & Saldo Kas Aktif
  const kpis = useMemo(() => {
    let grossIncome = 0;
    let totalCut = 0;
    let netIncome = 0;
    let totalExpenses = 0;

    transactions.forEach((trx) => {
      if (trx.type === "PEMASUKAN") {
        grossIncome += Number(trx.grossAmount) || 0;
        totalCut += Number(trx.commissionCut) || 0;
        netIncome += Number(trx.netAmount) || 0;
      } else {
        totalExpenses += Number(trx.netAmount || trx.grossAmount) || 0;
      }
    });

    const currentCash =
      (Number(profile.initialCashBalance) || 0) + netIncome - totalExpenses;
    const netProfit = grossIncome - totalCut - totalExpenses;

    return {
      currentCash: Math.round(currentCash),
      grossRevenue: Math.round(grossIncome),
      totalCommissionCut: Math.round(totalCut),
      totalExpenses: Math.round(totalExpenses),
      netProfit: Math.round(netProfit),
    };
  }, [transactions, profile.initialCashBalance]);

  // Grafik mini tren 7 hari yang reaktif terhadap saldo kas terbaru
  const trend7Days = useMemo(() => {
    const base = clone(INITIAL_TREND_7_DAYS);
    if (base.length > 0) {
      const last = base[base.length - 1];
      const todayIn = transactions
        .filter((t) => t.date === "2026-12-13" && t.type === "PEMASUKAN")
        .reduce((acc, t) => acc + (Number(t.netAmount) || 0), 0);
      const todayOut = transactions
        .filter((t) => t.date === "2026-12-13" && t.type === "PENGELUARAN")
        .reduce((acc, t) => acc + (Number(t.netAmount) || 0), 0);
      last.masuk = todayIn;
      last.keluar = todayOut;
      last.kasAkhir = kpis.currentCash;
    }
    return base;
  }, [transactions, kpis.currentCash]);

  // Bahan baku yang naik melewati ambang profil usaha
  const elevatedIngredients = useMemo(() => {
    const threshold = Number(profile.ingredientAlertThreshold) || 5;
    return ingredients
      .map((ing) => {
        const prev = Number(ing.previousPricePerUnit) || Number(ing.pricePerUnit) || 1;
        const curr = Number(ing.pricePerUnit) || 0;
        const pct = prev > 0 ? ((curr - prev) / prev) * 100 : 0;
        return { ...ing, increasePct: Number(pct.toFixed(1)) };
      })
      .filter((ing) => ing.increasePct >= threshold)
      .sort((a, b) => b.increasePct - a.increasePct);
  }, [ingredients, profile.ingredientAlertThreshold]);

  const pendingApprovalsCount = useMemo(
    () => approvals.filter((a) => a.status === "MENUNGGU").length,
    [approvals]
  );

  // Proyeksi Saldo Kas 30 Hari ke Depan (Mulai 13 Des 2026)
  const cashProjection30Days = useMemo(() => {
    const startDate = new Date(2026, 11, 13); // 13 Des 2026
    const dailyOperatingNet = 150000; // Rata-rata arus kas bersih harian
    const monthsShort = [
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "Mei",
      "Jun",
      "Jul",
      "Agu",
      "Sep",
      "Okt",
      "Nov",
      "Des",
    ];

    let runningCash = kpis.currentCash;
    const days = [];
    let firstDeficit = null;
    let worstDeficit = null;

    for (let i = 0; i <= 30; i += 1) {
      const d = new Date(startDate);
      d.setDate(startDate.getDate() + i);
      const dayOfMonth = d.getDate();
      const dateLabel = `${dayOfMonth} ${monthsShort[d.getMonth()]}`;

      let dueItems = [];
      let routineOut = 0;

      if (i > 0) {
        runningCash += dailyOperatingNet;
        dueItems = recurringExpenses.filter(
          (item) => Number(item.dueDay) === dayOfMonth
        );
        routineOut = dueItems.reduce(
          (sum, item) => sum + (Number(item.amount) || 0),
          0
        );
        runningCash -= routineOut;
      }

      // Kurva pembanding apabila seluruh tagihan tertahan sudah tertagih tepat waktu
      const unpaidBoost = receivables
        .filter((r) => r.status !== "LUNAS")
        .reduce((sum, r) => sum + r.remainingAmount, 0);

      const point = {
        index: i,
        dateLabel,
        dayOfMonth,
        saldo: Math.round(runningCash),
        saldoDenganTagihan: Math.round(runningCash + (i >= 4 ? unpaidBoost : 0)),
        routineOut: Math.round(routineOut),
        dueNames: dueItems.map((x) => x.name),
        isMinus: runningCash < 0,
      };

      if (point.saldo < 0) {
        if (!firstDeficit) firstDeficit = point;
        if (!worstDeficit || point.saldo < worstDeficit.saldo) {
          worstDeficit = point;
        }
      }

      days.push(point);
    }

    return {
      days,
      firstDeficit,
      worstDeficit,
      dailyOperatingNet,
    };
  }, [kpis.currentCash, recurringExpenses, receivables]);

  // Ringkasan Laba Rugi 3 Bulan Terakhir + Estimasi Cicilan Aman
  const threeMonthSummary = useMemo(() => {
    const rows = monthlyHistory.map((m) => {
      if (m.id === "m-des-base") {
        const grossRevenue = (Number(m.baseGrossRevenue) || 0) + kpis.grossRevenue;
        const appCommissionCut =
          (Number(m.baseAppCommissionCut) || 0) + kpis.totalCommissionCut;
        const operationalExpenses =
          (Number(m.baseOperationalExpenses) || 0) + kpis.totalExpenses;
        const netProfit =
          m.overrideNetProfit !== undefined
            ? m.overrideNetProfit
            : grossRevenue - appCommissionCut - operationalExpenses;

        return {
          id: m.id,
          monthLabel: m.monthLabel,
          shortLabel: m.shortLabel,
          grossRevenue:
            m.overrideGrossRevenue !== undefined ? m.overrideGrossRevenue : grossRevenue,
          appCommissionCut:
            m.overrideAppCommissionCut !== undefined
              ? m.overrideAppCommissionCut
              : appCommissionCut,
          operationalExpenses:
            m.overrideOperationalExpenses !== undefined
              ? m.overrideOperationalExpenses
              : operationalExpenses,
          netProfit,
          notes: m.notes,
        };
      }
      const gross = m.grossRevenue;
      const cut = m.appCommissionCut;
      const exp = m.operationalExpenses;
      return {
        ...m,
        netProfit: gross - cut - exp,
      };
    });

    const totals = rows.reduce(
      (acc, r) => ({
        grossRevenue: acc.grossRevenue + r.grossRevenue,
        appCommissionCut: acc.appCommissionCut + r.appCommissionCut,
        operationalExpenses: acc.operationalExpenses + r.operationalExpenses,
        netProfit: acc.netProfit + r.netProfit,
      }),
      { grossRevenue: 0, appCommissionCut: 0, operationalExpenses: 0, netProfit: 0 }
    );

    const avgMonthlyNet = Math.round(totals.netProfit / Math.max(rows.length, 1));
    const ratio = Number(profile.safeInstallmentRatio) || 30;
    const safeInstallmentLimit = Math.round((avgMonthlyNet * ratio) / 100);

    return {
      rows,
      totals,
      avgMonthlyNet,
      safeInstallmentLimit,
      ratio,
    };
  }, [monthlyHistory, kpis, profile.safeInstallmentRatio]);

  // === MUTATIONS ===
  const updateProfile = useCallback(
    (patch) => {
      setProfile((prev) => ({ ...prev, ...patch }));
      showToast("Profil usaha berhasil diperbarui!");
    },
    [showToast]
  );

  const updateCommissionPreset = useCallback(
    (channel, patch) => {
      setProfile((prev) => ({
        ...prev,
        commissionPresets: {
          ...prev.commissionPresets,
          [channel]: {
            ...prev.commissionPresets[channel],
            ...patch,
          },
        },
      }));
      showToast(`Preset komisi ${channel} disimpan.`);
    },
    [showToast]
  );

  // Transaksi CRUD
  const addTransaction = useCallback(
    (trxInput) => {
      const newTrx = {
        id: `trx-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        date: trxInput.date || "2026-12-13",
        type: trxInput.type || "PEMASUKAN",
        channel: trxInput.channel || "LANGSUNG",
        title: trxInput.title || "Catatan Transaksi",
        grossAmount: Math.round(Number(trxInput.grossAmount) || 0),
        commissionCut: Math.round(Number(trxInput.commissionCut) || 0),
        netAmount: Math.round(Number(trxInput.netAmount) || 0),
        notes: trxInput.notes || "",
      };
      setTransactions((prev) => [newTrx, ...prev]);

      if (trxInput.newReceivable) {
        setReceivables((prev) => [
          {
            id: `tag-${Date.now()}`,
            customerName: trxInput.newReceivable.customerName,
            customerType: trxInput.newReceivable.customerType || "LANGGANAN",
            phone: trxInput.newReceivable.phone || "0812-0000-0000",
            orderDescription: trxInput.newReceivable.orderDescription || newTrx.title,
            orderDate: newTrx.date,
            dueDate: "2026-12-20",
            agingBucket: "0-7",
            daysInfo: "Jatuh tempo 7 hari lagi",
            totalAmount: trxInput.newReceivable.totalAmount,
            paidAmount: trxInput.newReceivable.paidAmount,
            remainingAmount: trxInput.newReceivable.remainingAmount,
            status: "BELUM_LUNAS",
            waStatus: "BELUM_DIKIRIM",
            lastWaOpenedAt: null,
          },
          ...prev,
        ]);
      }

      showToast(`Transaksi "${newTrx.title}" berhasil disimpan!`);
      return newTrx;
    },
    [showToast]
  );

  const updateTransaction = useCallback(
    (id, patch) => {
      setTransactions((prev) =>
        prev.map((t) => {
          if (t.id !== id) return t;
          const next = { ...t, ...patch };
          const gross = Math.round(Number(next.grossAmount) || 0);
          const cut =
            next.type === "PENGELUARAN"
              ? 0
              : Math.round(Number(next.commissionCut) || 0);
          const net = next.type === "PENGELUARAN" ? gross : Math.max(0, gross - cut);
          return { ...next, grossAmount: gross, commissionCut: cut, netAmount: net };
        })
      );
      showToast("Catatan transaksi berhasil diubah.");
    },
    [showToast]
  );

  const deleteTransaction = useCallback(
    (id) => {
      setTransactions((prev) => prev.filter((t) => t.id !== id));
      showToast("Transaksi dihapus dari riwayat.", "info");
    },
    [showToast]
  );

  // Menu & Bahan Baku
  const saveMenu = useCallback(
    (menuData) => {
      setMenus((prev) => {
        const exists = prev.some((m) => m.id === menuData.id);
        if (exists) {
          return prev.map((m) => (m.id === menuData.id ? { ...m, ...menuData } : m));
        }
        return [
          ...prev,
          {
            ...menuData,
            id: `menu-${Date.now()}`,
            appPrices: menuData.appPrices || {
              GOFOOD: Math.round(menuData.basePrice * 1.25),
              GRABFOOD: Math.round(menuData.basePrice * 1.25),
              SHOPEEFOOD: Math.round(menuData.basePrice * 1.25),
            },
          },
        ];
      });
      showToast(`Resep & harga "${menuData.name}" tersimpan.`);
    },
    [showToast]
  );

  const deleteMenu = useCallback(
    (menuId) => {
      setMenus((prev) => prev.filter((m) => m.id !== menuId));
      showToast("Menu dihapus.", "info");
    },
    [showToast]
  );

  const updateIngredientPrice = useCallback(
    (ingredientId, newPricePerUnit, note = "Pembaruan harga pasar") => {
      const cleanPrice = Number(newPricePerUnit);
      if (!cleanPrice || cleanPrice <= 0) return;

      setIngredients((prev) =>
        prev.map((ing) => {
          if (ing.id !== ingredientId) return ing;
          const packMultiplier = ing.unit === "pcs" ? 1 : 1000;
          return {
            ...ing,
            previousPricePerUnit: ing.pricePerUnit,
            pricePerUnit: cleanPrice,
            lastUpdated: "2026-12-13",
            priceHistory: [
              ...ing.priceHistory,
              {
                date: "2026-12-13",
                packPrice: Math.round(cleanPrice * packMultiplier),
                perUnit: cleanPrice,
                note,
              },
            ],
          };
        })
      );
      showToast("Harga bahan baku diperbarui!");
    },
    [showToast]
  );

  const addIngredient = useCallback(
    (ingData) => {
      const perUnit = Number(ingData.pricePerUnit) || 10;
      const packMultiplier = ingData.unit === "pcs" ? 1 : 1000;
      const newIng = {
        id: `ing-${Date.now()}`,
        name: ingData.name,
        unit: ingData.unit || "gram",
        purchasePackLabel:
          ingData.unit === "pcs"
            ? "1 pcs"
            : ingData.unit === "ml"
            ? "1 liter (1.000 ml)"
            : "1 kg (1.000 gram)",
        previousPricePerUnit: perUnit,
        pricePerUnit: perUnit,
        supplier: ingData.supplier || "Pasar Lokal",
        lastUpdated: "2026-12-13",
        priceHistory: [
          {
            date: "2026-12-13",
            packPrice: Math.round(perUnit * packMultiplier),
            perUnit,
            note: "Bahan baru ditambahkan",
          },
        ],
      };
      setIngredients((prev) => [...prev, newIng]);
      showToast(`Bahan "${newIng.name}" ditambahkan.`);
    },
    [showToast]
  );

  // Buat usulan HITL dampak kenaikan harga bahan secara dinamis
  const triggerIngredientImpactApproval = useCallback(
    (ingredientId) => {
      const ing = ingredients.find((i) => i.id === ingredientId);
      if (!ing) return null;

      const impactedMenus = menus.filter((m) =>
        m.recipe.some((r) => r.ingredientId === ingredientId)
      );

      if (impactedMenus.length === 0) {
        showToast(`Belum ada menu yang memakai ${ing.name}.`, "info");
        return null;
      }

      const prevPrice = Number(ing.previousPricePerUnit) || ing.pricePerUnit;
      const pct =
        prevPrice > 0
          ? (((ing.pricePerUnit - prevPrice) / prevPrice) * 100).toFixed(1)
          : "0";

      const selectedOptions = {};
      const affectedMenus = impactedMenus.map((m) => {
        selectedOptions[m.id] = "OPSI_1";
        const newHpp = hitungHppMenu(m.recipe, ingredients);
        const recipeItem = m.recipe.find((r) => r.ingredientId === ingredientId);
        const delta = Math.round(
          (ing.pricePerUnit - prevPrice) * (recipeItem?.qtyBase || 0)
        );
        const oldHpp = Math.max(500, newHpp - Math.max(delta, 300));
        const bump = Math.max(1500, Math.ceil((Math.max(delta, 500) * 1.6) / 500) * 500);
        const suggestedPrice = m.basePrice + bump;
        const reducedQty = Math.max(
          1,
          Math.round((recipeItem?.qtyBase || 10) * 0.82)
        );
        const savedByPortion = Math.round(
          ((recipeItem?.qtyBase || 10) - reducedQty) * ing.pricePerUnit
        );

        return {
          menuId: m.id,
          menuName: m.name,
          currentPrice: m.basePrice,
          oldHpp,
          newHpp,
          options: [
            {
              id: "OPSI_1",
              badge: "Opsi 1 • Naikkan Harga Jual",
              title: `Naikkan harga jual ${formatRupiah(m.basePrice)} → ${formatRupiah(
                suggestedPrice
              )}`,
              newPrice: suggestedPrice,
              newMarginRp: suggestedPrice - newHpp,
              newMarginPct: Math.round(((suggestedPrice - newHpp) / suggestedPrice) * 100),
              summary: `Menutup kenaikan modal bahan & menjaga untung bersih ${formatRupiah(
                suggestedPrice - newHpp
              )}/porsi.`,
              actionPatch: { type: "UPDATE_BASE_PRICE", basePrice: suggestedPrice },
            },
            {
              id: "OPSI_2",
              badge: "Opsi 2 • Kurangi Takaran Porsi",
              title: `Kurangi takaran ${ing.name} (${recipeItem?.qtyBase}${ing.unit} → ${reducedQty}${ing.unit})`,
              newPrice: m.basePrice,
              newMarginRp: m.basePrice - (newHpp - savedByPortion),
              newMarginPct: Math.round(
                ((m.basePrice - (newHpp - savedByPortion)) / m.basePrice) * 100
              ),
              summary: `Harga jual tetap ${formatRupiah(
                m.basePrice
              )}, hemat modal bahan ${formatRupiah(savedByPortion)}/porsi.`,
              actionPatch: {
                type: "UPDATE_RECIPE_QTY",
                ingredientId,
                qtyBase: reducedQty,
              },
            },
            {
              id: "OPSI_3",
              badge: "Opsi 3 • Supplier Pengganti",
              title: `Cari grosir/agen alternatif untuk ${ing.name} (beli kolektif mingguan)`,
              newPrice: m.basePrice,
              newMarginRp: m.basePrice - oldHpp,
              newMarginPct: Math.round(((m.basePrice - oldHpp) / m.basePrice) * 100),
              summary:
                "Pertahankan harga jual & porsi sambil berpindah ke agen tangan pertama.",
              actionPatch: { type: "NOTE_ONLY" },
            },
          ],
        };
      });

      const newProposal = {
        id: `hitl-ing-${Date.now()}`,
        type: "KENAIKAN_BAHAN",
        status: "MENUNGGU",
        createdAt: "Baru saja",
        title: `Dampak Harga ${ing.name} (${Number(pct) >= 0 ? `+${pct}%` : `${pct}%`})`,
        triggerReason: `Simulasi dampak harga ${ing.name} (${formatRupiah(
          ing.pricePerUnit
        )}/${ing.unit}) terhadap ${affectedMenus.length} menu aktif.`,
        beforeLabel: `Harga lama ${formatRupiah(prevPrice)}/${ing.unit}`,
        afterLabel: `Harga saat ini ${formatRupiah(ing.pricePerUnit)}/${ing.unit}`,
        selectedOptions,
        affectedMenus,
      };

      setApprovals((prev) => [newProposal, ...prev]);
      showToast(`Usulan solusi "${ing.name}" dikirim ke Persetujuan AI!`);
      return newProposal.id;
    },
    [ingredients, menus, showToast]
  );

  // Buat usulan HITL harga khusus aplikasi
  const createAppPriceProposal = useCallback(
    (menuId, channel, suggestedPrice) => {
      const menu = menus.find((m) => m.id === menuId);
      if (!menu) return;
      const hpp = hitungHppMenu(menu.recipe, ingredients);
      const currentAppPrice = menu.appPrices?.[channel] || menu.basePrice;
      const oldCut = hitungPotonganKanal(currentAppPrice, channel, profile.commissionPresets);
      const newCut = hitungPotonganKanal(suggestedPrice, channel, profile.commissionPresets);
      const oldNetProfit = currentAppPrice - oldCut - hpp;
      const newNetProfit = suggestedPrice - newCut - hpp;

      const proposal = {
        id: `hitl-app-${Date.now()}`,
        type: "HARGA_APLIKASI",
        status: "MENUNGGU",
        createdAt: "Baru saja",
        title: `Sesuaikan Harga ${menu.name} di ${profile.commissionPresets[channel]?.label || channel}`,
        triggerReason: `Menjaga untung bersih per porsi agar tidak tergerus komisi ${
          profile.commissionPresets[channel]?.label || channel
        }.`,
        menuId,
        channel,
        beforeValue: currentAppPrice,
        afterValue: suggestedPrice,
        beforeLabel: `Harga ${formatRupiah(currentAppPrice)} • Untung Bersih ${formatRupiah(
          oldNetProfit
        )}`,
        afterLabel: `Harga ${formatRupiah(suggestedPrice)} • Untung Bersih ${formatRupiah(
          newNetProfit
        )}`,
      };

      setApprovals((prev) => [proposal, ...prev]);
      showToast("Usulan harga aplikasi masuk ke antrean Persetujuan AI!");
    },
    [menus, ingredients, profile.commissionPresets, showToast]
  );

  // Pilih salah satu dari 3 opsi solusi pada kartu HITL Kenaikan Bahan
  const selectProposalMenuOption = useCallback((approvalId, menuId, optionId) => {
    setApprovals((prev) =>
      prev.map((a) => {
        if (a.id !== approvalId) return a;
        return {
          ...a,
          selectedOptions: {
            ...(a.selectedOptions || {}),
            [menuId]: optionId,
          },
        };
      })
    );
  }, []);

  // Setujui usulan HITL (dan terapkan perubahan ke Menu / Resep secara real-time!)
  const approveProposal = useCallback(
    (approvalId, customAfterValue = null) => {
      const target = approvals.find((a) => a.id === approvalId);
      if (!target) return;

      if (target.type === "HARGA_APLIKASI" && target.menuId && target.channel) {
        const finalPrice =
          customAfterValue !== null
            ? Math.round(Number(customAfterValue) || target.afterValue)
            : target.afterValue;

        setMenus((prev) =>
          prev.map((m) =>
            m.id === target.menuId
              ? {
                  ...m,
                  appPrices: {
                    ...m.appPrices,
                    [target.channel]: finalPrice,
                  },
                }
              : m
          )
        );
      } else if (target.type === "KENAIKAN_BAHAN" && target.affectedMenus) {
        setMenus((prev) =>
          prev.map((m) => {
            const affected = target.affectedMenus.find((am) => am.menuId === m.id);
            if (!affected) return m;
            const chosenId = target.selectedOptions?.[m.id] || "OPSI_1";
            const chosenOpt =
              affected.options.find((o) => o.id === chosenId) || affected.options[0];
            const patch = chosenOpt?.actionPatch;

            if (patch?.type === "UPDATE_BASE_PRICE") {
              const customPrice =
                customAfterValue && customAfterValue[m.id]
                  ? Number(customAfterValue[m.id])
                  : patch.basePrice;
              return { ...m, basePrice: customPrice };
            }
            if (patch?.type === "UPDATE_RECIPE_QTY") {
              return {
                ...m,
                recipe: m.recipe.map((r) =>
                  r.ingredientId === patch.ingredientId
                    ? { ...r, qtyBase: patch.qtyBase }
                    : r
                ),
              };
            }
            return m;
          })
        );
      }

      setApprovals((prev) =>
        prev.map((a) =>
          a.id === approvalId
            ? {
                ...a,
                status: "DISETUJUI",
                resolvedAt: "Baru saja",
                afterValue:
                  typeof customAfterValue === "number" ? customAfterValue : a.afterValue,
                afterLabel:
                  typeof customAfterValue === "number"
                    ? `Disetujui dengan nilai ${formatRupiah(customAfterValue)}`
                    : a.afterLabel,
              }
            : a
        )
      );
      showToast(`Usulan "${target.title}" disetujui & diterapkan!`);
    },
    [approvals, showToast]
  );

  const rejectProposal = useCallback(
    (approvalId) => {
      setApprovals((prev) =>
        prev.map((a) =>
          a.id === approvalId
            ? { ...a, status: "DITOLAK", resolvedAt: "Baru saja" }
            : a
        )
      );
      showToast("Usulan AI ditolak. Data usaha tidak diubah.", "info");
    },
    [showToast]
  );

  // Tagihan & Pelunasan
  const recordWaReminderOpened = useCallback(
    (receivableId) => {
      setReceivables((prev) =>
        prev.map((r) =>
          r.id === receivableId
            ? {
                ...r,
                waStatus: "DIBUKA_WA",
                lastWaOpenedAt: "13 Des 2026, Baru saja",
              }
            : r
        )
      );
      showToast("Simulasi WhatsApp dibuka & status DIBUKA_WA tercatat!");
    },
    [showToast]
  );

  const markReceivablePaid = useCallback(
    (receivableId) => {
      const target = receivables.find((r) => r.id === receivableId);
      if (!target || target.status === "LUNAS") return;

      setReceivables((prev) =>
        prev.map((r) =>
          r.id === receivableId
            ? {
                ...r,
                paidAmount: r.totalAmount,
                remainingAmount: 0,
                status: "LUNAS",
              }
            : r
        )
      );

      // Tambahkan pelunasan penuh sisa DP ke saldo kas & transaksi
      const newTrx = {
        id: `trx-lunas-${Date.now()}`,
        date: "2026-12-13",
        type: "PEMASUKAN",
        channel: "LANGSUNG",
        title: `Pelunasan Tagihan ${target.customerName}`,
        grossAmount: target.remainingAmount,
        commissionCut: 0,
        netAmount: target.remainingAmount,
        notes: target.orderDescription,
      };
      setTransactions((prev) => [newTrx, ...prev]);
      showToast(
        `Tagihan ${target.customerName} (${formatRupiah(
          target.remainingAmount
        )}) ditandai LUNAS!`
      );
    },
    [receivables, showToast]
  );

  // Pengeluaran Rutin CRUD
  const saveRecurringExpense = useCallback(
    (expense) => {
      setRecurringExpenses((prev) => {
        const exists = prev.some((e) => e.id === expense.id);
        if (exists) {
          return prev.map((e) => (e.id === expense.id ? { ...e, ...expense } : e));
        }
        return [
          ...prev,
          {
            ...expense,
            id: `rec-${Date.now()}`,
            amount: Math.round(Number(expense.amount) || 0),
            dueDay: Math.min(31, Math.max(1, Number(expense.dueDay) || 1)),
          },
        ];
      });
      showToast(`Pengeluaran rutin "${expense.name}" disimpan.`);
    },
    [showToast]
  );

  const deleteRecurringExpense = useCallback(
    (id) => {
      setRecurringExpenses((prev) => prev.filter((e) => e.id !== id));
      showToast("Pengeluaran rutin dihapus.", "info");
    },
    [showToast]
  );

  // Koreksi Pratinjau Rekap 3 Bulan
  const updateMonthlyReportRow = useCallback(
    (rowId, patch) => {
      setMonthlyHistory((prev) =>
        prev.map((m) => {
          if (m.id !== rowId) return m;
          if (rowId === "m-des-base") {
            return {
              ...m,
              overrideGrossRevenue:
                patch.grossRevenue !== undefined
                  ? Number(patch.grossRevenue)
                  : m.overrideGrossRevenue,
              overrideAppCommissionCut:
                patch.appCommissionCut !== undefined
                  ? Number(patch.appCommissionCut)
                  : m.overrideAppCommissionCut,
              overrideOperationalExpenses:
                patch.operationalExpenses !== undefined
                  ? Number(patch.operationalExpenses)
                  : m.overrideOperationalExpenses,
            };
          }
          return {
            ...m,
            grossRevenue:
              patch.grossRevenue !== undefined
                ? Number(patch.grossRevenue)
                : m.grossRevenue,
            appCommissionCut:
              patch.appCommissionCut !== undefined
                ? Number(patch.appCommissionCut)
                : m.appCommissionCut,
            operationalExpenses:
              patch.operationalExpenses !== undefined
                ? Number(patch.operationalExpenses)
                : m.operationalExpenses,
          };
        })
      );
      showToast("Angka pratinjau laporan berhasil dikoreksi.");
    },
    [showToast]
  );

  // Parser simulasi AI untuk halaman Catat Cepat (/catat)
  const parseQuickNoteToDrafts = useCallback(
    (rawText) => {
      const text = (rawText || "").trim();
      if (!text) return [];
      const lower = text.toLowerCase();
      const drafts = [];

      const nasgorMenu = menus.find((m) => m.id === "menu-nasgor") || {
        basePrice: 22000,
        appPrices: { GOFOOD: 22000, GRABFOOD: 24000, SHOPEEFOOD: 24000 },
      };

      // Pola contoh multi-item (GoFood + GrabFood + DP Bu Sari)
      if (lower.includes("gofood") && lower.includes("grabfood")) {
        const gfQtyMatch = lower.match(/gofood[^0-9]*(\d+)/i) || [null, "15"];
        const grQtyMatch = lower.match(/grabfood[^0-9]*(\d+)/i) || [null, "10"];
        const gfQty = Number(gfQtyMatch[1]) || 15;
        const grQty = Number(grQtyMatch[1]) || 10;

        const gfGross = gfQty * (nasgorMenu.appPrices?.GOFOOD || 22000);
        const gfCut = hitungPotonganKanal(gfGross, "GOFOOD", profile.commissionPresets, 1);
        drafts.push({
          draftId: `d-gf-${Date.now()}`,
          type: "PEMASUKAN",
          channel: "GOFOOD",
          title: `Penjualan ${gfQty} Porsi Nasi Goreng via GoFood`,
          grossAmount: gfGross,
          commissionCut: gfCut,
          netAmount: gfGross - gfCut,
          notes: `Otomatis potong komisi GoFood (${profile.commissionPresets.GOFOOD.percent}% + Rp1.000)`,
        });

        const grGross = grQty * (nasgorMenu.appPrices?.GRABFOOD || 24000);
        const grCut = hitungPotonganKanal(grGross, "GRABFOOD", profile.commissionPresets, 1);
        drafts.push({
          draftId: `d-gr-${Date.now() + 1}`,
          type: "PEMASUKAN",
          channel: "GRABFOOD",
          title: `Penjualan ${grQty} Porsi via GrabFood`,
          grossAmount: grGross,
          commissionCut: grCut,
          netAmount: grGross - grCut,
          notes: `Otomatis potong komisi GrabFood (${profile.commissionPresets.GRABFOOD.percent}%)`,
        });

        if (lower.includes("dp") || lower.includes("bu sari") || lower.includes("nasi kotak")) {
          drafts.push({
            draftId: `d-dp-${Date.now() + 2}`,
            type: "PEMASUKAN",
            channel: "LANGSUNG",
            title: "Uang Muka (DP) Pesanan Nasi Kotak Bu Sari",
            grossAmount: 500000,
            commissionCut: 0,
            netAmount: 500000,
            notes: "Total pesanan Rp1.000.000 • Sisa Belum Lunas Rp500.000 dicatat ke Tagihan",
            newReceivable: {
              customerName: "Bu Sari (Pesanan Baru)",
              customerType: "LANGGANAN",
              orderDescription: "Pesanan Nasi Kotak (Total Rp1.000.000, DP Rp500.000)",
              totalAmount: 1000000,
              paidAmount: 500000,
              remainingAmount: 500000,
            },
          });
        }
        return drafts;
      }

      // Deteksi jumlah uang umum (mis. 170rb, 250.000, 1,5 juta)
      let detectedAmount = 150000;
      const jutaMatch = lower.match(/(\d+(?:[.,]\d+)?)\s*(?:jt|juta)/);
      const rbMatch = lower.match(/(\d+(?:[.,]\d+)?)\s*(?:rb|ribu|k)\b/);
      const rawNumMatch = lower.match(/(\d{2,3}(?:\.\d{3})+|\d{5,8})/);

      if (jutaMatch) {
        detectedAmount = Math.round(
          parseFloat(jutaMatch[1].replace(",", ".")) * 1000000
        );
      } else if (rbMatch) {
        detectedAmount = Math.round(
          parseFloat(rbMatch[1].replace(",", ".")) * 1000
        );
      } else if (rawNumMatch) {
        detectedAmount = Number(rawNumMatch[1].replace(/\./g, ""));
      }

      const isExpense =
        lower.includes("beli") ||
        lower.includes("belanja") ||
        lower.includes("bayar") ||
        lower.includes("gas") ||
        lower.includes("telur") ||
        lower.includes("ayam") ||
        lower.includes("beras") ||
        lower.includes("listrik");

      let channel = "LANGSUNG";
      if (!isExpense) {
        if (lower.includes("gofood")) channel = "GOFOOD";
        else if (lower.includes("grab")) channel = "GRABFOOD";
        else if (lower.includes("shopee")) channel = "SHOPEEFOOD";
      }

      const cut = isExpense
        ? 0
        : hitungPotonganKanal(detectedAmount, channel, profile.commissionPresets, 1);

      drafts.push({
        draftId: `d-single-${Date.now()}`,
        type: isExpense ? "PENGELUARAN" : "PEMASUKAN",
        channel,
        title: text.length > 56 ? `${text.slice(0, 56)}...` : text,
        grossAmount: detectedAmount,
        commissionCut: cut,
        netAmount: isExpense ? detectedAmount : Math.max(0, detectedAmount - cut),
        notes: isExpense
          ? "Pengeluaran modal bahan / operasional dapur"
          : channel === "LANGSUNG"
          ? "Penjualan langsung tanpa potongan komisi"
          : `Potongan otomatis ${channel}`,
      });

      return drafts;
    },
    [menus, profile.commissionPresets]
  );

  // Simulasi Floating AI Copilot Context-Aware Responder
  const generateCopilotReply = useCallback(
    (userPrompt, pathname) => {
      const q = (userPrompt || "").toLowerCase();
      const unpaidTotal = receivables
        .filter((r) => r.status !== "LUNAS")
        .reduce((acc, r) => acc + r.remainingAmount, 0);
      const deficit = cashProjection30Days.firstDeficit;

      if (q.includes("gofood") || q.includes("boncos") || q.includes("potongan") || q.includes("menu")) {
        const nasgor = menus.find((m) => m.id === "menu-nasgor") || menus[0];
        const currentGf = nasgor?.appPrices?.GOFOOD || 22000;
        const suggestedGf = Math.max(27500, currentGf + 3500);

        return {
          id: `msg-ai-${Date.now()}`,
          role: "assistant",
          timestamp: "Baru saja",
          text: `Di GoFood, menu yang untungnya paling tergerus saat ini adalah **${nasgor.name}** (harga GoFood ${formatRupiah(
            currentGf
          )} terkena potongan 20% + Rp1.000) dan **Es Teh Manis**. Saya siapkan usulan penyesuaian harga agar untung bersih per porsi setara makan di tempat:`,
          proposal: {
            kind: "INLINE_APP_PRICE",
            menuId: nasgor.id,
            channel: "GOFOOD",
            title: `Naikkan ${nasgor.name} di GoFood`,
            beforeText: `${formatRupiah(currentGf)} (Untung tipis Rp8.310)`,
            afterText: `${formatRupiah(suggestedGf)} (Untung sehat Rp12.710)`,
            suggestedPrice: suggestedGf,
            status: "MENUNGGU",
          },
        };
      }

      if (q.includes("30 hari") || q.includes("kas") || q.includes("sewa") || q.includes("minus") || q.includes("aman")) {
        if (deficit) {
          return {
            id: `msg-ai-${Date.now()}`,
            role: "assistant",
            timestamp: "Baru saja",
            text: `Waspada Bu! Pada **${deficit.dateLabel}** saldo kas diperkirakan minus **${formatRupiah(
              deficit.saldo
            )}** karena jatuh tempo **${
              deficit.dueNames.join(", ") || "Sewa Tempat Warung"
            }**. Kabar baiknya, ada tagihan belum lunas sebesar **${formatRupiah(
              unpaidTotal
            )}** (Bu Sari Rp500.000 & Kantor Pak Budi Rp400.000) yang cukup menutup kekurangan kas tersebut!`,
            proposal: {
              kind: "INLINE_COLLECT_RECEIVABLE",
              receivableId: "tag-busari",
              title: "Catat Pelunasan / Tagih Sisa DP Bu Sari",
              beforeText: `Kas 25 Des: ${formatRupiah(deficit.saldo)}`,
              afterText: `Setelah Bu Sari lunas (+Rp500.000): ${formatRupiah(
                deficit.saldo + 500000
              )}`,
              amount: 500000,
              status: "MENUNGGU",
            },
          };
        }
        return {
          id: `msg-ai-${Date.now()}`,
          role: "assistant",
          timestamp: "Baru saja",
          text: `Alhamdulillah, proyeksi kas 30 hari ke depan **100% AMAN**! Saldo saat ini ${formatRupiah(
            kpis.currentCash
          )} sudah sanggup menutup seluruh pengeluaran rutin termasuk Sewa Tempat tanggal 25 tanpa minus.`,
          proposal: null,
        };
      }

      if (q.includes("bu sari") || q.includes("wa") || q.includes("tagih") || q.includes("pengingat")) {
        const buSari = receivables.find((r) => r.id === "tag-busari") || receivables[0];
        return {
          id: `msg-ai-${Date.now()}`,
          role: "assistant",
          timestamp: "Baru saja",
          text: `Karena **${buSari?.customerName || "Bu Sari"}** berstatus pelanggan **LANGGANAN**, saya susunkan pesan WA yang hangat dan sopan untuk sisa DP **${formatRupiah(
            buSari?.remainingAmount || 500000
          )}**:\n\n_"Assalamualaikum Bu Sari, semoga sehat selalu 🙏 Terima kasih sudah langganan Nasi Kotak di Warung Nusantara Berkah. Izin mengingatkan dengan santai untuk sisa pelunasan Rp500.000 sebelum jatuh tempo ya Bu. Terima kasih banyak!"_`,
          proposal:
            buSari && buSari.status !== "LUNAS"
              ? {
                  kind: "INLINE_WA_STATUS",
                  receivableId: buSari.id,
                  title: `Tandai Pengingat WA ${buSari.customerName} Terkirim`,
                  beforeText: `Status WA: ${buSari.waStatus}`,
                  afterText: "Status WA: DIBUKA_WA",
                  status: "MENUNGGU",
                }
              : null,
        };
      }

      if (q.includes("telur") || q.includes("bahan") || q.includes("hpp") || q.includes("modal")) {
        return {
          id: `msg-ai-${Date.now()}`,
          role: "assistant",
          timestamp: "Baru saja",
          text: `Harga **Telur Ayam Negeri** naik **+21,4%** dari Rp28.000/kg ke Rp34.000/kg. Agar untung **Nasi Goreng Spesial** tidak tergerus, Anda bisa menyetujui penyesuaian harga jual dasar dari Rp22.000 ke Rp24.000 langsung dari kartu di bawah ini:`,
          proposal: {
            kind: "INLINE_BASE_PRICE",
            menuId: "menu-nasgor",
            title: "Naikkan Harga Dasar Nasi Goreng Spesial",
            beforeText: "Harga Rp22.000 (Untung Rp13.710)",
            afterText: "Harga Rp24.000 (Untung Rp15.710)",
            suggestedPrice: 24000,
            status: "MENUNGGU",
          },
        };
      }

      // Default context-aware summary
      return {
        id: `msg-ai-${Date.now()}`,
        role: "assistant",
        timestamp: "Baru saja",
        text: `Saat ini di halaman **${pathname || "/"}**, saldo kas Warung Nusantara Berkah tercatat **${formatRupiah(
          kpis.currentCash
        )}** dengan Untung Bersih berjalan **${formatRupiah(
          kpis.netProfit
        )}** dan **${pendingApprovalsCount} usulan AI** menunggu keputusan Ibu. Saya juga menyiapkan rekomendasi cepat yang bisa langsung disetujui:`,
        proposal: {
          kind: "INLINE_APP_PRICE",
          menuId: "menu-esteh",
          channel: "GOFOOD",
          title: "Sesuaikan Harga Es Teh Manis di GoFood",
          beforeText: "Rp6.000 (Uang masuk Rp3.800)",
          afterText: "Rp8.000 (Uang masuk Rp5.400)",
          suggestedPrice: 8000,
          status: "MENUNGGU",
        },
      };
    },
    [receivables, cashProjection30Days, menus, kpis, pendingApprovalsCount]
  );

  const appendCopilotExchange = useCallback((userMsg, aiMsg) => {
    setCopilotMessages((prev) => [...prev, userMsg, aiMsg]);
  }, []);

  const resolveInlineCopilotProposal = useCallback(
    async (messageId, decision, editedPrice = null) => {
      const targetMsg = copilotMessages.find((m) => m.id === messageId);
      const prop = targetMsg?.proposal;
      if (!prop) return;

      if (decision === "DISETUJUI") {
        if (prop.kind === "CRUD_MUTATION" && prop.proposalId) {
          try {
            const apiBase = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";
            const response = await fetch(`${apiBase}/api/chat/approval/${prop.proposalId}`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ decision }),
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.error || "Usulan gagal diproses.");

            if (prop.entity === "menu" && prop.action === "UPDATE" && prop.matchName) {
              const matchName = prop.matchName?.toLowerCase();
              setMenus((prev) =>
                prev.map((m) =>
                  m.name.toLowerCase().includes(matchName)
                    ? { ...m, ...data.proposal.payload }
                    : m
                )
              );
            } else if (prop.entity === "menu" && prop.action === "CREATE") {
              const menu = data.store.menus.find(
                (m) => m.name.toLowerCase() === data.proposal.payload.name?.toLowerCase()
              );
              if (menu) setMenus((prev) => [...prev.filter((m) => m.id !== menu.id), menu]);
            } else if (prop.entity === "menu" && prop.action === "DELETE" && prop.matchName) {
              const matchName = prop.matchName.toLowerCase();
              setMenus((prev) => prev.filter((m) => !m.name.toLowerCase().includes(matchName)));
            }
            showToast(`Usulan "${prop.title}" disetujui & diterapkan!`);
          } catch (error) {
            showToast(error.message || "Usulan gagal diproses.", "info");
            return;
          }
        } else if (prop.kind === "INLINE_APP_PRICE") {
          const finalVal = editedPrice
            ? Math.round(Number(editedPrice))
            : prop.suggestedPrice;
          setMenus((prev) =>
            prev.map((m) =>
              m.id === prop.menuId
                ? {
                    ...m,
                    appPrices: { ...m.appPrices, [prop.channel]: finalVal },
                  }
                : m
            )
          );
          showToast(`Harga aplikasi berhasil diperbarui ke ${formatRupiah(finalVal)}!`);
        } else if (prop.kind === "INLINE_BASE_PRICE") {
          const finalVal = editedPrice
            ? Math.round(Number(editedPrice))
            : prop.suggestedPrice;
          setMenus((prev) =>
            prev.map((m) =>
              m.id === prop.menuId ? { ...m, basePrice: finalVal } : m
            )
          );
          showToast(`Harga jual dasar diperbarui ke ${formatRupiah(finalVal)}!`);
        } else if (prop.kind === "INLINE_COLLECT_RECEIVABLE") {
          markReceivablePaid(prop.receivableId);
        } else if (prop.kind === "INLINE_WA_STATUS") {
          recordWaReminderOpened(prop.receivableId);
        }
      } else {
        if (prop.kind === "CRUD_MUTATION" && prop.proposalId) {
          try {
            const apiBase = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";
            await fetch(`${apiBase}/api/chat/approval/${prop.proposalId}`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ decision: "DITOLAK" }),
            });
          } catch {
            // The visual decision remains usable even if the backend is temporarily offline.
          }
        }
        showToast("Usulan di chat Copilot ditolak.", "info");
      }

      setCopilotMessages((prev) =>
        prev.map((m) =>
          m.id === messageId && m.proposal
            ? {
                ...m,
                proposal: {
                  ...m.proposal,
                  status: decision,
                  afterText:
                    editedPrice && decision === "DISETUJUI"
                      ? `Disetujui: ${formatRupiah(editedPrice)}`
                      : m.proposal.afterText,
                },
              }
            : m
        )
      );
    },
    [copilotMessages, markReceivablePaid, recordWaReminderOpened, showToast]
  );

  const resetAllDummyData = useCallback(() => {
    setProfile(clone(INITIAL_PROFILE));
    setIngredients(clone(INITIAL_INGREDIENTS));
    setMenus(clone(INITIAL_MENUS));
    setTransactions(clone(INITIAL_TRANSACTIONS));
    setReceivables(clone(INITIAL_RECEIVABLES));
    setRecurringExpenses(clone(INITIAL_RECURRING_EXPENSES));
    setApprovals(clone(INITIAL_APPROVALS));
    setMonthlyHistory(clone(INITIAL_MONTHLY_HISTORY));
    showToast("Seluruh data dummy Warung Nusantara Berkah dikembalikan ke awal!");
  }, [showToast]);

  const value = useMemo(
    () => ({
      profile,
      updateProfile,
      updateCommissionPreset,
      ingredients,
      elevatedIngredients,
      addIngredient,
      updateIngredientPrice,
      triggerIngredientImpactApproval,
      menus,
      saveMenu,
      deleteMenu,
      transactions,
      addTransaction,
      updateTransaction,
      deleteTransaction,
      parseQuickNoteToDrafts,
      approvals,
      pendingApprovalsCount,
      approveProposal,
      rejectProposal,
      selectProposalMenuOption,
      createAppPriceProposal,
      receivables,
      recordWaReminderOpened,
      markReceivablePaid,
      recurringExpenses,
      saveRecurringExpense,
      deleteRecurringExpense,
      kpis,
      trend7Days,
      cashProjection30Days,
      threeMonthSummary,
      updateMonthlyReportRow,
      toasts,
      showToast,
      dismissToast,
      copilotOpen,
      setCopilotOpen,
      copilotMessages,
      generateCopilotReply,
      appendCopilotExchange,
      resolveInlineCopilotProposal,
      resetAllDummyData,
    }),
    [
      profile,
      updateProfile,
      updateCommissionPreset,
      ingredients,
      elevatedIngredients,
      addIngredient,
      updateIngredientPrice,
      triggerIngredientImpactApproval,
      menus,
      saveMenu,
      deleteMenu,
      transactions,
      addTransaction,
      updateTransaction,
      deleteTransaction,
      parseQuickNoteToDrafts,
      approvals,
      pendingApprovalsCount,
      approveProposal,
      rejectProposal,
      selectProposalMenuOption,
      createAppPriceProposal,
      receivables,
      recordWaReminderOpened,
      markReceivablePaid,
      recurringExpenses,
      saveRecurringExpense,
      deleteRecurringExpense,
      kpis,
      trend7Days,
      cashProjection30Days,
      threeMonthSummary,
      updateMonthlyReportRow,
      toasts,
      showToast,
      dismissToast,
      copilotOpen,
      copilotMessages,
      generateCopilotReply,
      appendCopilotExchange,
      resolveInlineCopilotProposal,
      resetAllDummyData,
    ]
  );

  return <FinanceContext.Provider value={value}>{children}</FinanceContext.Provider>;
}

export function useFinance() {
  const ctx = useContext(FinanceContext);
  if (!ctx) {
    throw new Error("useFinance harus dipakai di dalam FinanceProvider");
  }
  return ctx;
}
