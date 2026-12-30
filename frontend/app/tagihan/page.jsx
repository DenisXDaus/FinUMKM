"use client";

import { useMemo, useState } from "react";
import {
  CheckCircle2,
  Clock,
  Copy,
  MessageCircle,
  Receipt,
  Send,
  Sparkles,
  UserCheck,
  X,
} from "lucide-react";
import { useFinance } from "@/context/FinanceContext";
import BlurText from "@/components/reactbits/BlurText";
import AnimatedList from "@/components/reactbits/AnimatedList";
import ClickSpark from "@/components/reactbits/ClickSpark";
import { formatRupiah, formatTanggalIndo } from "@/utils/format";

const BUCKETS = [
  {
    key: "0-7",
    title: "Segera Jatuh Tempo (0–7 Hari)",
    subtitle: "Sebaiknya segera diingatkan dengan sopan lewat WhatsApp",
    pillClass: "bg-clay-indigoSoft text-clay-indigo",
  },
  {
    key: "8-30",
    title: "Jatuh Tempo 8–30 Hari",
    subtitle: "Pesanan berjalan yang perlu dipantau sebelum bayar sewa tempat",
    pillClass: "bg-clay-amberSoft text-clay-amberDark",
  },
  {
    key: ">30",
    title: "Sudah Lewat >30 Hari",
    subtitle: "Perlu segera dihubungi untuk pelunasan",
    pillClass: "bg-clay-coralSoft text-clay-coralDark",
  },
];

