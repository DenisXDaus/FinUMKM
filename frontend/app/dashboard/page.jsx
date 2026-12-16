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
  Send,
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
import CountUp from "@/components/reactbits/CountUp";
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
    parseQuickNoteToDrafts,
    addTransaction,
  } = useFinance();

  const [chartMounted, setChartMounted] = useState(false);
  const [chartMode, setChartMode] = useState("30H");
  const [quickText, setQuickText] = useState("");
  const [quickDraft, setQuickDraft] = useState(null);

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

  const handleQuickSubmit = (e) => {
    e.preventDefault();
    if (!quickText.trim()) return;
    const parsed = parseQuickNoteToDrafts(quickText);
    if (parsed[0]) setQuickDraft(parsed[0]);
  };

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
      {/* ==================== KOLOM KIRI (8 KOLOM) ==================== */}
      <div className="space-y-5 lg:col-span-8">
        {/* Sapaan Mobile */}

        {/* Strip 3 KPI Utama dalam 1 Bar Kaca (Persis Total Balance | Earnings | Expenses) */}
        <section className="clay-card grid grid-cols-1 divide-y divide-white/10 p-4 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          <div className="flex items-center gap-3 pb-3 sm:pb-0 sm:pr-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/10 text-stone-100">
              <Wallet className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <span className="block text-[11px] font-medium text-stone-300">
                Saldo Kas Saat Iniaa
              </span>
              <div className="truncate text-base font-bold text-white sm:text-lg">
                <CountUp to={kpis.currentCash} prefix="Rp" separator="." />
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 py-3 sm:px-4 sm:py-0">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/10 text-violet-300">
              <Banknote className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <span className="block text-[11px] font-medium text-stone-300">
                Omzet Kotor
              </span>
              <div className="truncate text-base font-bold text-white sm:text-lg">
                <CountUp to={kpis.grossRevenue} prefix="Rp" separator="." />
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 pt-3 sm:pl-4 sm:pt-0">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/10 text-rose-300">
              <TrendingDown className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <span className="block text-[11px] font-medium text-stone-300">
                Pengeluaran
              </span>
              <div className="truncate text-base font-bold text-white sm:text-lg">
                <CountUp to={kpis.totalExpenses} prefix="Rp" separator="." />
              </div>
            </div>
          </div>
        </section>

        {/* Bagian Statistik & Grafik Arus Kas (Kurva Oranye + Putih Putus-putus) */}
        <section className="space-y-3">
          <div className="flex items-center justify-between px-0.5">
            <h2 className="text-base font-bold text-stone-100">
              Statistik Arus Kas
            </h2>
            <div className="flex items-center gap-1 rounded-full border border-white/15 bg-black/30 p-1 text-[11px] font-semibold">
              <button
                type="button"
                onClick={() => setChartMode("30H")}
                className={`rounded-full px-3 py-0.5 transition ${
                  chartMode === "30H"
                    ? "bg-violet-500 text-white"
                    : "text-stone-300 hover:text-white"
                }`}
              >
                Prediksi 30 Hari
              </button>
              <button
                type="button"
                onClick={() => setChartMode("7H")}
                className={`rounded-full px-3 py-0.5 transition ${
                  chartMode === "7H"
                    ? "bg-violet-500 text-white"
                    : "text-stone-300 hover:text-white"
                }`}
              >
                Tren 7 Hari
              </button>
            </div>
          </div>

          <div className="clay-card p-5">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold text-stone-100">
                  {chartMode === "30H"
                    ? "Proyeksi Saldo Kas Desember 2026"
                    : "Pergerakan Kas 7 Hari Terakhir"}
                </h3>
                <p className="text-[11px] font-medium text-stone-400">
                  Perbandingan arus kas dasar vs proyeksi setelah tagihan lunas
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 text-[11px] font-medium text-stone-300">
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-violet-400" />
                  Arus Kas Dasar
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-stone-100" />
                  Jika Tagihan Lunas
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
                        stroke="rgba(224,212,255,0.08)"
                        strokeDasharray="3 5"
                      />
                      <XAxis
                        dataKey="dateLabel"
                        interval={5}
                        tick={{ fontSize: 11, fill: "#B2AAC8" }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <YAxis
                        tickFormatter={(v) =>
                          `${v < 0 ? "-" : ""}${Math.abs(
                            Math.round(v / 1000000)
                          )}jt`
                        }
                        tick={{ fontSize: 11, fill: "#B2AAC8" }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <ReferenceLine
                        y={0}
                        stroke="rgba(224,212,255,0.22)"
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
                        formatter={(val, name) => [
                          formatRupiah(val),
                          name === "saldo"
                            ? "Proyeksi Kas"
                            : "Jika Tagihan Lunas",
                        ]}
                        contentStyle={{
                          backgroundColor: "rgba(18, 12, 30, 0.94)",
                          borderRadius: "12px",
                          border: "1px solid rgba(224,212,255,0.2)",
                          color: "#F8F7FC",
                          fontSize: "12px",
                          fontWeight: 600,
                        }}
                      />
                      {/* Kurva Oranye Hangat Utama */}
                      <Line
                        type="monotone"
                        dataKey="saldo"
                        stroke="#8B5CF6"
                        strokeWidth={2.6}
                        dot={false}
                        activeDot={{ r: 5, fill: "#8B5CF6", stroke: "#FFF", strokeWidth: 2 }}
                      />
                      {/* Kurva Putih Putus-putus Pembanding */}
                      <Line
                        type="monotone"
                        dataKey="saldoDenganTagihan"
                        stroke="#F3EEFF"
                        strokeWidth={2}
                        strokeDasharray="5 5"
                        dot={false}
                      />
                    </LineChart>
                  ) : (
                    <LineChart
                      data={trend7Days}
                      margin={{ top: 10, right: 12, left: -12, bottom: 2 }}
                    >
                      <CartesianGrid
                        vertical={false}
                        stroke="rgba(224,212,255,0.08)"
                        strokeDasharray="3 5"
                      />
                      <XAxis
                        dataKey="day"
                        tick={{ fontSize: 11, fill: "#B2AAC8" }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <YAxis
                        tickFormatter={(v) => `${Math.round(v / 1000000)}jt`}
                        tick={{ fontSize: 11, fill: "#B2AAC8" }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <Tooltip
                        formatter={(val) => [formatRupiah(val), "Saldo Kas"]}
                        contentStyle={{
                          backgroundColor: "rgba(18, 12, 30, 0.94)",
                          borderRadius: "12px",
                          border: "1px solid rgba(224,212,255,0.2)",
                          color: "#F8F7FC",
                          fontSize: "12px",
                          fontWeight: 600,
                        }}
                      />
                      <Line
                        type="monotone"
                        dataKey="kasAkhir"
                        stroke="#8B5CF6"
                        strokeWidth={2.6}
                        dot={{ r: 3.5, fill: "#8B5CF6", strokeWidth: 0 }}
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

            {/* Peringatan Kas Minus Tanggal 25 */}
            <div className="mt-3.5 flex flex-col justify-between gap-2.5 sm:flex-row sm:items-center">
              {deficit ? (
                <>
                  <div className="clay-alert-rose flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-rose-200 tabular-nums">
                    <AlertTriangle className="h-4 w-4 shrink-0 text-rose-400" />
                    <span>
                      Tanggal {deficit.dayOfMonth} kas kurang{" "}
                      <strong className="text-white">
                        {formatRupiah(deficit.saldo)}
                      </strong>{" "}
                      ({deficit.dueNames[0] || "Sewa Tempat"})
                    </span>
                  </div>
                  {primaryReceivable && (
                    <Link
                      href="/tagihan"
                      className="clay-button-secondary shrink-0 rounded-full px-3.5 py-1.5 text-xs"
                    >
                      Tagih DP {primaryReceivable.customerName} →
                    </Link>
                  )}
                </>
              ) : (
                <div className="flex items-center gap-2 rounded-xl border border-emerald-400/30 bg-emerald-500/15 px-3.5 py-2 text-xs font-semibold text-emerald-300">
                  <CheckCircle2 className="h-4 w-4" />
                  <span>Arus kas 30 hari aman tanpa saldo minus.</span>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Baris Bawah Kiri: Rasio Usaha (ala My Goals) + Persetujuan AI (HITL) */}
        <section className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {/* Kartu Rasio Untung Bersih & Potongan Aplikasi (Persis My Goals / Business di Foto) */}
          <div className="space-y-3">
            <h2 className="px-0.5 text-base font-bold text-stone-100">
              Rasio Keuangan
            </h2>
            <div className="clay-card p-4">
              <div className="grid grid-cols-2 gap-3">
                {/* Sub-tile 1: Margin Untung Bersih */}
                <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-3.5 tabular-nums">
                  <p className="text-2xl font-bold text-white">
                    {marginPercentNum}%
                  </p>
                  <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-black/50">
                    <div
                      className="h-full rounded-full bg-violet-500"
                      style={{ width: `${marginPercentNum}%` }}
                    />
                  </div>
                  <p className="mt-2 text-[11px] font-semibold text-stone-200">
                    Untung Bersih
                  </p>
                  <p className="text-[11px] font-bold text-violet-300">
                    {formatRupiah(kpis.netProfit)}
                  </p>
                </div>

                {/* Sub-tile 2: Potongan Aplikasi */}
                <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-3.5 tabular-nums">
                  <p className="text-2xl font-bold text-white">
                    {commissionPercentNum}%
                  </p>
                  <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-black/50">
                    <div
                      className="h-full rounded-full bg-fuchsia-400"
                      style={{ width: `${Math.max(12, commissionPercentNum)}%` }}
                    />
                  </div>
                  <p className="mt-2 text-[11px] font-semibold text-stone-200">
                    Potongan Aplikasi
                  </p>
                  <p className="text-[11px] font-bold text-fuchsia-300">
                    {formatRupiah(kpis.totalCommissionCut)}
                  </p>
                </div>
              </div>

              {/* Catat Cepat Ringkas di Bawah Rasio */}
              <form
                onSubmit={handleQuickSubmit}
                className="mt-3.5 flex items-center gap-2"
              >
                <input
                  type="text"
                  value={quickText}
                  onChange={(e) => setQuickText(e.target.value)}
                  placeholder='Catat cepat: "Beli telur 5 kg 170rb"'
                  className="clay-inset flex-1 px-3 py-2 text-xs text-white"
                />
                <button
                  type="submit"
                  className="clay-button-primary shrink-0 px-3.5 py-2 text-xs"
                >
                  <Send className="h-3.5 w-3.5" />
                </button>
              </form>

              {quickDraft && (
                <div className="mt-2.5 flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-black/35 px-3 py-2 text-[11px] tabular-nums">
                  <span className="truncate font-semibold text-stone-100">
                    {quickDraft.title} ({formatRupiah(quickDraft.netAmount)})
                  </span>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setQuickDraft(null)}
                      className="rounded-lg bg-white/10 px-2 py-1 text-stone-300"
                    >
                      Batal
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        addTransaction(quickDraft);
                        setQuickDraft(null);
                        setQuickText("");
                      }}
                      className="rounded-lg bg-emerald-500 px-2.5 py-1 font-bold text-white"
                    >
                      Simpan
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Kartu Persetujuan AI (HITL) */}
          <div className="space-y-3">
            <div className="flex items-center justify-between px-0.5">
              <h2 className="text-base font-bold text-stone-100">
                Persetujuan AI (HITL)
              </h2>
              <Link
                href="/persetujuan"
                className="text-xs font-semibold text-violet-300 hover:underline"
              >
                Semua ({pendingApprovals.length})
              </Link>
            </div>

            <div className="clay-card p-4">
              {activeProposal ? (
                <>
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-xs font-bold leading-snug text-white">
                      {activeProposal.title}
                    </p>
                    <span className="shrink-0 rounded-full border border-violet-400/35 bg-violet-500/20 px-2 py-0.5 text-[10px] font-bold text-violet-300">
                      MENUNGGU
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-stone-400">
                    {activeProposal.shortImpact || activeProposal.afterLabel}
                  </p>

                  {firstAffectedMenu && (
                    <div className="mt-3 space-y-1.5">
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
                            className={`flex w-full items-center justify-between rounded-xl border px-3 py-2 text-left text-[11px] transition ${
                              isSelected
                                ? "border-violet-400/60 bg-violet-500/20 font-semibold text-white"
                                : "border-white/10 bg-white/[0.04] text-stone-300 hover:bg-white/[0.08]"
                            }`}
                          >
                            <span className="truncate">
                              {opt.shortTitle || opt.title}
                            </span>
                            {opt.highlightTag && (
                              <span className="ml-2 shrink-0 text-[10px] font-bold text-violet-300">
                                {opt.highlightTag}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  )}

                  <div className="mt-3.5 grid grid-cols-2 gap-2.5">
                    <ClickSpark sparkColor="#22C55E">
                      <button
                        type="button"
                        onClick={() => approveProposal(activeProposal.id)}
                        className="clay-button-mint w-full py-2 text-xs"
                      >
                        Setujui
                      </button>
                    </ClickSpark>
                    <button
                      type="button"
                      onClick={() => rejectProposal(activeProposal.id)}
                      className="clay-button-coral w-full py-2 text-xs"
                    >
                      Tolak
                    </button>
                  </div>
                </>
              ) : (
                <div className="py-6 text-center text-xs text-stone-300">
                  Semua usulan AI sudah ditinjau.
                </div>
              )}
            </div>
          </div>
        </section>
      </div>

      {/* ==================== KOLOM KANAN (4 KOLOM — PANEL PROFIL, KARTU SALDO EMAS-ORANYE & TAGIHAN) ==================== */}
      <div className="space-y-5 lg:col-span-4">
        <section className="clay-card flex flex-col items-center p-5 text-center">
          <ClayOwnerAvatar className="h-14 w-14 shadow-md" />
          <span className="mt-2 rounded-full border border-white/15 bg-black/35 px-2.5 py-0.5 text-[10px] font-semibold text-stone-300">
            Usaha Kuliner Aktif
          </span>
          <h2 className="mt-1.5 text-sm font-bold text-white">
            {profile.businessName}
          </h2>

          {/* 4 Tombol Aksi Bulat Kaca (Persis Transfer | Receive | Bill | Top up) */}
          <div className="mt-4 grid w-full grid-cols-4 gap-2">
            {[
              { href: "/catat", label: "Catat", icon: PenSquare },
              { href: "/persetujuan", label: "HITL", icon: ShieldCheck },
              { href: "/tagihan", label: "Tagihan", icon: Receipt },
              { href: "/rekap", label: "Rekap", icon: FileText },
            ].map((act) => {
              const Icon = act.icon;
              return (
                <Link
                  key={act.href}
                  href={act.href}
                  className="group flex flex-col items-center gap-1.5"
                >
                  <span className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-white/10 text-stone-100 transition group-hover:border-violet-400/50 group-hover:bg-violet-500/20">
                    <Icon className="h-4 w-4" />
                  </span>
                  <span className="text-[11px] font-medium text-stone-300">
                    {act.label}
                  </span>
                </Link>
              );
            })}
          </div>

          {/* Kartu Saldo Kas Ringkas — Kaca Gelap + Grain Seragam dengan Kartu Lain */}
          <div className="clay-card-sm mt-5 w-full p-4 text-left">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-stone-300">
                {profile.ownerName}
              </span>
              <span className="text-xs font-bold tracking-wide text-stone-400">
                finUMKM
              </span>
            </div>

            <div className="mt-5 flex items-end justify-between gap-2 tabular-nums">
              <div>
                <span className="block text-[10px] font-medium text-stone-400">
                  Margin Bersih
                </span>
                <span className="text-sm font-bold text-violet-300">
                  {marginPercentText}%
                </span>
              </div>

              <div className="text-right">
                <span className="block text-[10px] font-medium text-stone-400">
                  Saldo Kas Saat Iniaa
                </span>
                <span className="text-lg font-bold tracking-tight text-white">
                  {formatRupiah(kpis.currentCash)}
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Daftar Tagihan Belum Lunas (Persis Month Transaction dengan Pill Oranye) */}
        <section className="space-y-3">
          <h2 className="px-0.5 text-base font-bold text-stone-100">
            Tagihan Belum Lunas
          </h2>

          <div className="space-y-2.5">
            {unpaidReceivables.length > 0 ? (
              unpaidReceivables.slice(0, 2).map((item) => (
                <div
                  key={item.id}
                  className="clay-card-sm flex items-center justify-between gap-3 p-3.5 tabular-nums"
                >
                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold text-white">
                      {item.customerName}
                    </p>
                    <p className="truncate text-[11px] text-stone-400">
                      {item.customerType} • {item.daysInfo}
                    </p>
                  </div>
                  <span className="shrink-0 rounded-full bg-gradient-to-r from-violet-400 to-violet-500 px-3 py-1 text-xs font-bold text-white shadow">
                    {formatRupiah(item.remainingAmount)}
                  </span>
                </div>
              ))
            ) : (
              <div className="clay-card-sm p-4 text-xs font-semibold text-emerald-300">
                Semua tagihan pelanggan sudah lunas.
              </div>
            )}

            <Link
              href="/tagihan"
              className="clay-card-sm flex items-center justify-between px-4 py-3 text-xs font-semibold text-stone-100 transition hover:border-violet-400/40"
            >
              <span>Kelola & Kirim Pengingat WA</span>
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white text-stone-900">
                <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
