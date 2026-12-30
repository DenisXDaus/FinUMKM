"use client";

import { useMemo, useState } from "react";
import {
  AlertCircle,
  Check,
  Clock,
  Flame,
  Pencil,
  ShieldCheck,
  Store,
  X,
} from "lucide-react";
import { useFinance } from "@/context/FinanceContext";
import BlurText from "@/components/reactbits/BlurText";
import SpotlightCard from "@/components/reactbits/SpotlightCard";
import AnimatedList from "@/components/reactbits/AnimatedList";
import ClickSpark from "@/components/reactbits/ClickSpark";
import { formatRupiah, formatTanggalIndo } from "@/utils/format";

const STATUS_TABS = [
  { id: "MENUNGGU", label: "Perlu Dicek", badgeClass: "bg-clay-amberSoft text-clay-amberDark" },
  { id: "DISETUJUI", label: "Sudah Dipakai", badgeClass: "bg-clay-mintSoft text-clay-mintDark" },
  { id: "DITOLAK", label: "Ditolak", badgeClass: "bg-clay-coralSoft text-clay-coralDark" },
  { id: "KEDALUWARSA", label: "Sudah Lewat", badgeClass: "bg-slate-200 text-clay-muted" },
];

const STATUS_LABEL_MAP = {
  MENUNGGU: "Perlu Dicek",
  DISETUJUI: "Sudah Dipakai",
  DITOLAK: "Ditolak",
  KEDALUWARSA: "Sudah Lewat",
};

