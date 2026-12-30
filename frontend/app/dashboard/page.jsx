"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  Banknote,
  CheckCircle2,
  FileText,
  PenSquare,
  Receipt,
  ShieldCheck,
  TrendingDown,
  Wallet,
} from "lucide-react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceArea,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useFinance } from "@/context/FinanceContext";
import ClickSpark from "@/components/reactbits/ClickSpark";
import { ClayOwnerAvatar } from "@/components/ClayIllustrations";
import { formatRupiah } from "@/utils/format";

export default function DashboardPage() {
  const {
    profile,
    kpis,
    trend7Days,
    approvals,
    approveProposal,
    rejectProposal,
    selectProposalMenuOption,
    cashProjection30Days,
    receivables,
  } = useFinance();

  const [chartMounted, setChartMounted] = useState(false);
  const [chartMode, setChartMode] = useState("30H");

  useEffect(() => {
    setChartMounted(true);
  }, []);

  const deficit = cashProjection30Days.firstDeficit;
  const unpaidReceivables = receivables.filter((r) => r.status !== "LUNAS");
  const primaryReceivable = unpaidReceivables[0];

  const pendingApprovals = approvals.filter((a) => a.status === "MENUNGGU");
  const activeProposal = pendingApprovals[0] || null;
  const firstAffectedMenu = activeProposal?.affectedMenus?.[0] || null;
  const selectedOptId =
    (firstAffectedMenu &&
      activeProposal?.selectedOptions?.[firstAffectedMenu.menuId]) ||
    "OPSI_1";

  const marginPercentNum =
    kpis.grossRevenue > 0
      ? Math.max(0, Math.min(100, Math.round((kpis.netProfit / kpis.grossRevenue) * 100)))
      : 0;
  const marginPercentText =
    kpis.grossRevenue > 0
      ? ((kpis.netProfit / kpis.grossRevenue) * 100).toFixed(1).replace(".", ",")
      : "0";

  const commissionPercentNum =
    kpis.grossRevenue > 0
      ? Math.max(0, Math.min(100, Math.round((kpis.totalCommissionCut / kpis.grossRevenue) * 100)))
      : 0;

  const dangerZoneRange = useMemo(() => {
    const minusDays = cashProjection30Days.days.filter((d) => d.saldo < 0);
    if (minusDays.length === 0) return null;
    const firstIdx = Math.max(0, minusDays[0].index - 1);
    const lastIdx = Math.min(
      cashProjection30Days.days.length - 1,
      minusDays[minusDays.length - 1].index + 1
    );
    return {
      x1: cashProjection30Days.days[firstIdx].dateLabel,
      x2: cashProjection30Days.days[lastIdx].dateLabel,
    };
  }, [cashProjection30Days.days]);

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
      {/* ==================== KOLOM KIRI (8 KOLOM) ==================== */}
      <div className="space-y-5 lg:col-span-8">
        {/* Sapaan Hangat untuk Pemilik Usaha */}
        <section className="clay-card flex flex-col justify-between gap-3 p-5 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-lg font-bold text-stone-100 sm:text-xl">
              Halo, {profile.ownerName || "Bapak/Ibu"}
            </h1>
            <p className="mt-0.5 text-sm font-medium text-stone-400">
              Berikut ringkasan uang kas dan penjualan {profile.businessName || "warung Anda"} hari ini.
            </p>
          </div>
          <Link
            href="/catat"
            className="clay-button-primary inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold"
          >
            <PenSquare className="h-4 w-4" />
            <span>+ Catat Penjualan / Belanja</span>
          </Link>
        </section>

        {/* Strip 3 Ringkasan Utama */}
        <section className="clay-card grid grid-cols-1 divide-y divide-white/10 p-5 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          <div className="flex items-center gap-3.5 pb-4 sm:pb-0 sm:pr-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/10 text-stone-100">
              <Wallet className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <span className="block text-xs font-semibold text-stone-300">
                Uang Kas Saat Ini
              </span>
              <div className="truncate text-lg font-bold text-white tabular-nums sm:text-xl">
                {formatRupiah(kpis.currentCash)}
              </div>
              <span className="block text-xs text-stone-400">
                Uang siap pakai
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3.5 py-4 sm:px-4 sm:py-0">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/10 text-blue-300">
              <Banknote className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <span className="block text-xs font-semibold text-stone-300">
                Total Penjualan
              </span>
              <div className="truncate text-lg font-bold text-white tabular-nums sm:text-xl">
                {formatRupiah(kpis.grossRevenue)}
              </div>
              <span className="block text-xs text-stone-400">
                Sebelum potongan aplikasi
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3.5 pt-4 sm:pl-4 sm:pt-0">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/10 text-rose-300">
              <TrendingDown className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <span className="block text-xs font-semibold text-stone-300">
                Total Belanja &amp; Biaya
              </span>
              <div className="truncate text-lg font-bold text-white tabular-nums sm:text-xl">
                {formatRupiah(kpis.totalExpenses)}
              </div>
              <span className="block text-xs text-stone-400">
                Belanja bahan &amp; dapur
              </span>
            </div>
          </div>
        </section>

        {/* Bagian Perkiraan Uang Kas */}
        <section className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 px-0.5">
            <h2 className="text-base font-bold text-stone-100 sm:text-lg">
              Perkiraan Uang Kas Warung
            </h2>
            <div className="flex items-center gap-1 rounded-full border border-white/15 bg-black/30 p-1 text-xs font-bold">
              <button
                type="button"
                onClick={() => setChartMode("30H")}
                className={`rounded-full px-3.5 py-1.5 transition ${
                  chartMode === "30H"
                    ? "bg-[#1E3A5F] text-white"
                    : "text-stone-300 hover:text-white"
                }`}
              >
                30 Hari ke Depan
              </button>
              <button
                type="button"
                onClick={() => setChartMode("7H")}
                className={`rounded-full px-3.5 py-1.5 transition ${
                  chartMode === "7H"
                    ? "bg-[#1E3A5F] text-white"
                    : "text-stone-300 hover:text-white"
                }`}
              >
                7 Hari Terakhir
              </button>
            </div>
          </div>

          <div className="clay-card p-5">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold text-stone-100 sm:text-base">
                  {chartMode === "30H"
                    ? "Perkiraan Uang Kas 30 Hari ke Depan"
                    : "Catatan Uang Kas 7 Hari Terakhir"}
                </h3>
                <p className="text-xs font-medium text-stone-400 sm:text-sm">
                  {chartMode === "30H"
                    ? "Menampilkan apakah kas cukup saat jadwal sewa, gaji, dan listrik tiba"
                    : "Perubahan uang kas harian selama seminggu terakhir"}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 text-xs font-semibold text-stone-300">
                <span className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-blue-500" />
                  Perkiraan Saldo Kas
                </span>
              </div>
            </div>

            <div className="mt-4 h-56 w-full sm:h-64">
              {chartMounted ? (
                <ResponsiveContainer width="100%" height="100%">
                  {chartMode === "30H" ? (
                    <LineChart
                      data={cashProjection30Days.days}
                      margin={{ top: 10, right: 12, left: -12, bottom: 2 }}
                    >
                      <CartesianGrid
                        vertical={false}
                        stroke="rgba(191,219,254,0.08)"
                        strokeDasharray="3 5"
                      />
                      <XAxis
                        dataKey="dateLabel"
                        interval={5}
                        tick={{ fontSize: 11, fill: "#94A3B8" }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <YAxis
                        tickFormatter={(v) =>
                          `${v < 0 ? "-" : ""}${Math.abs(
                            Math.round(v / 1000000)
                          )}jt`
                        }
                        tick={{ fontSize: 11, fill: "#94A3B8" }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <ReferenceLine
                        y={0}
                        stroke="rgba(191,219,254,0.22)"
                        strokeWidth={1}
                      />
                      {dangerZoneRange && (
                        <ReferenceArea
                          x1={dangerZoneRange.x1}
                          x2={dangerZoneRange.x2}
                          fill="rgba(239, 68, 68, 0.18)"
                        />
                      )}
                      <Tooltip
                        formatter={(val) => [formatRupiah(val), "Saldo Kas"]}
                        contentStyle={{
                          backgroundColor: "rgba(15, 23, 42, 0.94)",
                          borderRadius: "12px",
                          border: "1px solid rgba(191,219,254,0.2)",
                          color: "#F8F7FC",
                          fontSize: "12px",
                          fontWeight: 600,
                        }}
                      />
                      {/* Kurva Arus Kas Utama */}
                      <Line
                        type="monotone"
                        dataKey="saldo"
                        stroke="#3B82F6"
                        strokeWidth={2.6}
                        dot={false}
                        activeDot={{ r: 5, fill: "#3B82F6", stroke: "#FFF", strokeWidth: 2 }}
                      />
                    </LineChart>
                  ) : (
                    <LineChart
                      data={trend7Days}
                      margin={{ top: 10, right: 12, left: -12, bottom: 2 }}
                    >
                      <CartesianGrid
                        vertical={false}
                        stroke="rgba(191,219,254,0.08)"
                        strokeDasharray="3 5"
                      />
                      <XAxis
                        dataKey="day"
                        tick={{ fontSize: 11, fill: "#94A3B8" }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <YAxis
                        tickFormatter={(v) => `${Math.round(v / 1000000)}jt`}
                        tick={{ fontSize: 11, fill: "#94A3B8" }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <Tooltip
                        formatter={(val) => [formatRupiah(val), "Saldo Kas"]}
                        contentStyle={{
                          backgroundColor: "rgba(15, 23, 42, 0.94)",
                          borderRadius: "12px",
                          border: "1px solid rgba(191,219,254,0.2)",
                          color: "#F8F7FC",
                          fontSize: "12px",
                          fontWeight: 600,
                        }}
                      />
                      <Line
                        type="monotone"
                        dataKey="kasAkhir"
                        stroke="#3B82F6"
                        strokeWidth={2.6}
                        dot={{ r: 3.5, fill: "#3B82F6", strokeWidth: 0 }}
                      />
                    </LineChart>
                  )}
                </ResponsiveContainer>
              ) : (
                <div className="clay-inset flex h-full items-center justify-center text-xs text-stone-400">
                  Memuat grafik...
                </div>
              )}
            </div>

            {/* Peringatan Kas Kurang */}
            <div className="mt-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              {deficit ? (
                <>
                  <div className="clay-alert-rose flex items-start gap-2.5 px-4 py-2.5 text-xs font-semibold tabular-nums sm:text-sm">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#DC2626]" />
                    <span>
                      Pada <strong>{deficit.dateLabel}</strong>, uang kas diperkirakan kurang{" "}
                      <strong className="font-extrabold text-[#B91C1C]">
                        {formatRupiah(Math.abs(deficit.saldo))}
                      </strong>{" "}
                      untuk bayar {deficit.dueNames.join(", ") || "biaya rutin"}.
                    </span>
                  </div>
                  {primaryReceivable && (
                    <Link
                      href="/catat?tab=tagihan"
                      className="clay-button-secondary min-h-[40px] shrink-0 rounded-full px-4 py-2 text-xs font-bold sm:text-sm"
                    >
                      Tagih Pesanan {primaryReceivable.customerName} →
                    </Link>
                  )}
                </>
              ) : (
                <div className="flex items-center gap-2 rounded-xl border border-emerald-400/30 bg-emerald-500/15 px-4 py-2.5 text-xs font-semibold text-emerald-300 sm:text-sm">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>Alhamdulillah, perkiraan uang kas 30 hari ke depan aman.</span>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Baris Bawah Kiri: Ringkasan Untung & Potongan + Saran Harga */}
        <section className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {/* Kartu Ringkasan Untung Bersih & Potongan Aplikasi */}
          <div className="space-y-3">
            <h2 className="px-0.5 text-base font-bold text-stone-100 sm:text-lg">
              Ringkasan Untung &amp; Potongan
            </h2>
            <div className="clay-card p-5">
              <div className="grid grid-cols-2 gap-3">
                {/* Sub-tile 1: Untung Bersih */}
                <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-4 tabular-nums">
                  <p className="text-2xl font-bold text-white">
                    {marginPercentNum}%
                  </p>
                  <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-black/50">
                    <div
                      className="h-full rounded-full bg-blue-500"
                      style={{ width: `${marginPercentNum}%` }}
                    />
                  </div>
                  <p className="mt-2.5 text-xs font-semibold text-stone-200">
                    Untung Bersih
                  </p>
                  <p className="mt-0.5 text-sm font-bold text-blue-300">
                    {formatRupiah(kpis.netProfit)}
                  </p>
                </div>

                {/* Sub-tile 2: Potongan Aplikasi */}
                <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-4 tabular-nums">
                  <p className="text-2xl font-bold text-white">
                    {commissionPercentNum}%
                  </p>
                  <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-black/50">
                    <div
                      className="h-full rounded-full bg-amber-500"
                      style={{ width: `${commissionPercentNum}%` }}
                    />
                  </div>
                  <p className="mt-2.5 text-xs font-semibold text-stone-200">
                    Potongan Aplikasi
                  </p>
                  <p className="mt-0.5 text-sm font-bold text-sky-300">
                    {formatRupiah(kpis.totalCommissionCut)}
                  </p>
                </div>
              </div>

              <div className="mt-4">
                <Link
                  href="/catat"
                  className="clay-button-primary flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-bold"
                >
                  <PenSquare className="h-4 w-4" />
                  <span>+ Catat Penjualan / Belanja</span>
                </Link>
              </div>
            </div>
          </div>

          {/* Kartu Saran Harga untuk Diperiksa */}
          <div className="space-y-3">
            <div className="flex items-center justify-between px-0.5">
              <h2 className="text-base font-bold text-stone-100 sm:text-lg">
                Saran Harga untuk Diperiksa
              </h2>
              <Link
                href="/persetujuan"
                className="text-xs font-bold text-blue-300 hover:underline sm:text-sm"
              >
                Lihat Semua ({pendingApprovals.length})
              </Link>
            </div>

            <div className="clay-card p-5">
              {activeProposal ? (
                <>
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-bold leading-snug text-white">
                      {activeProposal.title}
                    </p>
                    <span className="shrink-0 rounded-full border border-amber-400/40 bg-amber-500/20 px-2.5 py-0.5 text-xs font-bold text-amber-400">
                      Perlu Cek
                    </span>
                  </div>
                  <p className="mt-1 text-xs font-medium text-stone-400">
                    {activeProposal.shortImpact || activeProposal.afterLabel}
                  </p>

                  {firstAffectedMenu && (
                    <div className="mt-3 space-y-2">
                      {firstAffectedMenu.options.map((opt) => {
                        const isSelected = selectedOptId === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() =>
                              selectProposalMenuOption(
                                activeProposal.id,
                                firstAffectedMenu.menuId,
                                opt.id
                              )
                            }
                            className={`flex w-full items-center justify-between rounded-xl border px-3.5 py-2.5 text-left text-xs transition ${
                              isSelected
                                ? "border-blue-400/60 bg-blue-500/20 font-bold text-white"
                                : "border-white/10 bg-white/[0.04] font-medium text-stone-300 hover:bg-white/[0.08]"
                            }`}
                          >
                            <span className="truncate">
                              {opt.shortTitle || opt.title}
                            </span>
                            {opt.highlightTag && (
                              <span className="ml-2 shrink-0 text-xs font-bold text-blue-300">
                                {opt.highlightTag}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  )}

                  <div className="mt-4 grid grid-cols-2 gap-2.5">
                    <ClickSpark sparkColor="#22C55E">
                      <button
                        type="button"
                        onClick={() => approveProposal(activeProposal.id)}
                        className="clay-button-mint min-h-[42px] w-full py-2.5 text-xs sm:text-sm"
                      >
                        Pakai Saran Ini
                      </button>
                    </ClickSpark>
                    <button
                      type="button"
                      onClick={() => rejectProposal(activeProposal.id)}
                      className="clay-button-coral min-h-[42px] w-full py-2.5 text-xs sm:text-sm"
                    >
                      Tolak
                    </button>
                  </div>
                </>
              ) : (
                <div className="py-7 text-center text-sm font-medium text-stone-300">
                  Belum ada saran perubahan harga hari ini. Semua harga menu masih aman.
                </div>
              )}
            </div>
          </div>
        </section>
      </div>

      {/* ==================== KOLOM KANAN (4 KOLOM — PROFIL WARUNG & PESANAN BELUM LUNAS) ==================== */}
      <div className="space-y-5 lg:col-span-4">
        <section className="clay-card flex flex-col items-center p-5 text-center">
          <ClayOwnerAvatar className="h-16 w-16 shadow-md" />
          <span className="mt-2.5 rounded-full border border-white/15 bg-black/35 px-3 py-1 text-xs font-semibold text-stone-300">
            Usaha Kuliner Aktif
          </span>
          <h2 className="mt-2 text-base font-bold text-white">
            {profile.businessName}
          </h2>

          {/* 4 Pintasan Cepat Utama */}
          <div className="mt-4 grid w-full grid-cols-4 gap-2">
            {[
              { href: "/catat", label: "Catat", icon: PenSquare },
              { href: "/catat?tab=tagihan", label: "Tagihan", icon: Receipt },
              { href: "/menu", label: "Menu", icon: ShieldCheck },
              { href: "/rekap", label: "Laporan", icon: FileText },
            ].map((act) => {
              const Icon = act.icon;
              return (
                <Link
                  key={act.href}
                  href={act.href}
                  className="group flex flex-col items-center gap-1.5"
                >
                  <span className="flex h-12 w-12 items-center justify-center rounded-full border border-white/15 bg-white/10 text-stone-100 transition group-hover:border-blue-400/50 group-hover:bg-blue-500/20">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="text-xs font-semibold text-stone-300">
                    {act.label}
                  </span>
                </Link>
              );
            })}
          </div>

          {/* Kartu Ringkas Saldo Warung */}
          <div className="clay-card-sm mt-5 w-full p-4 text-left">
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-stone-300">
                {profile.ownerName}
              </span>
              <span className="text-xs font-bold tracking-wide text-stone-400">
                finUMKM
              </span>
            </div>

            <div className="mt-4 flex items-end justify-between gap-2 tabular-nums">
              <div>
                <span className="block text-xs font-medium text-stone-400">
                  Untung Bersih
                </span>
                <span className="text-base font-bold text-blue-300">
                  {marginPercentText}%
                </span>
              </div>

              <div className="text-right">
                <span className="block text-xs font-medium text-stone-400">
                  Uang Kas Saat Ini
                </span>
                <span className="text-lg font-bold tracking-tight text-white">
                  {formatRupiah(kpis.currentCash)}
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Daftar Pesanan Belum Lunas (DP) */}
        <section className="space-y-3">
          <h2 className="px-0.5 text-base font-bold text-stone-100 sm:text-lg">
            Pesanan Belum Lunas (DP)
          </h2>

          <div className="space-y-2.5">
            {unpaidReceivables.length > 0 ? (
              unpaidReceivables.slice(0, 2).map((item) => (
                <div
                  key={item.id}
                  className="clay-card-sm flex items-center justify-between gap-3 p-4 tabular-nums"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-white">
                      {item.customerName}
                    </p>
                    <p className="truncate text-xs text-stone-400">
                      {item.customerType === "LANGGANAN" ? "Pelanggan Tetap" : "Pelanggan Baru"} • {item.daysInfo}
                    </p>
                  </div>
                  <span className="shrink-0 rounded-full bg-[#1E3A5F] px-3 py-1.5 text-xs font-bold text-white shadow">
                    {formatRupiah(item.remainingAmount)}
                  </span>
                </div>
              ))
            ) : (
              <div className="clay-card-sm p-4 text-sm font-semibold text-emerald-300">
                Semua pesanan pelanggan sudah lunas.
              </div>
            )}

            <Link
              href="/catat?tab=tagihan"
              className="clay-card-sm flex min-h-[48px] items-center justify-between px-4 py-3 text-sm font-bold text-stone-100 transition hover:border-blue-400/40"
            >
              <span>Lihat &amp; Kirim Pengingat WhatsApp</span>
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#1E3A5F] text-white">
                <ArrowRight className="h-4 w-4" />
              </span>
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
