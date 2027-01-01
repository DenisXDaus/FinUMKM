"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

const FinanceContext = createContext(null);
const API_BASE =
  process.env.NODE_ENV === "production"
    ? ""
    : process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

const EMPTY_PROFILE = {
  businessName: "",
  culinaryType: "",
  ownerName: "",
  location: "",
  startDate: "",
  initialCashBalance: 0,
  ingredientAlertThreshold: 5,
  safeInstallmentRatio: 30,
  commissionPresets: {
    GOFOOD: { label: "GoFood", percent: 20, fixedFee: 1000 },
    GRABFOOD: { label: "GrabFood", percent: 20, fixedFee: 0 },
    SHOPEEFOOD: { label: "ShopeeFood", percent: 20, fixedFee: 0 },
  },
};

const EMPTY_FINANCE = {
  user: null,
  profile: EMPTY_PROFILE,
  ingredients: [],
  elevatedIngredients: [],
  menus: [],
  transactions: [],
  receivables: [],
  recurringExpenses: [],
  approvals: [],
  monthlyHistory: [],
  kpis: {
    currentCash: 0,
    grossRevenue: 0,
    totalCommissionCut: 0,
    totalExpenses: 0,
    netProfit: 0,
  },
  trend7Days: [],
  cashProjection30Days: {
    days: [],
    firstDeficit: null,
    worstDeficit: null,
    dailyOperatingNet: 0,
    suggestions: [],
  },
  threeMonthSummary: {
    rows: [],
    totals: {
      grossRevenue: 0,
      appCommissionCut: 0,
      operationalExpenses: 0,
      netProfit: 0,
    },
    avgMonthlyNet: 0,
    safeInstallmentLimit: 0,
    ratio: 30,
  },
  pendingApprovalsCount: 0,
};

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    credentials: "include",
    headers: {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...options.headers,
    },
    ...(options.body ? { body: JSON.stringify(options.body) } : {}),
  });
  const text = await response.text();
  let data = {};
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      throw new Error(`Backend mengirim respons yang tidak valid (${response.status}).`);
    }
  }
  if (!response.ok) {
    throw new Error(data.error || `Permintaan gagal (${response.status}).`);
  }
  return data;
}