export default function PersetujuanHitlPage() {
  const {
    approvals,
    approveProposal,
    rejectProposal,
    selectProposalMenuOption,
    showToast,
  } = useFinance();

  const [activeTab, setActiveTab] = useState("MENUNGGU");
  const [editingId, setEditingId] = useState(null);
  const [editPriceInput, setEditPriceInput] = useState("");
  const [editMenuPriceMap, setEditMenuPriceMap] = useState({});

  const counts = useMemo(() => {
    const map = { MENUNGGU: 0, DISETUJUI: 0, DITOLAK: 0, KEDALUWARSA: 0 };
    approvals.forEach((a) => {
      if (map[a.status] !== undefined) map[a.status] += 1;
    });
    return map;
  }, [approvals]);

  const filtered = useMemo(
    () => approvals.filter((a) => a.status === activeTab),
    [approvals, activeTab]
  );

  return (
    <div className="space-y-5">
      {/* Header Saran Penyesuaian Harga Menu */}
      <section className="clay-card p-5">
        <h2 className="text-lg font-bold text-[#1E2438] sm:text-xl">
          Saran Penyesuaian Harga Menu
        </h2>
        <p className="mt-1 text-sm font-medium text-[#6E7791]">
          Periksa perbandingan harga lama dan harga baru di bawah ini. Tidak ada harga yang berubah sebelum Bapak/Ibu menekan tombol Pakai Saran Ini.
        </p>

        {/* 4 Tab Status */}
        <div className="mt-4 flex flex-wrap gap-2">
          {STATUS_TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex min-h-[42px] items-center gap-2 rounded-2xl px-4 py-2 text-xs font-extrabold transition active:scale-95 sm:text-sm ${
                  isActive
                    ? "clay-button-primary text-white"
                    : "clay-button-secondary text-clay-muted"
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-extrabold tabular-nums ${
                    isActive ? "bg-white text-clay-indigo" : tab.badgeClass
                  }`}
                >
                  {counts[tab.id]}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Daftar Kartu Saran Harga */}
      <AnimatedList
        items={filtered}
        keyExtractor={(item) => item.id}
        className="space-y-4"
        emptyState={
          <div className="clay-card p-8 text-center">
            <p className="text-base font-extrabold text-clay-ink">
              Belum ada saran berstatus {STATUS_LABEL_MAP[activeTab] || activeTab}
            </p>
            <p className="mt-1.5 text-sm font-medium text-clay-muted">
              Pilih tab lain di atas, atau buka halaman Menu &amp; Harga untuk menghitung dampak kenaikan bahan.
            </p>
          </div>
        }
        renderItem={(item) => {
          const isIngredientCard = item.type === "KENAIKAN_BAHAN";
          const isPending = item.status === "MENUNGGU";
          const isEditingThis = editingId === item.id;

          return (
            <SpotlightCard
              spotlightColor={
                isIngredientCard
                  ? "rgba(245, 158, 11, 0.14)"
                  : "rgba(108, 99, 255, 0.14)"
              }
              className="p-5"
            >
              {/* Baris Atas: Jenis & Status */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`clay-pill py-1 text-xs ${
                      isIngredientCard
                        ? "bg-clay-amberSoft text-clay-amberDark"
                        : "bg-clay-indigoSoft text-clay-indigo"
                    }`}
                  >
                    {isIngredientCard ? (
                      <Flame className="h-3.5 w-3.5" />
                    ) : (
                      <Store className="h-3.5 w-3.5" />
                    )}
                    {isIngredientCard
                      ? "Kenaikan Harga Bahan Pokok"
                      : `Harga Khusus ${item.platform || item.channel || "Aplikasi"}`}
                  </span>
                  <span className="flex items-center gap-1 text-xs font-semibold text-clay-muted">
                    <Clock className="h-3.5 w-3.5" />
                    {formatTanggalIndo(item.createdAt)}
                  </span>
                </div>

                <span
                  className={`rounded-full px-3 py-1 text-xs font-extrabold ${
                    item.status === "MENUNGGU"
                      ? "bg-clay-amberSoft text-clay-amberDark"
                      : item.status === "DISETUJUI"
                      ? "bg-clay-mintSoft text-clay-mintDark"
                      : item.status === "DITOLAK"
                      ? "bg-clay-coralSoft text-clay-coralDark"
                      : "bg-slate-200 text-clay-muted"
                  }`}
                >
                  {STATUS_LABEL_MAP[item.status] || item.status}
                </span>
              </div>

              {/* Judul & Alasan */}
              <h2 className="mt-3 text-base font-extrabold text-clay-ink sm:text-lg">
                {item.title}
              </h2>
              <div className="mt-2 flex items-start gap-2.5 rounded-2xl bg-[#F5F7FD] p-3.5 text-sm font-medium text-clay-muted">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-clay-indigo" />
                <span>
                  <strong className="font-bold text-clay-ink">
                    Penyebab:{" "}
                  </strong>
                  {item.triggerReason}
                </span>
              </div>

              {/* Perbandingan Sebelum vs Sesudah */}
              <div className="mt-3.5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="clay-inset p-4">
                  <span className="text-xs font-extrabold uppercase tracking-wider text-clay-muted">
                    Kondisi Saat Ini
                  </span>
                  <p className="mt-1 text-sm font-extrabold text-clay-ink tabular-nums sm:text-base">
                    {item.beforeLabel}
                  </p>
                </div>
                <div className="rounded-2xl border border-clay-mint/30 bg-clay-mintSoft/55 p-4">
                  <span className="text-xs font-extrabold uppercase tracking-wider text-clay-mintDark">
                    Saran Perubahan
                  </span>
                  <p className="mt-1 text-sm font-extrabold text-clay-mintDark tabular-nums sm:text-base">
                    {item.afterLabel}
                  </p>
                </div>
              </div>

              {/* KHUSUS KARTU KENAIKAN HARGA BAHAN: 3 Pilihan Solusi per Menu */}
              {isIngredientCard && item.affectedMenus && (
                <div className="mt-4 space-y-4">
                  {item.affectedMenus.map((am) => {
                    const selectedOptionId =
                      item.selectedOptions?.[am.menuId] || "OPSI_1";

                    return (
                      <div
                        key={am.menuId}
                        className="rounded-2xl border border-slate-200/80 bg-[#F9FAFF] p-4"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <h3 className="text-sm font-extrabold text-clay-ink">
                              Menu Terdampak: {am.menuName}
                            </h3>
                            <p className="text-[11px] font-semibold text-clay-muted tabular-nums">
                              Harga jual saat ini {formatRupiah(am.currentPrice)} • Modal bahan naik{" "}
                              {formatRupiah(am.oldHpp)} →{" "}
                              <span className="font-extrabold text-clay-coralDark">
                                {formatRupiah(am.newHpp)}
                              </span>
                            </p>
                          </div>
                          <span className="rounded-full bg-clay-indigoSoft px-2.5 py-0.5 text-[10px] font-extrabold text-clay-indigo">
                            Pilih 1 dari 3 Solusi
                          </span>
                        </div>

                        {/* 3 Kartu Opsi Solusi */}
                        <div className="mt-3 grid grid-cols-1 gap-2.5 lg:grid-cols-3">
                          {am.options.map((opt) => {
                            const isChosen = selectedOptionId === opt.id;
                            return (
                              <button
                                key={opt.id}
                                type="button"
                                disabled={!isPending}
                                onClick={() =>
                                  selectProposalMenuOption(
                                    item.id,
                                    am.menuId,
                                    opt.id
                                  )
                                }
                                className={`flex flex-col justify-between rounded-2xl border p-3 text-left transition active:scale-[0.98] ${
                                  isChosen
                                    ? "border-emerald-400/50 bg-emerald-500/15 ring-1 ring-emerald-400/30"
                                    : "border-white/10 bg-white/[0.04] hover:bg-white/[0.08]"
                                }`}
                              >
                                <div>
                                  <div className="flex items-center justify-between gap-1">
                                    <span
                                      className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                                        isChosen
                                          ? "bg-blue-500/20 text-blue-300 ring-1 ring-blue-400/45"
                                          : "bg-white/10 text-stone-300"
                                      }`}
                                    >
                                      {opt.badge}
                                    </span>
                                    {isChosen && (
                                      <Check className="h-4 w-4 text-blue-300" />
                                    )}
                                  </div>

                                  <p className="mt-2 text-xs font-semibold text-stone-100">
                                    {opt.title}
                                  </p>
                                  <p className="mt-1 text-[11px] font-normal leading-relaxed text-stone-400">
                                    {opt.summary}
                                  </p>
                                </div>

                                <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-2 text-[11px] font-semibold tabular-nums">
                                  <span className="text-stone-400">
                                    Untung Baru:
                                  </span>
                                  <span className="text-emerald-400">
                                    {formatRupiah(opt.newMarginRp)} ({opt.newMarginPct}%)
                                  </span>
                                </div>
                              </button>
                            );
                          })}
                        </div>

                        {/* Input Edit Harga Kustom bila mode Edit aktif pada Opsi 1 */}
                        {isEditingThis && selectedOptionId === "OPSI_1" && (
                          <div className="mt-3 flex flex-wrap items-center gap-2 rounded-xl bg-white p-2.5">
                            <span className="text-xs font-bold text-clay-ink">
                              Ubah harga baru {am.menuName} (Rp):
                            </span>
                            <input
                              type="number"
                              step="500"
                              value={
                                editMenuPriceMap[am.menuId] ??
                                am.options[0].newPrice
                              }
                              onChange={(e) =>
                                setEditMenuPriceMap({
                                  ...editMenuPriceMap,
                                  [am.menuId]: e.target.value,
                                })
                              }
                              className="clay-inset w-36 px-3 py-1.5 text-xs font-extrabold tabular-nums"
                            />
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Mode Edit Inline untuk Kartu Harga Aplikasi */}
              {!isIngredientCard && isEditingThis && isPending && (
                <div className="mt-3.5 flex flex-wrap items-center gap-2.5 rounded-2xl bg-[#F5F7FD] p-3.5">
                  <label className="text-sm font-extrabold text-clay-ink">
                    Atur Harga Baru Sendiri (Rp):
                  </label>
                  <input
                    type="number"
                    min="500"
                    step="500"
                    value={editPriceInput}
                    onChange={(e) => setEditPriceInput(e.target.value)}
                    className="clay-inset w-40 px-3 py-2 text-sm font-extrabold tabular-nums text-clay-ink"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const val = Math.round(Number(editPriceInput) || 0);
                      if (val < 500) {
                        showToast("Masukkan nominal harga yang benar (minimal Rp500).", "info");
                        return;
                      }
                      approveProposal(item.id, val);
                      setEditingId(null);
                    }}
                    className="clay-button-mint min-h-[40px] px-4 py-2 text-xs sm:text-sm"
                  >
                    Simpan &amp; Pakai
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingId(null)}
                    className="clay-button-secondary min-h-[40px] px-4 py-2 text-xs sm:text-sm"
                  >
                    Batal
                  </button>
                </div>
              )}

              {/* Tombol Aksi: Ubah Harga Sendiri / Tolak / Pakai Saran Ini */}
              {isPending && (
                <div className="mt-4 flex flex-wrap items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
                  <button
                    type="button"
                    onClick={() => {
                      if (isEditingThis) {
                        setEditingId(null);
                      } else {
                        setEditingId(item.id);
                        if (isIngredientCard && Array.isArray(item.affectedMenus)) {
                          const prefilled = Object.fromEntries(
                            item.affectedMenus.map((am) => [
                              am.menuId,
                              String(am.options?.[0]?.newPrice ?? am.currentPrice),
                            ]),
                          );
                          setEditMenuPriceMap(prefilled);
                        } else {
                          setEditPriceInput(String(item.afterValue || 25000));
                        }
                      }
                    }}
                    className="clay-button-secondary min-h-[44px] px-4 py-2.5 text-xs sm:text-sm"
                  >
                    <Pencil className="h-4 w-4" />
                    {isEditingThis ? "Tutup Ubah Harga" : "Ubah Harga Sendiri"}
                  </button>

                  <button
                    type="button"
                    onClick={() => rejectProposal(item.id)}
                    className="clay-button-coral min-h-[44px] px-5 py-2.5 text-xs sm:text-sm"
                  >
                    Tolak
                  </button>

                  <ClickSpark sparkColor="#22C55E">
                    <button
                      type="button"
                      onClick={() => {
                        if (isIngredientCard && isEditingThis) {
                          const invalid = Object.values(editMenuPriceMap).some(
                            (v) => Math.round(Number(v) || 0) < 500,
                          );
                          if (invalid) {
                            showToast("Masukkan nominal harga yang benar (minimal Rp500).", "info");
                            return;
                          }
                          approveProposal(item.id, editMenuPriceMap);
                        } else if (!isIngredientCard && isEditingThis) {
                          const val = Math.round(Number(editPriceInput) || 0);
                          if (val < 500) {
                            showToast("Masukkan nominal harga yang benar (minimal Rp500).", "info");
                            return;
                          }
                          approveProposal(item.id, val);
                        } else {
                          approveProposal(item.id);
                        }
                        setEditingId(null);
                      }}
                      className="clay-button-mint min-h-[44px] px-6 py-2.5 text-xs sm:text-sm"
                    >
                      Pakai Saran Ini
                    </button>
                  </ClickSpark>
                </div>
              )}
            </SpotlightCard>
          );
        }}
      />
    </div>
  );
}
