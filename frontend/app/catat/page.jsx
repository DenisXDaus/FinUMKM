"use client";

import { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import {
  ArrowDownRight,
  ArrowUpRight,
  Check,
  ChevronDown,
  Filter,
  Pencil,
  Plus,
  Receipt,
  Search,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { useFinance } from "@/context/FinanceContext";
import ClickSpark from "@/components/reactbits/ClickSpark";
import {
  formatRupiah,
  formatTanggalIndo,
} from "@/utils/format";

const TagihanSection = dynamic(() => import("@/app/tagihan/page"), {
  ssr: false,
});

const CHANNELS = ["LANGSUNG", "GOFOOD", "GRABFOOD", "SHOPEEFOOD"];

const CHANNEL_LABELS = {
  LANGSUNG: "Di Warung",
  GOFOOD: "GoFood",
  GRABFOOD: "GrabFood",
  SHOPEEFOOD: "ShopeeFood",
};

const QUICK_EXAMPLES = [
  "Beli telur 5 kg 170rb",
  "GoFood hari ini laku 15 nasi goreng, GrabFood 10 ayam geprek",
  "Pesanan nasi kotak Bu Sari total 1 juta baru DP 500rb",
];

const TransactionHistoryList = memo(function TransactionHistoryList({
  items,
  onEdit,
  onDelete,
}) {
  if (!items || items.length === 0) {
    return (
      <div className="clay-inset p-6 text-center text-sm font-bold text-clay-muted">
        Belum ada catatan yang cocok dengan pilihan saringan ini.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {items.map((trx) => {
        const isPartialDp =
          trx.type === "PEMASUKAN" &&
          trx.receivedAmount !== undefined &&
          trx.receivedAmount !== null &&
          Number(trx.receivedAmount) < Number(trx.grossAmount);
        return (
          <div
            key={trx.id}
            className="clay-card-sm flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center"
          >
            <div className="flex min-w-0 items-start gap-3">
              <div
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${
                  trx.type === "PEMASUKAN"
                    ? "bg-clay-mintSoft text-clay-mintDark"
                    : "bg-clay-coralSoft text-clay-coral"
                }`}
              >
                {trx.type === "PEMASUKAN" ? (
                  <ArrowUpRight className="h-5 w-5" />
                ) : (
                  <ArrowDownRight className="h-5 w-5" />
                )}
              </div>

              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-sm font-extrabold text-clay-ink sm:text-base">
                    {trx.title}
                  </h3>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                      trx.channel === "LANGSUNG"
                        ? "bg-slate-100 text-clay-muted"
                        : "bg-clay-indigoSoft text-clay-indigo"
                    }`}
                  >
                    {CHANNEL_LABELS[trx.channel] || trx.channel}
                  </span>
                </div>
                <p className="mt-1 text-xs font-medium text-clay-muted">
                  {formatTanggalIndo(trx.date)}
                  {trx.notes ? ` • ${trx.notes}` : ""}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 sm:justify-end">
              <div className="text-left tabular-nums sm:text-right">
                <p
                  className={`text-base font-extrabold ${
                    trx.type === "PEMASUKAN"
                      ? "text-clay-mintDark"
                      : "text-clay-coralDark"
                  }`}
                >
                  {trx.type === "PEMASUKAN" ? "+" : "-"}
                  {formatRupiah(trx.netAmount)}
                </p>
                {trx.commissionCut > 0 && (
                  <p className="text-xs font-bold text-clay-amberDark">
                    Penjualan {formatRupiah(trx.receivedAmount ?? trx.grossAmount)} • Potongan{" "}
                    {formatRupiah(trx.commissionCut)}
                  </p>
                )}
                {isPartialDp && (
                  <p className="text-xs font-bold text-clay-amberDark">
                    Baru DP {formatRupiah(trx.receivedAmount)} dari total {formatRupiah(trx.grossAmount)}
                  </p>
                )}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onEdit(trx)}
                  aria-label={`Ubah ${trx.title}`}
                  className="clay-button-secondary min-h-[38px] px-3 py-2 text-xs sm:text-sm"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  Ubah
                </button>
                <button
                  type="button"
                  onClick={() => onDelete(trx.id)}
                  aria-label={`Hapus ${trx.title}`}
                  className="clay-button-secondary min-h-[38px] px-3 py-2 text-xs text-clay-coralDark sm:text-sm"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Hapus
                </button>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
});

export default function CatatCepatPage() {
  const {
    profile,
    menus,
    transactions,
    receivables,
    parseQuickNoteToDrafts,
    quoteTransaction,
    addTransaction,
    updateTransaction,
    deleteTransaction,
  } = useFinance();

  const [activeTab, setActiveTab] = useState("CATAT");
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [rawNote, setRawNote] = useState("");
  const [isParsing, setIsParsing] = useState(false);
  const [drafts, setDrafts] = useState([]);

  // State Form Catat Transaksi (default, ramah pemilik warung)
  const todayStr = useMemo(() => new Date().toISOString().slice(0, 10), []);
  const defaultDueStr = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() + 7);
    return d.toISOString().slice(0, 10);
  }, []);
  const [formType, setFormType] = useState("PEMASUKAN");
  const [formTitle, setFormTitle] = useState("");
  const [selectedMenuId, setSelectedMenuId] = useState("");
  const [formQty, setFormQty] = useState("1");
  const [menuDropdownOpen, setMenuDropdownOpen] = useState(false);
  const [menuSearch, setMenuSearch] = useState("");
  const [formChannel, setFormChannel] = useState("LANGSUNG");

  const selectedMenu = useMemo(
    () => menus.find((m) => m.id === selectedMenuId) || null,
    [menus, selectedMenuId]
  );

  const filteredMenus = useMemo(() => {
    const q = menuSearch.trim().toLowerCase();
    if (!q) return menus;
    return menus.filter(
      (m) =>
        m.name.toLowerCase().includes(q) ||
        (m.category || "").toLowerCase().includes(q)
    );
  }, [menus, menuSearch]);

  const getMenuPriceForChannel = useCallback((menu, channel) => {
    if (!menu) return 0;
    if (channel === "LANGSUNG") return Number(menu.basePrice) || 0;
    return Number(menu.appPrices?.[channel]) || Number(menu.basePrice) || 0;
  }, []);

  const syncMenuToForm = useCallback(
    (menu, qtyValue, channelValue) => {
      if (!menu) return;
      const qty = Math.max(1, Math.round(Number(qtyValue) || 1));
      const unitPrice = getMenuPriceForChannel(menu, channelValue);
      setFormTitle(qty > 1 ? `Penjualan ${qty} ${menu.name}` : `Penjualan ${menu.name}`);
      setFormGross(String(unitPrice * qty));
    },
    [getMenuPriceForChannel]
  );
  const [formGross, setFormGross] = useState("");
  const [formDate, setFormDate] = useState(todayStr);
  const [formNotes, setFormNotes] = useState("");
  const [formIsDp, setFormIsDp] = useState(false);
  const [formCustomerName, setFormCustomerName] = useState("");
  const [formCustomerPhone, setFormCustomerPhone] = useState("");
  const [formPaidAmount, setFormPaidAmount] = useState("");
  const [formDueDate, setFormDueDate] = useState(defaultDueStr);
  const [isSavingForm, setIsSavingForm] = useState(false);

  const formQuote = useMemo(() => {
    const gross = Math.max(0, Math.round(Number(formGross) || 0));
    const dpPaid = formIsDp
      ? Math.min(gross, Math.max(0, Math.round(Number(formPaidAmount) || 0)))
      : gross;
    const remaining = formIsDp ? Math.max(0, gross - dpPaid) : 0;
    const baseForCommission = formIsDp ? dpPaid : gross;

    if (formType === "PENGELUARAN" || formChannel === "LANGSUNG" || baseForCommission <= 0) {
      return {
        grossAmount: gross,
        paidAmount: dpPaid,
        remainingAmount: remaining,
        commissionCut: 0,
        netAmount: baseForCommission,
      };
    }
    const preset = profile?.commissionPresets?.[formChannel] || {
      percent: 0,
      fixedFee: 0,
    };
    const pctCut = Math.round((baseForCommission * (Number(preset.percent) || 0)) / 100);
    const fixed = Number(preset.fixedFee) || 0;
    const commissionCut = Math.min(baseForCommission, pctCut + fixed);
    return {
      grossAmount: gross,
      paidAmount: dpPaid,
      remainingAmount: remaining,
      commissionCut,
      netAmount: Math.max(0, baseForCommission - commissionCut),
    };
  }, [formType, formChannel, formGross, formIsDp, formPaidAmount, profile]);

  const handleSaveManualForm = async (e) => {
    e.preventDefault();
    if (!formTitle.trim() || formQuote.grossAmount <= 0 || isSavingForm) return;
    if (formType === "PEMASUKAN" && formIsDp) {
      if (!formCustomerName.trim() || formQuote.remainingAmount <= 0) return;
    }
    setIsSavingForm(true);
    try {
      const payload = {
        title: formTitle.trim(),
        type: formType,
        channel: formType === "PENGELUARAN" ? "LANGSUNG" : formChannel,
        grossAmount: formQuote.grossAmount,
        commissionCut: formQuote.commissionCut,
        netAmount: formQuote.netAmount,
        date: formDate || todayStr,
        notes: formNotes.trim(),
      };
      if (formType === "PEMASUKAN" && formIsDp && formQuote.remainingAmount > 0) {
        payload.receivedAmount = formQuote.paidAmount;
        payload.newReceivable = {
          customerName: formCustomerName.trim(),
          customerType: "BARU",
          phone: formCustomerPhone.trim(),
          orderDescription: formTitle.trim(),
          totalAmount: formQuote.grossAmount,
          paidAmount: formQuote.paidAmount,
          remainingAmount: formQuote.remainingAmount,
          dueDate: formDueDate || defaultDueStr,
        };
      }
      const saved = await addTransaction(payload);
      if (saved) {
        setFormTitle("");
        setSelectedMenuId("");
        setFormQty("1");
        setMenuSearch("");
        setMenuDropdownOpen(false);
        setFormGross("");
        setFormNotes("");
        setFormIsDp(false);
        setFormCustomerName("");
        setFormCustomerPhone("");
        setFormPaidAmount("");
        setIsAddModalOpen(false);
      }
    } finally {
      setIsSavingForm(false);
    }
  };

  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      if (params.get("tab") === "tagihan") {
        setActiveTab("TAGIHAN");
      }
    }
  }, []);

  const unpaidReceivablesCount = useMemo(
    () => receivables.filter((r) => r.status !== "LUNAS").length,
    [receivables]
  );

  const [filterChannel, setFilterChannel] = useState("SEMUA");
  const [filterType, setFilterType] = useState("SEMUA");

  const [editingTrx, setEditingTrx] = useState(null);
  const [editMenuDropdownOpen, setEditMenuDropdownOpen] = useState(false);
  const [editMenuSearch, setEditMenuSearch] = useState("");
  const [editIsDp, setEditIsDp] = useState(false);
  const [editCustomerName, setEditCustomerName] = useState("");
  const [editCustomerPhone, setEditCustomerPhone] = useState("");
  const [editPaidAmount, setEditPaidAmount] = useState("");
  const [editDueDate, setEditDueDate] = useState(defaultDueStr);
  const quoteSequence = useRef(0);
  const editQuoteSequence = useRef(0);

  const filteredEditMenus = useMemo(() => {
    const q = editMenuSearch.trim().toLowerCase();
    if (!q) return menus;
    return menus.filter(
      (m) =>
        m.name.toLowerCase().includes(q) ||
        (m.category || "").toLowerCase().includes(q)
    );
  }, [menus, editMenuSearch]);

  const handleAnalyzeNote = async (customText) => {
    const textToUse = (customText ?? rawNote).trim();
    if (!textToUse) return;
    setIsParsing(true);
    try {
      const parsed = await parseQuickNoteToDrafts(textToUse);
      setDrafts(parsed);
    } finally {
      setIsParsing(false);
    }
  };

  const handleDraftChange = async (draftId, field, value) => {
    const currentDraft = drafts.find((draft) => draft.draftId === draftId);
    if (!currentDraft) return;
    const updatedDraft = { ...currentDraft, [field]: value };
    if (field === "type" && value === "PENGELUARAN") {
      updatedDraft.channel = "LANGSUNG";
      updatedDraft.newReceivable = undefined;
      updatedDraft.ingredientPurchase = undefined;
    }
    if (field === "grossAmount" && updatedDraft.newReceivable) {
      updatedDraft.newReceivable = {
        ...updatedDraft.newReceivable,
        totalAmount: Math.round(Number(value) || 0),
        remainingAmount: Math.max(
          0,
          Math.round(Number(value) || 0) - updatedDraft.newReceivable.paidAmount,
        ),
      };
    }
    setDrafts((prev) =>
      prev.map((draft) =>
        draft.draftId === draftId ? updatedDraft : draft,
      ),
    );
    const requestId = ++quoteSequence.current;
    try {
      const data = await quoteTransaction({
        type: updatedDraft.type,
        channel: updatedDraft.channel,
        grossAmount:
          updatedDraft.receivedAmount ?? updatedDraft.grossAmount,
      });
      if (requestId !== quoteSequence.current) return;
      setDrafts((prev) =>
        prev.map((d) =>
          d.draftId === draftId
            ? {
                ...d,
                commissionCut: data.commissionCut,
                netAmount: data.netAmount,
              }
            : d,
        ),
      );
    } catch (error) {
      setDrafts((prev) =>
        prev.map((d) =>
          d.draftId === draftId
            ? { ...d, quoteError: error.message }
            : d,
        ),
      );
    }
  };

  const handleApproveDraft = async (draft) => {
    const saved = await addTransaction(draft);
    if (!saved) return;
    setDrafts((prev) => prev.filter((d) => d.draftId !== draft.draftId));
    if (drafts.length <= 1) {
      setRawNote("");
    }
  };

  const handleApproveAllDrafts = async () => {
    const pending = [...drafts];
    for (const draft of pending) {
      const saved = await addTransaction(draft);
      if (!saved) return;
    }
    setDrafts([]);
    setRawNote("");
  };

  const handleOpenEdit = useCallback(
    (trx) => {
      setEditingTrx({ ...trx });
      const linkedReceivable =
        receivables.find(
          (r) => r.transactionId && r.transactionId === trx.id && r.status !== "LUNAS"
        ) ||
        receivables.find(
          (r) =>
            r.status !== "LUNAS" &&
            r.orderDescription === trx.title &&
            Number(r.totalAmount) === Number(trx.grossAmount) &&
            Number(r.paidAmount) === Number(trx.receivedAmount ?? trx.grossAmount)
        );
      const isPartialPayment =
        trx.type === "PEMASUKAN" &&
        (Boolean(linkedReceivable) ||
          (trx.receivedAmount !== undefined &&
            trx.receivedAmount !== null &&
            Number(trx.receivedAmount) < Number(trx.grossAmount)));

      if (isPartialPayment) {
        setEditIsDp(true);
        setEditCustomerName(linkedReceivable?.customerName || "");
        setEditCustomerPhone(linkedReceivable?.phone || "");
        setEditPaidAmount(
          String(
            linkedReceivable?.paidAmount ?? trx.receivedAmount ?? 0
          )
        );
        setEditDueDate(
          (linkedReceivable?.dueDate || defaultDueStr).slice(0, 10)
        );
      } else {
        setEditIsDp(false);
        setEditCustomerName("");
        setEditCustomerPhone("");
        setEditPaidAmount("");
        setEditDueDate(defaultDueStr);
      }
    },
    [receivables, defaultDueStr]
  );

  const editDpSummary = useMemo(() => {
    const gross = Math.max(0, Math.round(Number(editingTrx?.grossAmount) || 0));
    const paid = editIsDp
      ? Math.min(gross, Math.max(0, Math.round(Number(editPaidAmount) || 0)))
      : gross;
    const remaining = editIsDp ? Math.max(0, gross - paid) : 0;
    return { gross, paid, remaining };
  }, [editingTrx?.grossAmount, editIsDp, editPaidAmount]);

  const handleEditingTransactionChange = async (patch) => {
    if (!editingTrx) return;
    const updated = { ...editingTrx, ...patch };
    if (patch.type === "PENGELUARAN") updated.channel = "LANGSUNG";
    setEditingTrx(updated);
    const requestId = ++editQuoteSequence.current;
    try {
      const quote = await quoteTransaction({
        type: updated.type,
        channel: updated.channel,
        grossAmount: updated.receivedAmount ?? updated.grossAmount,
      });
      if (requestId !== editQuoteSequence.current) return;
      setEditingTrx((current) =>
        current?.id === updated.id
          ? {
              ...current,
              commissionCut: quote.commissionCut,
              netAmount: quote.netAmount,
            }
          : current,
      );
    } catch (error) {
      setEditingTrx((current) =>
        current?.id === updated.id
          ? { ...current, quoteError: error.message }
          : current,
      );
    }
  };

  const filteredTransactions = useMemo(() => {
    return transactions.filter((t) => {
      const matchChannel =
        filterChannel === "SEMUA" || t.channel === filterChannel;
      const matchType = filterType === "SEMUA" || t.type === filterType;
      return matchChannel && matchType;
    });
  }, [transactions, filterChannel, filterType]);

  return (
    <div className="space-y-5">
      {/* Tab Penyederhanaan: Catat & Riwayat | Pesanan Belum Lunas */}
      <div className="flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={() => setActiveTab("CATAT")}
          className={`inline-flex min-h-[44px] items-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold transition ${
            activeTab === "CATAT"
              ? "bg-[#1E3A5F] text-white shadow-sm"
              : "clay-button-secondary text-clay-ink"
          }`}
        >
          <Sparkles className="h-4 w-4" />
          <span>Catat &amp; Riwayat</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("TAGIHAN")}
          className={`inline-flex min-h-[44px] items-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold transition ${
            activeTab === "TAGIHAN"
              ? "bg-[#1E3A5F] text-white shadow-sm"
              : "clay-button-secondary text-clay-ink"
          }`}
        >
          <Receipt className="h-4 w-4" />
          <span>Pesanan Belum Lunas (DP)</span>
          {unpaidReceivablesCount > 0 && (
            <span className="rounded-full bg-[#0D9488] px-2.5 py-0.5 text-xs font-bold text-white tabular-nums">
              {unpaidReceivablesCount}
            </span>
          )}
        </button>
      </div>

      {activeTab === "TAGIHAN" ? (
        <TagihanSection />
      ) : (
      <>
      {/* Header Ringkas + Tombol "+ Isi Formulir Manual" */}
      <section className="clay-card flex flex-col justify-between gap-3 p-5 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-lg font-bold text-[#1E2438] sm:text-xl">
            Catat Penjualan &amp; Belanja Harian
          </h2>
          <p className="mt-1 text-sm font-medium text-[#6E7791]">
            Bisa langsung ketik seperti catatan biasa di bawah, atau klik tombol isi formulir manual.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsAddModalOpen(true)}
          className="clay-button-primary inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold"
        >
          <Plus className="h-4 w-4" />
          <span>Isi Formulir Manual</span>
        </button>
      </section>

      {/* Cara Cepat: Tulis Seperti Catatan Biasa (Ramah Pengguna Berumur) */}
      <section className="clay-card p-5">
        <div className="flex flex-col gap-1">
          <h3 className="text-base font-bold text-clay-ink">
            Cara Cepat: Tulis Seperti Catatan Biasa
          </h3>
          <p className="text-sm font-medium text-clay-muted">
            Tulis jualan atau belanja hari ini dengan kalimat sehari-hari, nanti potongan GoFood/Grab/Shopee dan sisa DP langsung dihitungkan.
          </p>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleAnalyzeNote();
          }}
          className="mt-3.5 space-y-3"
        >
          <textarea
            rows={2}
            value={rawNote}
            onChange={(e) => setRawNote(e.target.value)}
            placeholder="Contoh: Beli telur 5 kg 170rb, atau GoFood laku 15 nasi goreng..."
            className="clay-inset w-full p-3.5 text-sm font-medium text-clay-ink sm:text-base"
          />

          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold text-clay-muted">Coba contoh:</span>
              {QUICK_EXAMPLES.map((example, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    setRawNote(example);
                    handleAnalyzeNote(example);
                  }}
                  className="clay-button-secondary rounded-full px-3 py-1.5 text-xs font-semibold text-clay-ink"
                >
                  {example.length > 34 ? `${example.slice(0, 34)}...` : example}
                </button>
              ))}
            </div>

            <button
              type="submit"
              disabled={!rawNote.trim() || isParsing}
              className="clay-button-primary min-h-[44px] shrink-0 px-5 py-2.5 text-sm font-bold"
            >
              <Sparkles className="h-4 w-4" />
              <span>{isParsing ? "Sedang Menghitung..." : "Bantu Hitung Otomatis"}</span>
            </button>
          </div>
        </form>
      </section>

      {/* Pop-up Modal Form Tambah Pesanan / Transaksi */}
      {isAddModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Tambah Pesanan atau Transaksi"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-[2px]"
          onClick={() => setIsAddModalOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-slate-200 bg-white p-5 shadow-[0_28px_70px_-14px_rgba(15,23,42,0.32)] sm:p-6"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-lg font-bold text-[#1E3A5F]">
                  Tambah Pesanan / Transaksi
                </h3>
                <p className="mt-0.5 text-xs font-medium text-slate-500">
                  Komisi aplikasi GoFood, GrabFood, dan ShopeeFood otomatis terhitung.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsAddModalOpen(false)}
                aria-label="Tutup pop-up"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSaveManualForm} className="mt-5 space-y-4">
            {/* Pilih Jenis Transaksi: Uang Masuk vs Uang Keluar */}
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setFormType("PEMASUKAN");
                  setMenuDropdownOpen(false);
                }}
                className={`flex items-center justify-center gap-2 rounded-2xl border px-4 py-3 text-xs font-bold transition sm:text-sm ${
                  formType === "PEMASUKAN"
                    ? "border-[#15803D] bg-[#DCFCE7] text-[#15803D] shadow-sm"
                    : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                }`}
              >
                <ArrowUpRight className="h-4 w-4" />
                <span>Uang Masuk (Penjualan)</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setFormType("PENGELUARAN");
                  setFormChannel("LANGSUNG");
                  setFormIsDp(false);
                  setSelectedMenuId("");
                  setMenuDropdownOpen(false);
                  setFormTitle("");
                  setFormGross("");
                }}
                className={`flex items-center justify-center gap-2 rounded-2xl border px-4 py-3 text-xs font-bold transition sm:text-sm ${
                  formType === "PENGELUARAN"
                    ? "border-[#DC2626] bg-[#FEE2E2] text-[#DC2626] shadow-sm"
                    : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                }`}
              >
                <ArrowDownRight className="h-4 w-4" />
                <span>Uang Keluar (Belanja)</span>
              </button>
            </div>

            {/* Pilih Menu Cepat (Opsional) + Keterangan Penjualan untuk Uang Masuk, atau Input Teks untuk Uang Keluar */}
            {formType === "PEMASUKAN" ? (
              <div className="space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-12">
                  <div className="relative sm:col-span-8">
                    <label className="mb-1.5 block text-xs font-bold text-clay-ink">
                      Pilih Menu Cepat (Opsional)
                    </label>
                    <button
                      type="button"
                      onClick={() => setMenuDropdownOpen((v) => !v)}
                      className="clay-inset flex w-full items-center justify-between gap-2 px-3.5 py-2.5 text-left text-sm font-medium text-clay-ink"
                    >
                      <span className={selectedMenu ? "truncate text-clay-ink" : "truncate text-slate-400"}>
                        {selectedMenu
                          ? `${selectedMenu.name} (${formatRupiah(getMenuPriceForChannel(selectedMenu, formChannel))})`
                          : "Pilih menu agar harga otomatis terisi..."}
                      </span>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-slate-400 transition-transform ${
                          menuDropdownOpen ? "rotate-180" : ""
                        }`}
                      />
                    </button>

                    {menuDropdownOpen && (
                      <div className="absolute left-0 right-0 top-[calc(100%+6px)] z-30 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_18px_40px_-10px_rgba(15,23,42,0.22)]">
                        {/* Kotak Pencarian di Dalam Dropdown */}
                        <div className="border-b border-slate-100 p-2">
                          <div className="relative">
                            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                            <input
                              type="text"
                              autoFocus
                              value={menuSearch}
                              onChange={(e) => setMenuSearch(e.target.value)}
                              placeholder="Cari nama menu..."
                              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-8 pr-3 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:border-[#0D9488] focus:bg-white focus:outline-none"
                            />
                          </div>
                        </div>

                        {/* Daftar Menu Hasil Pencarian */}
                        <div className="max-h-52 overflow-y-auto p-1.5">
                          {filteredMenus.length > 0 ? (
                            filteredMenus.map((m) => {
                              const price = getMenuPriceForChannel(m, formChannel);
                              const active = m.id === selectedMenuId;
                              return (
                                <button
                                  key={m.id}
                                  type="button"
                                  onClick={() => {
                                    setSelectedMenuId(m.id);
                                    syncMenuToForm(m, formQty, formChannel);
                                    setMenuDropdownOpen(false);
                                    setMenuSearch("");
                                  }}
                                  className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-left text-sm transition ${
                                    active
                                      ? "bg-[#CCFBF1] font-bold text-[#0F766E]"
                                      : "text-slate-700 hover:bg-slate-100"
                                  }`}
                                >
                                  <div className="min-w-0">
                                    <p className="truncate font-bold">{m.name}</p>
                                    {m.category && (
                                      <p className="truncate text-xs text-slate-400">
                                        {m.category}
                                      </p>
                                    )}
                                  </div>
                                  <span className="shrink-0 font-bold tabular-nums text-[#1E3A5F]">
                                    {formatRupiah(price)}
                                  </span>
                                </button>
                              );
                            })
                          ) : (
                            <p className="px-3 py-4 text-center text-xs text-slate-400">
                              Menu tidak ditemukan.
                            </p>
                          )}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="sm:col-span-4">
                    <label
                      htmlFor="trx-qty"
                      className="mb-1.5 block text-xs font-bold text-clay-ink"
                    >
                      Jumlah Porsi
                    </label>
                    <input
                      id="trx-qty"
                      type="number"
                      min={1}
                      value={formQty}
                      onChange={(e) => {
                        const nextQty = e.target.value;
                        setFormQty(nextQty);
                        if (selectedMenu) {
                          syncMenuToForm(selectedMenu, nextQty, formChannel);
                        }
                      }}
                      className="clay-inset w-full px-3.5 py-2.5 text-sm font-bold tabular-nums text-clay-ink"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="trx-income-title"
                    className="mb-1.5 block text-xs font-bold text-clay-ink"
                  >
                    Nama / Keterangan Penjualan
                  </label>
                  <input
                    id="trx-income-title"
                    type="text"
                    required
                    value={formTitle}
                    onChange={(e) => setFormTitle(e.target.value)}
                    placeholder="Contoh: Penjualan Warung Siang / Pesanan Nasi Kotak Bu Sari"
                    className="clay-inset w-full px-3.5 py-2.5 text-sm font-medium text-clay-ink"
                  />
                </div>
              </div>
            ) : (
              <div>
                <label
                  htmlFor="trx-title"
                  className="mb-1.5 block text-xs font-bold text-clay-ink"
                >
                  Keterangan Pengeluaran
                </label>
                <input
                  id="trx-title"
                  type="text"
                  required
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  placeholder="Contoh: Belanja Telur 5 kg di Pasar"
                  className="clay-inset w-full px-3.5 py-2.5 text-sm font-medium text-clay-ink"
                />
              </div>
            )}

            {/* Nominal & Tanggal (2 Kolom Sejajar Lega) */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="trx-gross"
                  className="mb-1.5 block text-xs font-bold text-clay-ink"
                >
                  Nominal (Rp)
                </label>
                <input
                  id="trx-gross"
                  type="number"
                  min={1}
                  required
                  value={formGross}
                  onChange={(e) => setFormGross(e.target.value)}
                  placeholder="Contoh: 250000"
                  className="clay-inset w-full px-3.5 py-2.5 text-sm font-bold tabular-nums text-clay-ink"
                />
              </div>

              <div>
                <label
                  htmlFor="trx-date"
                  className="mb-1.5 block text-xs font-bold text-clay-ink"
                >
                  Tanggal
                </label>
                <input
                  id="trx-date"
                  type="date"
                  required
                  value={formDate}
                  onChange={(e) => setFormDate(e.target.value)}
                  className="clay-inset w-full px-3.5 py-2.5 text-sm font-medium text-clay-ink"
                />
              </div>
            </div>

            {/* Terjual Lewat Mana? (Hanya untuk Uang Masuk) */}
            {formType === "PEMASUKAN" && (
              <div>
                <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold text-clay-ink">
                    Terjual Lewat Mana?
                  </span>
                  {formIsDp && (
                    <span className="text-xs font-medium text-slate-500">
                      Pembayaran DP hanya untuk pesanan langsung di warung
                    </span>
                  )}
                </div>
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                  {CHANNELS.map((ch) => {
                    const isDisabled = formIsDp && ch !== "LANGSUNG";
                    return (
                      <button
                        key={ch}
                        type="button"
                        disabled={isDisabled}
                        onClick={() => {
                          if (isDisabled) return;
                          setFormChannel(ch);
                          if (selectedMenu) {
                            syncMenuToForm(selectedMenu, formQty, ch);
                          }
                        }}
                        className={`min-h-[42px] rounded-xl border px-3 py-2.5 text-xs font-bold transition sm:text-sm ${
                          formChannel === ch
                            ? "border-[#0D9488] bg-[#CCFBF1] text-[#0F766E]"
                            : isDisabled
                            ? "cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400 opacity-60"
                            : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                        }`}
                      >
                        {CHANNEL_LABELS[ch] || ch}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Catatan Tambahan (Full Width) */}
            <div>
              <label
                htmlFor="trx-notes"
                className="mb-1.5 block text-xs font-bold text-clay-ink"
              >
                Catatan Tambahan (Opsional)
              </label>
              <input
                id="trx-notes"
                type="text"
                value={formNotes}
                onChange={(e) => setFormNotes(e.target.value)}
                placeholder="Contoh: Pesanan makan siang kantor / beli di pasar pagi"
                className="clay-inset w-full px-3.5 py-2.5 text-sm font-medium text-clay-ink"
              />
            </div>

            {/* Opsi Belum Lunas / DP (hanya untuk Uang Masuk) */}
            {formType === "PEMASUKAN" && (
              <div className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-4">
                <label className="flex cursor-pointer items-center gap-2.5 text-xs font-bold text-[#1E3A5F] select-none sm:text-sm">
                  <input
                    type="checkbox"
                    checked={formIsDp}
                    onChange={(e) => {
                      const checked = e.target.checked;
                      setFormIsDp(checked);
                      if (checked && formChannel !== "LANGSUNG") {
                        setFormChannel("LANGSUNG");
                        if (selectedMenu) {
                          syncMenuToForm(selectedMenu, formQty, "LANGSUNG");
                        }
                      }
                    }}
                    className="h-4 w-4 rounded border-slate-300 accent-[#1E3A5F]"
                  />
                  <span>Baru bayar sebagian (DP / Belum Lunas) — otomatis masuk ke Tagihan</span>
                </label>

                {formIsDp && (
                  <div className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="trx-customer-name"
                        className="mb-1 block text-xs font-bold text-clay-ink"
                      >
                        Nama Pelanggan
                      </label>
                      <input
                        id="trx-customer-name"
                        type="text"
                        required={formIsDp}
                        value={formCustomerName}
                        onChange={(e) => setFormCustomerName(e.target.value)}
                        placeholder="Contoh: Bu Sari"
                        className="clay-inset w-full px-3 py-2 text-sm font-medium text-clay-ink"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="trx-customer-phone"
                        className="mb-1 block text-xs font-bold text-clay-ink"
                      >
                        No. WhatsApp (Opsional)
                      </label>
                      <input
                        id="trx-customer-phone"
                        type="tel"
                        value={formCustomerPhone}
                        onChange={(e) => setFormCustomerPhone(e.target.value)}
                        placeholder="Contoh: 081234567890"
                        className="clay-inset w-full px-3 py-2 text-sm font-medium text-clay-ink"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="trx-dp-paid"
                        className="mb-1 block text-xs font-bold text-clay-ink"
                      >
                        Sudah Dibayar / DP (Rp)
                      </label>
                      <input
                        id="trx-dp-paid"
                        type="number"
                        min={0}
                        max={Math.max(0, formQuote.grossAmount - 1)}
                        required={formIsDp}
                        value={formPaidAmount}
                        onChange={(e) => setFormPaidAmount(e.target.value)}
                        placeholder="Contoh: 500000"
                        className="clay-inset w-full px-3 py-2 text-sm font-bold tabular-nums text-clay-ink"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="trx-due-date"
                        className="mb-1 block text-xs font-bold text-clay-ink"
                      >
                        Jatuh Tempo Pelunasan
                      </label>
                      <input
                        id="trx-due-date"
                        type="date"
                        value={formDueDate}
                        onChange={(e) => setFormDueDate(e.target.value)}
                        className="clay-inset w-full px-3 py-2 text-sm font-medium text-clay-ink"
                      />
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Ringkasan Otomatis Komisi Aplikasi & Tombol Simpan */}
            <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-[#F8FAFC] p-4 sm:flex-row sm:items-center">
              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 tabular-nums">
                <div>
                  <span className="block text-xs font-medium text-slate-500">
                    {formType === "PEMASUKAN"
                      ? formIsDp
                        ? "Uang DP Diterima"
                        : "Uang Bersih Diterima"
                      : "Total Pengeluaran"}
                  </span>
                  <span
                    className={`text-xl font-bold ${
                      formType === "PEMASUKAN" ? "text-[#15803D]" : "text-[#DC2626]"
                    }`}
                  >
                    {formatRupiah(formQuote.netAmount)}
                  </span>
                </div>
                {formIsDp && formQuote.remainingAmount > 0 && (
                  <div>
                    <span className="block text-xs font-medium text-slate-500">
                      Sisa Tagihan
                    </span>
                    <span className="text-base font-bold text-[#B45309]">
                      {formatRupiah(formQuote.remainingAmount)}
                    </span>
                  </div>
                )}
                {formQuote.commissionCut > 0 && (
                  <div>
                    <span className="block text-xs font-medium text-slate-500">
                      Komisi ({formChannel})
                    </span>
                    <span className="text-sm font-bold text-[#B45309]">
                      -{formatRupiah(formQuote.commissionCut)}
                    </span>
                  </div>
                )}
              </div>

              <div className="flex shrink-0 items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="clay-button-secondary whitespace-nowrap px-4 py-2.5 text-xs font-bold sm:text-sm"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={
                    !formTitle.trim() ||
                    formQuote.grossAmount <= 0 ||
                    (formType === "PEMASUKAN" &&
                      formIsDp &&
                      (!formCustomerName.trim() || formQuote.remainingAmount <= 0)) ||
                    isSavingForm
                  }
                  className="clay-button-primary whitespace-nowrap px-5 py-2.5 text-xs font-bold sm:text-sm"
                >
                  <Check className="h-4 w-4 shrink-0" />
                  <span>{isSavingForm ? "Menyimpan..." : "Simpan Transaksi"}</span>
                </button>
              </div>
            </div>
            </form>
          </div>
        </div>
      )}

      {/* Indikator Sedang Menghitung */}
      {isParsing && (
        <div className="clay-card flex items-center gap-3 p-4">
          <div className="flex gap-1.5">
            <span className="h-2.5 w-2.5 animate-bounce rounded-full bg-clay-indigo [animation-delay:-0.25s]" />
            <span className="h-2.5 w-2.5 animate-bounce rounded-full bg-clay-indigo [animation-delay:-0.12s]" />
            <span className="h-2.5 w-2.5 animate-bounce rounded-full bg-clay-indigo" />
          </div>
          <span className="text-sm font-bold text-clay-ink">
            Sedang menghitung potongan aplikasi dan merapikan catatan Bapak/Ibu...
          </span>
        </div>
      )}

      {/* Kartu Pemeriksaan Pemilik Usaha sebelum Disimpan */}
      {drafts.length > 0 && (
        <section className="clay-card border-2 border-clay-indigo/20 p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="rounded-full bg-clay-amberSoft px-3 py-1 text-xs font-extrabold text-clay-amberDark">
                MOHON BAPAK/IBU PERIKSA SEBELUM DISIMPAN
              </span>
              <h2 className="mt-2 text-base font-extrabold text-clay-ink sm:text-lg">
                Periksa {drafts.length} Catatan Transaksi Ini
              </h2>
            </div>

            {drafts.length > 1 && (
              <ClickSpark sparkColor="#22C55E">
                <button
                  type="button"
                  onClick={handleApproveAllDrafts}
                  className="clay-button-mint min-h-[42px] px-4 py-2 text-xs sm:text-sm"
                >
                  <Check className="h-4 w-4" />
                  Simpan Semua ({drafts.length})
                </button>
              </ClickSpark>
            )}
          </div>

          <div className="mt-4 space-y-3.5">
            {drafts.map((draft) => (
              <div
                key={draft.draftId}
                className="clay-card-sm bg-[#F8F9FF] p-4"
              >
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-xs font-bold text-clay-muted">
                      Keterangan Transaksi
                    </label>
                    <input
                      type="text"
                      value={draft.title}
                      onChange={(e) =>
                        handleDraftChange(draft.draftId, "title", e.target.value)
                      }
                      className="clay-inset w-full px-3 py-2.5 text-sm font-bold text-clay-ink"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-bold text-clay-muted">
                      Jenis Catatan
                    </label>
                    <select
                      value={draft.type}
                      onChange={(e) =>
                        handleDraftChange(draft.draftId, "type", e.target.value)
                      }
                      className="clay-inset w-full px-3 py-2.5 text-sm font-bold text-clay-ink"
                    >
                      <option value="PEMASUKAN">Uang Masuk</option>
                      <option value="PENGELUARAN">Uang Keluar</option>
                    </select>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-bold text-clay-muted">
                      Terjual Lewat Mana?
                    </label>
                    <select
                      value={draft.channel}
                      disabled={draft.type === "PENGELUARAN"}
                      onChange={(e) =>
                        handleDraftChange(
                          draft.draftId,
                          "channel",
                          e.target.value
                        )
                      }
                      className="clay-inset w-full px-3 py-2.5 text-sm font-bold text-clay-ink disabled:opacity-60"
                    >
                      {CHANNELS.map((ch) => (
                        <option key={ch} value={ch}>
                          {CHANNEL_LABELS[ch] || ch}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-bold text-clay-muted">
                      Nominal Total (Rp)
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="500"
                      value={draft.grossAmount}
                      onChange={(e) =>
                        handleDraftChange(
                          draft.draftId,
                          "grossAmount",
                          e.target.value
                        )
                      }
                      className="clay-inset w-full px-3 py-2.5 text-sm font-extrabold tabular-nums text-clay-ink"
                    />
                  </div>
                </div>

                {/* Ringkasan Potongan Komisi Otomatis & Uang Bersih */}
                <div className="mt-3 flex flex-col justify-between gap-3 rounded-2xl border border-white/10 bg-slate-900/55 p-3.5 sm:flex-row sm:items-center">
                  <div className="flex flex-wrap items-center gap-4 text-xs tabular-nums sm:text-sm">
                    <div>
                      <span className="block text-xs font-bold text-clay-muted">
                        Potongan Aplikasi (Otomatis)
                      </span>
                      <span className="font-extrabold text-clay-amberDark">
                        {formatRupiah(draft.commissionCut)}
                      </span>
                    </div>

                    <div>
                      <span className="block text-xs font-bold text-clay-muted">
                        {draft.type === "PENGELUARAN"
                          ? "Uang Keluar"
                          : "Uang Bersih Diterima"}
                      </span>
                      <span
                        className={`text-base font-extrabold ${
                          draft.type === "PENGELUARAN"
                            ? "text-clay-coralDark"
                            : "text-clay-mintDark"
                        }`}
                      >
                        {formatRupiah(draft.netAmount)}
                      </span>
                    </div>

                    {draft.newReceivable && (
                      <span className="rounded-xl bg-clay-amberSoft px-3 py-1.5 text-xs font-bold text-clay-amberDark">
                        + Sisa belum lunas {formatRupiah(draft.newReceivable.remainingAmount)} otomatis masuk ke daftar Tagihan
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2 self-end sm:self-center">
                    <button
                      type="button"
                      onClick={() =>
                        setDrafts((prev) =>
                          prev.filter((x) => x.draftId !== draft.draftId)
                        )
                      }
                      className="clay-button-secondary min-h-[40px] px-3.5 py-2 text-xs text-clay-coralDark sm:text-sm"
                    >
                      Batal
                    </button>
                    <ClickSpark sparkColor="#22C55E">
                      <button
                        type="button"
                        onClick={() => handleApproveDraft(draft)}
                        className="clay-button-mint min-h-[40px] px-4 py-2 text-xs sm:text-sm"
                      >
                        <Check className="h-4 w-4" />
                        Simpan Catatan
                      </button>
                    </ClickSpark>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Daftar Riwayat Transaksi + Saringan */}
      <section className="clay-card p-5">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-base font-extrabold text-clay-ink sm:text-lg">
              Riwayat Catatan ({filteredTransactions.length})
            </h2>
            <p className="text-xs font-medium text-clay-muted sm:text-sm">
              Pilih saringan untuk melihat penjualan warung, GoFood/Grab/Shopee, atau belanja saja.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1.5">
              <Filter className="h-4 w-4 text-clay-muted" />
              <select
                aria-label="Saring Sumber Penjualan"
                value={filterChannel}
                onChange={(e) => setFilterChannel(e.target.value)}
                className="clay-inset px-3 py-2 text-xs font-bold text-clay-ink sm:text-sm"
              >
                <option value="SEMUA">Semua Sumber</option>
                {CHANNELS.map((ch) => (
                  <option key={ch} value={ch}>
                    {CHANNEL_LABELS[ch] || ch}
                  </option>
                ))}
              </select>
            </div>

            <select
              aria-label="Saring Jenis Catatan"
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="clay-inset px-3 py-2 text-xs font-bold text-clay-ink sm:text-sm"
            >
              <option value="SEMUA">Semua Jenis</option>
              <option value="PEMASUKAN">Uang Masuk</option>
              <option value="PENGELUARAN">Uang Keluar</option>
            </select>
          </div>
        </div>

        <div className="mt-4">
          <TransactionHistoryList
            items={filteredTransactions}
            onEdit={handleOpenEdit}
            onDelete={deleteTransaction}
          />
        </div>
      </section>

      {/* Modal Ubah Transaksi (Selaras dengan Pop-up Tambah Pesanan / Transaksi) */}
      {editingTrx && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Ubah Catatan Transaksi"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-[2px]"
          onClick={() => {
            setEditingTrx(null);
            setEditMenuDropdownOpen(false);
            setEditMenuSearch("");
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-slate-200 bg-white p-5 shadow-[0_28px_70px_-14px_rgba(15,23,42,0.32)] sm:p-6"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-lg font-bold text-[#1E3A5F]">
                    {editingTrx.type === "PEMASUKAN"
                      ? "Ubah Uang Masuk (Penjualan)"
                      : "Ubah Uang Keluar (Belanja)"}
                  </h3>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                      editingTrx.type === "PEMASUKAN"
                        ? "bg-[#DCFCE7] text-[#15803D]"
                        : "bg-[#FEE2E2] text-[#DC2626]"
                    }`}
                  >
                    {editingTrx.type === "PEMASUKAN" ? (
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    ) : (
                      <ArrowDownRight className="h-3.5 w-3.5" />
                    )}
                    {editingTrx.type === "PEMASUKAN" ? "Uang Masuk" : "Uang Keluar"}
                  </span>
                </div>
                <p className="mt-0.5 text-xs font-medium text-slate-500">
                  {editingTrx.type === "PEMASUKAN"
                    ? "Komisi aplikasi GoFood, GrabFood, dan ShopeeFood otomatis dihitung ulang."
                    : "Perbarui rincian pengeluaran atau belanja bahan."}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setEditingTrx(null);
                  setEditMenuDropdownOpen(false);
                  setEditMenuSearch("");
                }}
                aria-label="Tutup pop-up"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (
                  editingTrx.type === "PEMASUKAN" &&
                  editIsDp &&
                  (!editCustomerName.trim() || editDpSummary.remaining <= 0)
                ) {
                  return;
                }
                const payload = { ...editingTrx };
                if (editingTrx.type === "PEMASUKAN") {
                  if (editIsDp && editDpSummary.remaining > 0) {
                    payload.receivedAmount = editDpSummary.paid;
                    payload.newReceivable = {
                      customerName: editCustomerName.trim(),
                      customerType: "BARU",
                      phone: editCustomerPhone.trim(),
                      orderDescription: (editingTrx.title || "").trim(),
                      totalAmount: editDpSummary.gross,
                      paidAmount: editDpSummary.paid,
                      remainingAmount: editDpSummary.remaining,
                      dueDate: editDueDate || defaultDueStr,
                    };
                  } else {
                    payload.receivedAmount = editDpSummary.gross;
                    payload.newReceivable = null;
                  }
                }
                await updateTransaction(editingTrx.id, payload);
                setEditingTrx(null);
                setEditMenuDropdownOpen(false);
                setEditMenuSearch("");
                setEditIsDp(false);
              }}
              className="mt-5 space-y-4"
            >
              {/* Pilih Menu (Dropdown + Pencarian) untuk Uang Masuk atau Keterangan Teks */}
              {editingTrx.type === "PEMASUKAN" ? (
                <div className="space-y-3">
                  <div className="relative">
                    <label className="mb-1.5 block text-xs font-bold text-clay-ink">
                      Ganti dari Daftar Menu (Opsional)
                    </label>
                    <button
                      type="button"
                      onClick={() => setEditMenuDropdownOpen((v) => !v)}
                      className="clay-inset flex w-full items-center justify-between gap-2 px-3.5 py-2.5 text-left text-sm font-medium text-clay-ink"
                    >
                      <span className="truncate text-clay-ink">
                        {editingTrx.title || "Pilih menu dari daftar..."}
                      </span>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-slate-400 transition-transform ${
                          editMenuDropdownOpen ? "rotate-180" : ""
                        }`}
                      />
                    </button>

                    {editMenuDropdownOpen && (
                      <div className="absolute left-0 right-0 top-[calc(100%+6px)] z-30 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_18px_40px_-10px_rgba(15,23,42,0.22)]">
                        <div className="border-b border-slate-100 p-2">
                          <div className="relative">
                            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                            <input
                              type="text"
                              autoFocus
                              value={editMenuSearch}
                              onChange={(e) => setEditMenuSearch(e.target.value)}
                              placeholder="Cari nama menu..."
                              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-8 pr-3 text-xs font-medium text-slate-900 placeholder:text-slate-400 focus:border-[#0D9488] focus:bg-white focus:outline-none"
                            />
                          </div>
                        </div>
                        <div className="max-h-52 overflow-y-auto p-1.5">
                          {filteredEditMenus.length > 0 ? (
                            filteredEditMenus.map((m) => {
                              const price = getMenuPriceForChannel(
                                m,
                                editingTrx.channel
                              );
                              return (
                                <button
                                  key={m.id}
                                  type="button"
                                  onClick={() => {
                                    handleEditingTransactionChange({
                                      title: `Penjualan ${m.name}`,
                                      grossAmount: price,
                                    });
                                    setEditMenuDropdownOpen(false);
                                    setEditMenuSearch("");
                                  }}
                                  className="flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-xs text-slate-700 transition hover:bg-slate-100"
                                >
                                  <div className="min-w-0">
                                    <p className="truncate font-bold">{m.name}</p>
                                    {m.category && (
                                      <p className="truncate text-[11px] text-slate-400">
                                        {m.category}
                                      </p>
                                    )}
                                  </div>
                                  <span className="shrink-0 font-bold tabular-nums text-[#1E3A5F]">
                                    {formatRupiah(price)}
                                  </span>
                                </button>
                              );
                            })
                          ) : (
                            <p className="px-3 py-4 text-center text-xs text-slate-400">
                              Menu tidak ditemukan.
                            </p>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div>
                  <label className="mb-1.5 block text-xs font-bold text-clay-ink">
                    Keterangan Pengeluaran
                  </label>
                  <input
                    type="text"
                    required
                    value={editingTrx.title}
                    onChange={(e) =>
                      setEditingTrx({ ...editingTrx, title: e.target.value })
                    }
                    className="clay-inset w-full px-3.5 py-2.5 text-sm font-medium text-clay-ink"
                  />
                </div>
              )}

              {/* Nominal & Tanggal (2 Kolom Sejajar) */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-bold text-clay-ink">
                    Nominal (Rp)
                  </label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={editingTrx.grossAmount}
                    onChange={(e) => {
                      handleEditingTransactionChange({
                        grossAmount: Number(e.target.value) || 0,
                      });
                    }}
                    className="clay-inset w-full px-3.5 py-2.5 text-sm font-bold tabular-nums text-clay-ink"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-bold text-clay-ink">
                    Tanggal
                  </label>
                  <input
                    type="date"
                    required
                    value={(editingTrx.date || todayStr).slice(0, 10)}
                    onChange={(e) =>
                      setEditingTrx({ ...editingTrx, date: e.target.value })
                    }
                    className="clay-inset w-full px-3.5 py-2.5 text-sm font-medium text-clay-ink"
                  />
                </div>
              </div>

              {/* Kanal Penjualan (4 Tombol Lega — Hanya untuk Uang Masuk) */}
              {editingTrx.type === "PEMASUKAN" && (
                <div>
                  <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold text-clay-ink">
                      Kanal Penjualan
                    </span>
                    {editIsDp && (
                      <span className="text-[11px] font-medium text-slate-500">
                        Pembayaran DP hanya berlaku untuk pesanan Langsung
                      </span>
                    )}
                  </div>
                  <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                    {CHANNELS.map((ch) => {
                      const isDisabled = editIsDp && ch !== "LANGSUNG";
                      return (
                        <button
                          key={ch}
                          type="button"
                          disabled={isDisabled}
                          onClick={() => {
                            if (isDisabled) return;
                            handleEditingTransactionChange({ channel: ch });
                          }}
                          className={`rounded-xl border px-3 py-2.5 text-xs font-bold transition ${
                            editingTrx.channel === ch
                              ? "border-[#0D9488] bg-[#CCFBF1] text-[#0F766E]"
                              : isDisabled
                              ? "cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400 opacity-60"
                              : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                          }`}
                        >
                          {ch === "LANGSUNG"
                            ? "Langsung"
                            : ch === "GOFOOD"
                            ? "GoFood"
                            : ch === "GRABFOOD"
                            ? "GrabFood"
                            : "ShopeeFood"}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Catatan Tambahan */}
              <div>
                <label className="mb-1.5 block text-xs font-bold text-clay-ink">
                  Catatan Tambahan (Opsional)
                </label>
                <input
                  type="text"
                  value={editingTrx.notes || ""}
                  onChange={(e) =>
                    setEditingTrx({ ...editingTrx, notes: e.target.value })
                  }
                  placeholder="Contoh: Pesanan makan siang kantor / beli di pasar pagi"
                  className="clay-inset w-full px-3.5 py-2.5 text-sm font-medium text-clay-ink"
                />
              </div>

              {/* Opsi Belum Lunas / DP (hanya untuk Uang Masuk) */}
              {editingTrx.type === "PEMASUKAN" && (
                <div className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-4">
                  <label className="flex cursor-pointer items-center gap-2.5 text-xs font-bold text-[#1E3A5F] select-none sm:text-sm">
                    <input
                      type="checkbox"
                      checked={editIsDp}
                      onChange={(e) => {
                        const checked = e.target.checked;
                        setEditIsDp(checked);
                        const nextReceived = checked
                          ? Math.min(
                              Math.max(0, Math.round(Number(editingTrx.grossAmount) || 0)),
                              Math.max(0, Math.round(Number(editPaidAmount) || 0))
                            )
                          : Math.max(0, Math.round(Number(editingTrx.grossAmount) || 0));
                        handleEditingTransactionChange({
                          ...(checked ? { channel: "LANGSUNG" } : {}),
                          receivedAmount: nextReceived,
                        });
                      }}
                      className="h-4 w-4 rounded border-slate-300 accent-[#1E3A5F]"
                    />
                    <span>
                      Baru bayar sebagian (DP / Belum Lunas) — otomatis masuk ke Tagihan
                    </span>
                  </label>

                  {editIsDp && (
                    <div className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="edit-trx-customer-name"
                          className="mb-1 block text-xs font-bold text-clay-ink"
                        >
                          Nama Pelanggan
                        </label>
                        <input
                          id="edit-trx-customer-name"
                          type="text"
                          required={editIsDp}
                          value={editCustomerName}
                          onChange={(e) => setEditCustomerName(e.target.value)}
                          placeholder="Contoh: Bu Sari"
                          className="clay-inset w-full px-3 py-2 text-sm font-medium text-clay-ink"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="edit-trx-customer-phone"
                          className="mb-1 block text-xs font-bold text-clay-ink"
                        >
                          No. WhatsApp (Opsional)
                        </label>
                        <input
                          id="edit-trx-customer-phone"
                          type="tel"
                          value={editCustomerPhone}
                          onChange={(e) => setEditCustomerPhone(e.target.value)}
                          placeholder="Contoh: 081234567890"
                          className="clay-inset w-full px-3 py-2 text-sm font-medium text-clay-ink"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="edit-trx-dp-paid"
                          className="mb-1 block text-xs font-bold text-clay-ink"
                        >
                          Sudah Dibayar / DP (Rp)
                        </label>
                        <input
                          id="edit-trx-dp-paid"
                          type="number"
                          min={0}
                          max={Math.max(0, editDpSummary.gross - 1)}
                          required={editIsDp}
                          value={editPaidAmount}
                          onChange={(e) => {
                            const val = e.target.value;
                            setEditPaidAmount(val);
                            const paidNum = Math.min(
                              editDpSummary.gross,
                              Math.max(0, Math.round(Number(val) || 0))
                            );
                            handleEditingTransactionChange({
                              receivedAmount: paidNum,
                            });
                          }}
                          placeholder="Contoh: 500000"
                          className="clay-inset w-full px-3 py-2 text-sm font-bold tabular-nums text-clay-ink"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="edit-trx-due-date"
                          className="mb-1 block text-xs font-bold text-clay-ink"
                        >
                          Jatuh Tempo Pelunasan
                        </label>
                        <input
                          id="edit-trx-due-date"
                          type="date"
                          value={editDueDate}
                          onChange={(e) => setEditDueDate(e.target.value)}
                          className="clay-inset w-full px-3 py-2 text-sm font-medium text-clay-ink"
                        />
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Ringkasan Otomatis & Tombol Simpan */}
              <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-[#F8FAFC] p-4 sm:flex-row sm:items-center">
                <div className="flex flex-wrap items-center gap-x-6 gap-y-2 tabular-nums">
                  <div>
                    <span className="block text-xs font-medium text-slate-500">
                      {editingTrx.type === "PEMASUKAN"
                        ? editIsDp
                          ? "Uang DP Diterima"
                          : "Uang Bersih Diterima"
                        : "Total Pengeluaran"}
                    </span>
                    <span
                      className={`text-xl font-bold ${
                        editingTrx.type === "PEMASUKAN"
                          ? "text-[#15803D]"
                          : "text-[#DC2626]"
                      }`}
                    >
                      {formatRupiah(editingTrx.netAmount)}
                    </span>
                  </div>
                  {editingTrx.type === "PEMASUKAN" && editIsDp && editDpSummary.remaining > 0 && (
                    <div>
                      <span className="block text-xs font-medium text-slate-500">
                        Sisa Tagihan
                      </span>
                      <span className="text-base font-bold text-[#B45309]">
                        {formatRupiah(editDpSummary.remaining)}
                      </span>
                    </div>
                  )}
                  {editingTrx.commissionCut > 0 && (
                    <div>
                      <span className="block text-xs font-medium text-slate-500">
                        Komisi ({editingTrx.channel})
                      </span>
                      <span className="text-sm font-bold text-[#B45309]">
                        -{formatRupiah(editingTrx.commissionCut)}
                      </span>
                    </div>
                  )}
                </div>

                <div className="flex shrink-0 items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingTrx(null);
                      setEditMenuDropdownOpen(false);
                      setEditMenuSearch("");
                    }}
                    className="clay-button-secondary whitespace-nowrap px-4 py-2.5 text-xs font-bold sm:text-sm"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="clay-button-primary whitespace-nowrap px-5 py-2.5 text-xs font-bold sm:text-sm"
                  >
                    <Check className="h-4 w-4 shrink-0" />
                    <span>Simpan Perubahan</span>
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
      </>
      )}
    </div>
  );
}