export default function TagihanPelunasanPage() {
  const {
    receivables,
    createPaymentReminderDraft,
    recordWaReminderOpened,
    markReceivablePaid,
    showToast,
  } = useFinance();

  const [waDraftTarget, setWaDraftTarget] = useState(null);
  const [waDraftText, setWaDraftText] = useState("");

  const unpaidItems = useMemo(
    () => receivables.filter((r) => r.status !== "LUNAS"),
    [receivables]
  );
  const paidItems = useMemo(
    () => receivables.filter((r) => r.status === "LUNAS"),
    [receivables]
  );

  const totalTertahan = useMemo(
    () => unpaidItems.reduce((sum, r) => sum + r.remainingAmount, 0),
    [unpaidItems]
  );

  const openWaPanel = async (item) => {
    const draft = await createPaymentReminderDraft(item.id);
    if (!draft) return;
    setWaDraftTarget({ ...item, phone: draft.phone });
    setWaDraftText(draft.message);
  };

  const handleCopyText = () => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(waDraftText);
    }
    showToast("Teks pengingat WhatsApp disalin!");
  };

  return (
    <div className="space-y-5">
      {/* Header & Ringkasan Total Nominal Tertahan */}
      <section className="clay-card p-5">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-lg font-bold text-[#1E2438] sm:text-xl">
              Catatan Pesanan Belum Lunas (DP)
            </h2>
            <p className="mt-1 text-sm font-medium text-[#6E7791]">
              Pantau sisa pembayaran pesanan katering dan kirim pesan pengingat WhatsApp yang sopan.
            </p>
          </div>

          <div className="clay-inset min-w-[240px] p-4 text-left sm:text-right">
            <span className="text-xs font-extrabold uppercase tracking-wider text-clay-muted">
              Total Uang Pelanggan Belum Lunas
            </span>
            <div className="mt-1 text-2xl font-extrabold text-clay-coralDark tabular-nums">
              {formatRupiah(totalTertahan)}
            </div>
          </div>
        </div>
      </section>

      {/* Pengelompokan per Jatuh Tempo: 0-7 hari, 8-30 hari, >30 hari */}
      {BUCKETS.map((bucket) => {
        const groupItems = unpaidItems.filter(
          (r) => r.agingBucket === bucket.key
        );

        return (
          <section key={bucket.key} className="clay-card p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="flex items-center gap-2">
                  <span className={`clay-pill py-1 text-xs ${bucket.pillClass}`}>
                    <Clock className="h-3.5 w-3.5" />
                    {bucket.title}
                  </span>
                  <span className="text-xs font-extrabold text-clay-muted tabular-nums">
                    ({groupItems.length} pesanan)
                  </span>
                </div>
                <p className="mt-1 text-xs font-medium text-clay-muted">
                  {bucket.subtitle}
                </p>
              </div>
            </div>

            <div className="mt-4">
              <AnimatedList
                items={groupItems}
                keyExtractor={(item) => item.id}
                emptyState={
                  <div className="clay-inset p-4 text-center text-sm font-semibold text-clay-muted">
                    Tidak ada pesanan belum lunas di kelompok ini.
                  </div>
                }
                renderItem={(item) => (
                  <div className="clay-card-sm flex flex-col justify-between gap-4 p-4 lg:flex-row lg:items-center">
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-base font-extrabold text-clay-ink">
                          {item.customerName}
                        </h3>
                        {/* Badge Pelanggan Tetap atau Baru */}
                        <span
                          className={`rounded-full px-3 py-0.5 text-xs font-bold ${
                            item.customerType === "LANGGANAN"
                              ? "bg-clay-indigoSoft text-clay-indigo"
                              : "bg-clay-amberSoft text-clay-amberDark"
                          }`}
                        >
                          {item.customerType === "LANGGANAN" ? "Pelanggan Tetap" : "Pelanggan Baru"}
                        </span>
                        <span
                          className={`rounded-full px-3 py-0.5 text-xs font-bold ${
                            item.waStatus === "DIBUKA_WA"
                              ? "bg-clay-mintSoft text-clay-mintDark"
                              : "bg-slate-100 text-clay-muted"
                          }`}
                        >
                          {item.waStatus === "DIBUKA_WA"
                            ? `Sudah diingatkan via WA${item.lastWaOpenedAt ? ` (${formatTanggalIndo(item.lastWaOpenedAt)})` : ""}`
                            : "Belum dikirim pengingat WA"}
                        </span>
                      </div>

                      <p className="text-sm font-bold text-clay-ink">
                        {item.orderDescription}
                      </p>
                      <p className="text-xs font-semibold text-clay-muted tabular-nums">
                        Total {formatRupiah(item.totalAmount)} • Sudah DP{" "}
                        {formatRupiah(item.paidAmount)} • Jatuh tempo{" "}
                        {formatTanggalIndo(item.dueDate)} ({item.daysInfo})
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 lg:justify-end">
                      <div className="text-left tabular-nums lg:text-right">
                        <span className="block text-xs font-bold uppercase text-clay-muted">
                          Sisa Belum Lunas
                        </span>
                        <span className="text-xl font-extrabold text-clay-coralDark">
                          {formatRupiah(item.remainingAmount)}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openWaPanel(item)}
                          className="clay-button-secondary min-h-[42px] px-4 py-2.5 text-xs text-clay-indigoDark sm:text-sm"
                        >
                          <MessageCircle className="h-4 w-4 text-clay-mintDark" />
                          Kirim Pengingat WA
                        </button>

                        <ClickSpark sparkColor="#22C55E">
                          <button
                            type="button"
                            onClick={() => markReceivablePaid(item.id)}
                            className="clay-button-mint min-h-[42px] px-4 py-2.5 text-xs sm:text-sm"
                          >
                            <CheckCircle2 className="h-4 w-4" />
                            Sudah Lunas
                          </button>
                        </ClickSpark>
                      </div>
                    </div>
                  </div>
                )}
              />
            </div>
          </section>
        );
      })}

      {/* Riwayat Pesanan yang Sudah Lunas */}
      {paidItems.length > 0 && (
        <section className="clay-card p-5">
          <h2 className="text-sm font-extrabold text-clay-mintDark">
            Riwayat Tagihan Sudah Lunas ({paidItems.length})
          </h2>
          <div className="mt-3 space-y-2">
            {paidItems.map((item) => (
              <div
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-clay-mintSoft/50 px-4 py-2.5 text-xs tabular-nums"
              >
                <div>
                  <span className="font-extrabold text-clay-ink">
                    {item.customerName}
                  </span>{" "}
                  <span className="text-clay-muted">
                    — {item.orderDescription}
                  </span>
                </div>
                <span className="rounded-full bg-clay-mint px-3 py-0.5 text-[11px] font-extrabold text-white">
                  LUNAS {formatRupiah(item.totalAmount)}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Panel Modal Edit Draf Pesan Pengingat WhatsApp */}
      {waDraftTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-clay-ink/30 p-3 backdrop-blur-[2px]">
          <div className="clay-card w-full max-w-lg p-5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="flex items-center gap-2">
                  <span className="clay-pill bg-clay-mintSoft py-0.5 text-[10px] text-clay-mintDark">
                    <Sparkles className="h-3 w-3" />
                    Draf Sesuai Kategori {waDraftTarget.customerType}
                  </span>
                </div>
                <h3 className="mt-1.5 text-base font-extrabold text-clay-ink">
                  Pengingat WA untuk {waDraftTarget.customerName}
                </h3>
                <p className="text-xs font-medium text-clay-muted">
                  Nomor tujuan: {waDraftTarget.phone} • Sisa tagihan{" "}
                  <strong>{formatRupiah(waDraftTarget.remainingAmount)}</strong>
                </p>
              </div>

              <button
                type="button"
                onClick={() => setWaDraftTarget(null)}
                className="clay-button-secondary h-8 w-8 rounded-xl p-0"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-3 rounded-2xl bg-[#F6F8FD] px-3 py-2 text-[11px] font-semibold text-clay-muted">
              <UserCheck className="mr-1 inline h-3.5 w-3.5 text-clay-indigo" />
              {waDraftTarget.customerType === "LANGGANAN"
                ? "Gaya bahasa: Akrab, hangat, menjaga hubungan pelanggan tetap."
                : "Gaya bahasa: Sopan, rapi, profesional dengan rincian angka jelas."}
            </div>

            <div className="mt-3">
              <label className="mb-1 block text-xs font-extrabold text-clay-ink">
                Edit Pesan Sebelum Dibuka di WhatsApp
              </label>
              <textarea
                rows={8}
                value={waDraftText}
                onChange={(e) => setWaDraftText(e.target.value)}
                className="clay-inset w-full p-3.5 text-xs font-semibold leading-relaxed text-clay-ink"
              />
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={handleCopyText}
                className="clay-button-secondary px-3.5 py-2 text-xs"
              >
                <Copy className="h-3.5 w-3.5" />
                Salin Teks
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setWaDraftTarget(null)}
                  className="clay-button-secondary px-3.5 py-2 text-xs"
                >
                  Tutup
                </button>
                <ClickSpark sparkColor="#22C55E">
                  <button
                    type="button"
                    onClick={async () => {
                      const phone = (waDraftTarget.phone || "").replace(/\D/g, "");
                      if (!phone) {
                        showToast("Nomor WhatsApp pelanggan belum tersedia.", "info");
                        return;
                      }
                      const waPhone = phone.startsWith("0")
                        ? `62${phone.slice(1)}`
                        : phone;
                      window.open(
                        `https://wa.me/${waPhone}?text=${encodeURIComponent(waDraftText)}`,
                        "_blank",
                        "noopener,noreferrer",
                      );
                      await recordWaReminderOpened(waDraftTarget.id, waDraftText);
                      setWaDraftTarget(null);
                    }}
                    className="clay-button-mint px-4 py-2 text-xs"
                  >
                    <Send className="h-3.5 w-3.5" />
                    Buka WhatsApp
                  </button>
                </ClickSpark>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
