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
import CountUp from "@/components/reactbits/CountUp";
import AnimatedList from "@/components/reactbits/AnimatedList";
import ClickSpark from "@/components/reactbits/ClickSpark";
import { formatRupiah, formatTanggalIndo } from "@/utils/format";

const BUCKETS = [
  {
    key: "0-7",
    title: "Jatuh Tempo 0–7 Hari",
    subtitle: "Prioritas dekat untuk segera diingatkan dengan sopan",
    pillClass: "bg-clay-indigoSoft text-clay-indigo",
  },
  {
    key: "8-30",
    title: "Jatuh Tempo 8–30 Hari",
    subtitle: "Tagihan berjalan sebelum pembayaran sewa tanggal 25",
    pillClass: "bg-clay-amberSoft text-clay-amberDark",
  },
  {
    key: ">30",
    title: "Lewat >30 Hari",
    subtitle: "Perlu tindak lanjut pelunasan segera",
    pillClass: "bg-clay-coralSoft text-clay-coralDark",
  },
];

function buatDrafWaSesuaiKategori(item, businessName) {
  if (item.customerType === "LANGGANAN") {
    return `Assalamualaikum ${item.customerName}, semoga Ibu/Bapak sehat dan lancar selalu kegiatannya 🙏😊\n\nTerima kasih banyak sudah selalu mempercayakan pesanan (${item.orderDescription}) di *${businessName}*. Izin mengingatkan dengan santai untuk sisa pelunasan sebesar *${formatRupiah(
      item.remainingAmount
    )}* (dari total ${formatRupiah(
      item.totalAmount
    )}, DP ${formatRupiah(item.paidAmount)}) yang jatuh tempo pada ${formatTanggalIndo(
      item.dueDate
    )}.\n\nBisa ditransfer atau tunai saat bertemu ya. Terima kasih banyak atas kerja sama baiknya selama ini! 🙏`;
  }

  return `Selamat siang Bapak/Ibu *${item.customerName}*,\n\nKami dari *${businessName}* mengucapkan terima kasih atas pesanan *${item.orderDescription}*.\n\nMelalui pesan ini kami izin menyampaikan rincian tagihan yang masih *Belum Lunas*:\n• Total Pesanan: ${formatRupiah(
    item.totalAmount
  )}\n• Sudah Dibayar (DP): ${formatRupiah(
    item.paidAmount
  )}\n• Sisa Pelunasan: *${formatRupiah(
    item.remainingAmount
  )}*\n• Tanggal Jatuh Tempo: ${formatTanggalIndo(
    item.dueDate
  )}\n\nMohon konfirmasinya apabila pembayaran sudah dijadwalkan. Terima kasih banyak atas kepercayaannya.`;
}

export default function TagihanPelunasanPage() {
  const {
    profile,
    receivables,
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

  const openWaPanel = (item) => {
    setWaDraftTarget(item);
    setWaDraftText(buatDrafWaSesuaiKategori(item, profile.businessName));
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
              Tagihan & Pelunasan
            </h2>
            <p className="mt-0.5 text-xs font-medium text-[#6E7791]">
              Pantau sisa DP pesanan katering dan kirim pengingat WhatsApp sesuai kategori pelanggan.
            </p>
          </div>

          <div className="clay-inset min-w-[230px] p-4 text-left sm:text-right">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-clay-muted">
              Total Uang Tertahan (Belum Lunas)
            </span>
            <div className="mt-1 text-2xl font-extrabold text-clay-coralDark">
              <CountUp to={totalTertahan} prefix="Rp" separator="." />
            </div>
            <span className="text-[11px] font-bold text-clay-muted tabular-nums">
              Dari {unpaidItems.length} pesanan aktif • {paidItems.length} sudah lunas
            </span>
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
                  <div className="clay-inset p-4 text-center text-xs font-bold text-clay-muted">
                    Tidak ada tagihan belum lunas pada kelompok usia {bucket.title.toLowerCase()}.
                  </div>
                }
                renderItem={(item) => (
                  <div className="clay-card-sm flex flex-col justify-between gap-4 p-4 lg:flex-row lg:items-center">
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-sm font-extrabold text-clay-ink sm:text-base">
                          {item.customerName}
                        </h3>
                        {/* Badge Pemesan LANGGANAN atau BARU */}
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold ${
                            item.customerType === "LANGGANAN"
                              ? "bg-clay-indigoSoft text-clay-indigo"
                              : "bg-clay-amberSoft text-clay-amberDark"
                          }`}
                        >
                          {item.customerType}
                        </span>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold ${
                            item.waStatus === "DIBUKA_WA"
                              ? "bg-clay-mintSoft text-clay-mintDark"
                              : "bg-slate-100 text-clay-muted"
                          }`}
                        >
                          {item.waStatus === "DIBUKA_WA"
                            ? `DIBUKA_WA • ${item.lastWaOpenedAt}`
                            : "WA Belum Dikirim"}
                        </span>
                      </div>

                      <p className="text-xs font-bold text-clay-ink">
                        {item.orderDescription}
                      </p>
                      <p className="text-[11px] font-semibold text-clay-muted tabular-nums">
                        Total {formatRupiah(item.totalAmount)} • Sudah DP{" "}
                        {formatRupiah(item.paidAmount)} • Jatuh tempo{" "}
                        {formatTanggalIndo(item.dueDate)} ({item.daysInfo})
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 lg:justify-end">
                      <div className="text-left tabular-nums lg:text-right">
                        <span className="block text-[10px] font-extrabold uppercase text-clay-muted">
                          Sisa Belum Lunas
                        </span>
                        <span className="text-lg font-extrabold text-clay-coralDark">
                          {formatRupiah(item.remainingAmount)}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openWaPanel(item)}
                          className="clay-button-secondary px-3.5 py-2.5 text-xs text-clay-indigoDark"
                        >
                          <MessageCircle className="h-4 w-4 text-clay-mintDark" />
                          Siapkan Pengingat WA
                        </button>

                        <ClickSpark sparkColor="#22C55E">
                          <button
                            type="button"
                            onClick={() => markReceivablePaid(item.id)}
                            className="clay-button-mint px-4 py-2.5 text-xs"
                          >
                            <CheckCircle2 className="h-4 w-4" />
                            Tandai Lunas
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
                    Draf AI Sesuai Kategori {waDraftTarget.customerType}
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
                    onClick={() => {
                      recordWaReminderOpened(waDraftTarget.id);
                      setWaDraftTarget(null);
                    }}
                    className="clay-button-mint px-4 py-2 text-xs"
                  >
                    <Send className="h-3.5 w-3.5" />
                    Simulasi Buka WhatsApp (Catat DIBUKA_WA)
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