export function FinanceProvider({ children }) {
  const [finance, setFinance] = useState(EMPTY_FINANCE);
  const [authStatus, setAuthStatus] = useState("loading");
  const [authError, setAuthError] = useState("");
  const [toasts, setToasts] = useState([]);
  const [copilotOpen, setCopilotOpen] = useState(false);
  const [copilotMessages, setCopilotMessages] = useState([]);

  const showToast = useCallback((message, variant = "success", action = null) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((previous) => [
      ...previous.slice(-2),
      { id, message, variant, action },
    ]);
    setTimeout(() => {
      setToasts((previous) => previous.filter((toast) => toast.id !== id));
    }, action ? 6000 : 4000);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((previous) => previous.filter((toast) => toast.id !== id));
  }, []);

  const refresh = useCallback(async () => {
    const data = await request("/api/state");
    setFinance(data);
    setAuthStatus("authenticated");
    setAuthError("");
    return data;
  }, []);

  useEffect(() => {
    let active = true;
    request("/api/auth/me")
      .then(async ({ user }) => {
        if (!active) return;
        const data = await request("/api/state");
        if (!active) return;
        setFinance({ ...data, user });
        setAuthStatus("authenticated");
        setAuthError("");
      })
      .catch((error) => {
        if (!active) return;
        if (
          error.message.includes("Backend") ||
          error.message.toLowerCase().includes("fetch")
        ) {
          setAuthError("Backend belum terhubung. Jalankan backend dan pastikan PostgreSQL tersedia.");
        }
        setFinance(EMPTY_FINANCE);
        setAuthStatus("unauthenticated");
      });
    return () => {
      active = false;
    };
  }, []);

  const applyResponse = useCallback(
    async (data) => {
      if (data?.state) {
        setFinance(data.state);
      } else if (data?.profile && data?.kpis) {
        setFinance(data);
      } else {
        await refresh();
      }
      return data;
    },
    [refresh],
  );

  const mutate = useCallback(
    async (path, options, successMessage) => {
      try {
        const data = await request(path, options);
        await applyResponse(data);
        if (successMessage) showToast(successMessage);
        return data;
      } catch (error) {
        showToast(error.message || "Perubahan gagal disimpan.", "info");
        return null;
      }
    },
    [applyResponse, showToast],
  );

  const login = useCallback(
    async (credentials, register = false) => {
      try {
        await request(register ? "/api/auth/register" : "/api/auth/login", {
          method: "POST",
          body: credentials,
        });
        await refresh();
        return true;
      } catch (error) {
        showToast(error.message || "Autentikasi gagal.", "info");
        return false;
      }
    },
    [refresh, showToast],
  );

  const logout = useCallback(async () => {
    try {
      await request("/api/auth/logout", { method: "POST" });
    } catch (error) {
      showToast(error.message || "Sesi tidak dapat ditutup di server.", "info");
    }
    setFinance(EMPTY_FINANCE);
    setAuthStatus("unauthenticated");
    setCopilotMessages([]);
  }, [showToast]);

  const updateProfile = useCallback(
    (patch) =>
      mutate(
        "/api/profile",
        {
          method: "PATCH",
          body: {
            ...finance.profile,
            ...patch,
            commissionPresets:
              patch.commissionPresets ?? finance.profile.commissionPresets,
          },
        },
        "Profil usaha berhasil diperbarui.",
      ),
    [finance.profile, mutate],
  );

  const updateCommissionPreset = useCallback(
    (channel, patch) => {
      const commissionPresets = {
        ...finance.profile.commissionPresets,
        [channel]: { ...finance.profile.commissionPresets[channel], ...patch },
      };
      return updateProfile({ commissionPresets });
    },
    [finance.profile.commissionPresets, updateProfile],
  );

  const addTransaction = useCallback(
    (transaction) =>
      mutate(
        "/api/transactions",
        { method: "POST", body: transaction },
        `Transaksi "${transaction.title || "baru"}" berhasil disimpan.`,
      ),
    [mutate],
  );

  const updateTransaction = useCallback(
    (id, patch) =>
      mutate(
        `/api/transactions/${encodeURIComponent(id)}`,
        { method: "PATCH", body: { ...patch, id: undefined } },
        "Catatan transaksi berhasil diubah.",
      ),
    [mutate],
  );

  const deleteTransaction = useCallback(
    async (id) => {
      const removed = finance.transactions.find((t) => t.id === id);
      const result = await mutate(
        `/api/transactions/${encodeURIComponent(id)}`,
        { method: "DELETE" },
        null,
      );
      if (result) {
        showToast(
          "Catatan transaksi berhasil dihapus.",
          "success",
          removed
            ? {
                label: "Urungkan",
                onClick: () =>
                  mutate(
                    "/api/transactions",
                    {
                      method: "POST",
                      body: {
                        title: removed.title,
                        type: removed.type,
                        channel: removed.channel,
                        grossAmount: removed.grossAmount,
                        receivedAmount: removed.receivedAmount ?? removed.grossAmount,
                        commissionCut: removed.commissionCut,
                        netAmount: removed.netAmount,
                        date: removed.date,
                        notes: removed.notes,
                      },
                    },
                    "Catatan transaksi berhasil dikembalikan.",
                  ),
              }
            : null,
        );
      }
      return result;
    },
    [finance.transactions, mutate, showToast],
  );

  const parseQuickNoteToDrafts = useCallback(
    async (text) => {
      try {
        const data = await request("/api/transactions/parse", {
          method: "POST",
          body: { text },
        });
        return data.drafts;
      } catch (error) {
        showToast(error.message || "Catatan transaksi gagal diproses.", "info");
        return [];
      }
    },
    [showToast],
  );

  const quoteTransaction = useCallback(async (input) => {
    const data = await request("/api/transactions/quote", {
      method: "POST",
      body: input,
    });
    return data;
  }, []);

  const saveMenu = useCallback(
    (menu) =>
      mutate(
        "/api/menus",
        { method: "POST", body: menu },
        `Menu "${menu.name}" berhasil disimpan.`,
      ),
    [mutate],
  );

  const quoteMenu = useCallback(async (menu) => {
    return request("/api/menus/quote", {
      method: "POST",
      body: {
        basePrice: Number(menu.basePrice) || 0,
        recipe: (menu.recipe || []).map((line) => ({
          ingredientId: line.ingredientId,
          qtyBase: Number(line.qtyBase) || 0,
        })),
      },
    });
  }, []);

  const deleteMenu = useCallback(
    async (id) => {
      const removed = finance.menus.find((m) => m.id === id);
      const result = await mutate(
        `/api/menus/${encodeURIComponent(id)}`,
        { method: "DELETE" },
        null,
      );
      if (result) {
        showToast(
          "Menu berhasil dihapus.",
          "success",
          removed
            ? {
                label: "Urungkan",
                onClick: () =>
                  mutate(
                    "/api/menus",
                    {
                      method: "POST",
                      body: {
                        name: removed.name,
                        category: removed.category || "Makanan Utama",
                        basePrice: removed.basePrice,
                        appPrices: removed.appPrices,
                        recipe: (removed.recipe || []).map((line) => ({
                          ingredientId: line.ingredientId,
                          qtyBase: Number(line.qtyBase) || 1,
                        })),
                      },
                    },
                    "Menu berhasil dikembalikan.",
                  ),
              }
            : null,
        );
      }
      return result;
    },
    [finance.menus, mutate, showToast],
  );

  const addIngredient = useCallback(
    (ingredient) =>
      mutate(
        "/api/ingredients",
        { method: "POST", body: ingredient },
        `Bahan "${ingredient.name}" berhasil ditambahkan.`,
      ),
    [mutate],
  );

  const updateIngredientPrice = useCallback(
    (id, pricePerUnit, note) =>
      mutate(
        `/api/ingredients/${encodeURIComponent(id)}/price`,
        { method: "PATCH", body: { pricePerUnit, note } },
        "Riwayat harga bahan berhasil diperbarui.",
      ),
    [mutate],
  );

  const updateIngredient = useCallback(
    (id, payload) =>
      mutate(
        `/api/ingredients/${encodeURIComponent(id)}`,
        { method: "PATCH", body: payload },
        `Data bahan "${payload.name}" berhasil diperbarui.`,
      ),
    [mutate],
  );

  const deleteIngredient = useCallback(
    async (id) => {
      const removed = finance.ingredients.find((item) => item.id === id);
      const result = await mutate(
        `/api/ingredients/${encodeURIComponent(id)}`,
        { method: "DELETE" },
        null,
      );
      if (result) {
        showToast(
          "Bahan baku berhasil dihapus.",
          "success",
          removed
            ? {
                label: "Urungkan",
                onClick: () =>
                  mutate(
                    "/api/ingredients",
                    {
                      method: "POST",
                      body: {
                        name: removed.name,
                        unit: removed.unit,
                        pricePerUnit: removed.pricePerUnit,
                        supplier: removed.supplier || "",
                      },
                    },
                    "Bahan baku berhasil dikembalikan.",
                  ),
              }
            : null,
        );
      }
      return result;
    },
    [finance.ingredients, mutate, showToast],
  );

  const triggerIngredientImpactApproval = useCallback(
    async (id) => {
      const data = await mutate(
        `/api/ingredients/${encodeURIComponent(id)}/impact`,
        { method: "POST" },
        "Hitungan dampak kenaikan bahan siap Bapak/Ibu periksa di menu Saran Harga.",
      );
      return data?.proposal?.id ?? null;
    },
    [mutate],
  );

  const createAppPriceProposal = useCallback(
    (menuId, channel) =>
      mutate(
        "/api/platform-price-proposals",
        { method: "POST", body: { menuId, platform: channel } },
        "Saran penyesuaian harga siap Bapak/Ibu periksa di menu Saran Harga.",
      ),
    [mutate],
  );

  const selectProposalMenuOption = useCallback(
    (approvalId, menuId, optionId) =>
      mutate(
        `/api/approvals/${encodeURIComponent(approvalId)}/selection`,
        { method: "PATCH", body: { menuId, optionId } },
      ),
    [mutate],
  );

  const approveProposal = useCallback(
    (approvalId, customAfterValue) =>
      mutate(
        `/api/approvals/${encodeURIComponent(approvalId)}/decision`,
        {
          method: "POST",
          body: {
            decision: "DISETUJUI",
            ...(customAfterValue === null || customAfterValue === undefined
              ? {}
              : {
                  customAfterValue:
                    typeof customAfterValue === "object"
                      ? Object.fromEntries(
                          Object.entries(customAfterValue).map(([key, value]) => [
                            key,
                            Number(value),
                          ]),
                        )
                      : Number(customAfterValue),
                }),
          },
        },
        "Usulan disetujui dan perubahan diterapkan.",
      ),
    [mutate],
  );

  const rejectProposal = useCallback(
    (approvalId) =>
      mutate(
        `/api/approvals/${encodeURIComponent(approvalId)}/decision`,
        { method: "POST", body: { decision: "DITOLAK" } },
        "Usulan ditolak. Data usaha tidak diubah.",
      ),
    [mutate],
  );

  const createPaymentReminderDraft = useCallback(
    async (receivableId) => {
      try {
        return await request(
          `/api/receivables/${encodeURIComponent(receivableId)}/reminder-draft`,
          { method: "POST" },
        );
      } catch (error) {
        showToast(error.message || "Draf pengingat gagal dibuat.", "info");
        return null;
      }
    },
    [showToast],
  );

  const recordWaReminderOpened = useCallback(
    (receivableId, message) =>
      mutate(
        `/api/receivables/${encodeURIComponent(receivableId)}/reminder-opened`,
        { method: "POST", body: { message } },
        "Pengingat WhatsApp tercatat di riwayat.",
      ),
    [mutate],
  );

  const markReceivablePaid = useCallback(
    (id) =>
      mutate(
        `/api/receivables/${encodeURIComponent(id)}/paid`,
        { method: "POST" },
        "Pelunasan berhasil dicatat.",
      ),
    [mutate],
  );

  const saveRecurringExpense = useCallback(
    (expense) =>
      mutate(
        "/api/obligations",
        { method: "POST", body: expense },
        `Pengeluaran rutin "${expense.name}" berhasil disimpan.`,
      ),
    [mutate],
  );

  const deleteRecurringExpense = useCallback(
    (id) =>
      mutate(
        `/api/obligations/${encodeURIComponent(id)}`,
        { method: "DELETE" },
        "Pengeluaran rutin berhasil dihapus.",
      ),
    [mutate],
  );

  const updateMonthlyReportRow = useCallback(
    (month, patch) => {
      const row = finance.threeMonthSummary.rows.find((item) => item.id === month);
      if (!row) {
        showToast("Periode laporan tidak ditemukan.", "info");
        return null;
      }
      const payload = {};
      if (patch.grossRevenue !== undefined) {
        payload.grossRevenue = Math.max(0, Math.round(Number(patch.grossRevenue) || 0));
      }
      if (patch.appCommissionCut !== undefined) {
        payload.appCommissionCut = Math.max(0, Math.round(Number(patch.appCommissionCut) || 0));
      }
      if (patch.operationalExpenses !== undefined) {
        payload.operationalExpenses = Math.max(0, Math.round(Number(patch.operationalExpenses) || 0));
      }
      return mutate(
        `/api/reports/monthly/${encodeURIComponent(month)}`,
        { method: "PATCH", body: payload },
        "Angka pratinjau laporan berhasil dikoreksi.",
      );
    },
    [finance.threeMonthSummary.rows, mutate, showToast],
  );

  const exportReport = useCallback(
    async (periodStart, periodEnd) => {
      try {
        const data = await request("/api/reports/export", {
          method: "POST",
          body: { periodStart, periodEnd },
        });
        showToast("Laporan berhasil disimpan.");
        return data.snapshot;
      } catch (error) {
        showToast(error.message || "Laporan gagal disimpan.", "info");
        return null;
      }
    },
    [showToast],
  );

  const generateCopilotReply = useCallback(async (message, page) => {
    const data = await request("/api/chat", {
      method: "POST",
      body: { message, page },
    });
    return {
      id: `msg-ai-${Date.now()}`,
      role: "assistant",
      timestamp: "Baru saja",
      text: data.reply,
      proposal: data.proposal,
    };
  }, []);

  const appendCopilotExchange = useCallback((userMessage, assistantMessage) => {
    setCopilotMessages((previous) => [...previous, userMessage, assistantMessage]);
  }, []);

  const resolveInlineCopilotProposal = useCallback(
    async (messageId, decision, editedPrice = null) => {
      const message = copilotMessages.find((item) => item.id === messageId);
      const proposal = message?.proposal;
      if (!proposal) return;
      if (proposal.proposalId) {
        const result = await mutate(
          `/api/chat/approval/${encodeURIComponent(proposal.proposalId)}`,
          {
            method: "POST",
            body: {
              decision,
              ...(editedPrice ? { customAfterValue: Number(editedPrice) } : {}),
            },
          },
          decision === "DISETUJUI" ? "Usulan di chat disetujui." : "Usulan di chat ditolak.",
        );
        if (!result) return;
      } else if (proposal.kind === "INLINE_COLLECT_RECEIVABLE") {
        if (decision === "DISETUJUI") await markReceivablePaid(proposal.receivableId);
      } else if (proposal.kind === "INLINE_WA_STATUS") {
        if (decision === "DISETUJUI") {
          await recordWaReminderOpened(proposal.receivableId, proposal.message || "Pengingat WhatsApp");
        }
      }
      setCopilotMessages((previous) =>
        previous.map((item) =>
          item.id === messageId && item.proposal
            ? {
                ...item,
                proposal: {
                  ...item.proposal,
                  status: decision,
                  ...(editedPrice ? { afterText: `Disetujui: Rp${Number(editedPrice).toLocaleString("id-ID")}` } : {}),
                },
              }
            : item,
        ),
      );
    },
    [copilotMessages, markReceivablePaid, mutate, recordWaReminderOpened],
  );

  const resetAllDummyData = useCallback(async () => {
    await mutate("/api/demo/reset", { method: "POST" }, "Data contoh berhasil dikembalikan ke awal.");
  }, [mutate]);

  const value = useMemo(
    () => ({
      ...finance,
      authStatus,
      authError,
      login,
      logout,
      refresh,
      updateProfile,
      updateCommissionPreset,
      addTransaction,
      updateTransaction,
      deleteTransaction,
      parseQuickNoteToDrafts,
      quoteTransaction,
      saveMenu,
      quoteMenu,
      deleteMenu,
      addIngredient,
      updateIngredient,
      deleteIngredient,
      updateIngredientPrice,
      triggerIngredientImpactApproval,
      createAppPriceProposal,
      selectProposalMenuOption,
      approveProposal,
      rejectProposal,
      createPaymentReminderDraft,
      recordWaReminderOpened,
      markReceivablePaid,
      saveRecurringExpense,
      deleteRecurringExpense,
      updateMonthlyReportRow,
      exportReport,
      resetAllDummyData,
      toasts,
      showToast,
      dismissToast,
      copilotOpen,
      setCopilotOpen,
      copilotMessages,
      generateCopilotReply,
      appendCopilotExchange,
      resolveInlineCopilotProposal,
    }),
    [
      finance,
      authStatus,
      authError,
      login,
      logout,
      refresh,
      updateProfile,
      updateCommissionPreset,
      addTransaction,
      updateTransaction,
      deleteTransaction,
      parseQuickNoteToDrafts,
      quoteTransaction,
      saveMenu,
      quoteMenu,
      deleteMenu,
      addIngredient,
      updateIngredient,
      deleteIngredient,
      updateIngredientPrice,
      triggerIngredientImpactApproval,
      createAppPriceProposal,
      selectProposalMenuOption,
      approveProposal,
      rejectProposal,
      createPaymentReminderDraft,
      recordWaReminderOpened,
      markReceivablePaid,
      saveRecurringExpense,
      deleteRecurringExpense,
      updateMonthlyReportRow,
      exportReport,
      resetAllDummyData,
      toasts,
      showToast,
      dismissToast,
      copilotOpen,
      copilotMessages,
      generateCopilotReply,
      appendCopilotExchange,
      resolveInlineCopilotProposal,
    ],
  );

  return <FinanceContext.Provider value={value}>{children}</FinanceContext.Provider>;
}

export function useFinance() {
  const context = useContext(FinanceContext);
  if (!context) throw new Error("useFinance harus dipakai di dalam FinanceProvider");
  return context;
}
