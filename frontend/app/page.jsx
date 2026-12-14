"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  BarChart3,
  Bell,
  Clock,
  FileText,
  LogIn,
  MessageCircle,
  Receipt,
  Share2,
  ShieldCheck,
  Sparkles,
  Store,
  TrendingUp,
  UtensilsCrossed,
  Zap,
} from "lucide-react";
import { useFinance } from "@/context/FinanceContext";
import InteractiveClayRobot from "@/components/InteractiveClayRobot";
import ClickSpark from "@/components/reactbits/ClickSpark";
import Magnet from "@/components/reactbits/Magnet";
import { formatRupiah } from "@/utils/format";

export default function LandingPage() {
  const prefersReducedMotion = useReducedMotion();
  const { kpis, pendingApprovalsCount, receivables } = useFinance();

  const unpaidTotal = receivables
    .filter((r) => r.status !== "LUNAS")
    .reduce((sum, r) => sum + r.remainingAmount, 0);

  const letters = [
    { char: "U", color: "text-stone-50", offset: "z-10" },
    { char: "E", color: "text-orange-400", offset: "-ml-1.5 sm:-ml-2 z-20" },
    { char: "M", color: "text-stone-50", offset: "-ml-1.5 sm:-ml-2 z-10" },
    {
      char: "K",
      color: "text-stone-50",
      offset: "-ml-2 sm:-ml-3 translate-y-4 sm:translate-y-6 z-30",
    },
    { char: "A", color: "text-orange-400", offset: "-ml-2 sm:-ml-3 z-20" },
    { char: "E", color: "text-stone-50", offset: "-ml-1.5 sm:-ml-2 z-10" },
    { char: "M", color: "text-orange-400", offset: "-ml-2 sm:-ml-3 z-20" },
  ];

  const liveLogs = [
    {
      title: "GoFood_Rekap_Siang.trx",
      desc: "15 Nasi Goreng • Komisi 20% + Rp1.000 otomatis dipotong.",
    },
    {
      title: "DP_BuSari_Katering.json",
      desc: "Masuk Rp500.000 • Sisa Rp500.000 tercatat ke Tagihan.",
    },
    {
      title: "Telur_5kg_Pasar.log",
      desc: "Belanja Rp170.000 • Kenaikan +21,4% terdeteksi otomatis.",
    },
  ];

  const hitlAlerts = [
    {
      icon: Zap,
      title: "Kenaikan Harga Telur (+21,4%)",
      time: "2m lalu",
      desc: "3 opsi solusi HPP siap ditinjau untuk Nasi Goreng & Nasi Kotak.",
      tone: "text-orange-300 bg-orange-500/20",
    },
    {
      icon: ShieldCheck,
      title: "Margin GoFood Terdeteksi Tipis",
      time: "5m lalu",
      desc: "Usulan penyesuaian harga Es Teh Manis ke Rp8.000 siap disetujui.",
      tone: "text-emerald-300 bg-emerald-500/20",
    },
    {
      icon: Bell,
      title: "Peringatan Sewa Tempat Tgl 25",
      time: "10m lalu",
      desc: "Kas diprediksi kurang Rp800.000 — bisa ditutup dari DP Bu Sari.",
      tone: "text-amber-300 bg-amber-500/20",
    },
  ];

  return (
    <div className="relative min-h-screen overflow-x-hidden px-3 py-5 sm:px-6 sm:py-8 lg:px-10 lg:py-10">
      {/* Dekorasi Bokeh Hangat Tepi Luar */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden"
      >
        <div className="absolute -left-24 -top-24 h-80 w-80 rounded-full bg-orange-500/20 blur-[90px]" />
        <div className="absolute -right-24 top-1/4 h-96 w-96 rounded-full bg-amber-500/15 blur-[110px]" />
        <div className="absolute bottom-0 left-1/3 h-72 w-96 rounded-full bg-orange-700/20 blur-[100px]" />
      </div>

      <div className="relative mx-auto max-w-6xl space-y-20 sm:space-y-24">
        {/* ==================== 1. HERO STAGE (GLASSMORPHISM + ROBOT 3D SETENGAH BADAN) ==================== */}
        <section className="clay-card rounded-[2rem] px-5 py-6 sm:px-10 sm:py-8 lg:px-12 lg:py-10">
          {/* Header Navigasi Minimalis */}
          <header className="flex items-center justify-between gap-4">
            <Link
              href="/"
              className="text-sm font-bold tracking-[0.28em] text-stone-100 sm:text-base"
            >
              UEMKAEM
            </Link>

            <nav className="hidden items-center gap-7 text-xs font-semibold tracking-wider text-stone-300 md:flex">
              <a href="#beranda" className="text-white transition hover:text-orange-300">
                BERANDA
              </a>
              <a href="#ekosistem" className="transition hover:text-orange-300">
                FITUR
              </a>
              <a href="#kendali" className="transition hover:text-orange-300">
                TENTANG
              </a>
              <Link href="/dashboard" className="transition hover:text-orange-300">
                DASBOR
              </Link>
            </nav>

            <div className="flex items-center gap-2">
              <Link
                href="/login"
                className="clay-button-secondary rounded-full px-3.5 py-1.5 text-xs font-semibold text-stone-100"
              >
                <LogIn className="h-3.5 w-3.5" />
                <span>Masuk</span>
              </Link>
            </div>
          </header>

          {/* Hero Split 2 Kolom */}
          <div
            id="beranda"
            className="mt-8 grid grid-cols-1 items-center gap-10 pb-4 lg:mt-12 lg:grid-cols-12 lg:gap-6 lg:pb-6"
          >
            {/* Kiri: Tipografi Bertumpuk Oversized */}
            <div className="lg:col-span-7">
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-stone-300 sm:text-sm">
                KELOLA USAHA KULINER
              </p>

              <h1
                aria-label="UEMKAEM"
                className="mt-2 flex flex-wrap items-baseline select-none leading-none"
              >
                {letters.map((item, idx) => (
                  <span
                    key={`${item.char}-${idx}`}
                    className={`relative inline-block text-5xl font-bold tracking-tight sm:text-7xl lg:text-[84px] ${item.color} ${item.offset}`}
                    style={{
                      textShadow:
                        "0 12px 26px rgba(0, 0, 0, 0.55), 0 2px 6px rgba(0, 0, 0, 0.35)",
                    }}
                  >
                    {item.char}
                  </span>
                ))}
              </h1>

              <p className="mt-8 max-w-md text-xs leading-relaxed text-stone-300 sm:mt-10 sm:text-sm">
                Asisten keuangan harian yang ramah pemilik warung &amp; katering.
                Catat penjualan pakai bahasa sehari-hari, pantau potongan GoFood,
                GrabFood &amp; ShopeeFood, serta jaga arus kas 30 hari tetap aman.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <ClickSpark sparkColor="#FDBA74">
                  <Magnet padding={24} magnetStrength={4}>
                    <Link
                      href="/dashboard"
                      className="clay-button-primary rounded-full px-7 py-3 text-xs font-bold uppercase tracking-wider sm:text-sm"
                    >
                      <span>Mulai Sekarang</span>
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </Magnet>
                </ClickSpark>

                <Link
                  href="/login"
                  className="clay-button-secondary rounded-full px-5 py-3 text-xs font-semibold text-stone-200"
                >
                  Coba Halaman Login
                </Link>
              </div>
            </div>

            {/* Kanan: Podium Miring Kaca + Robot Barista 3D Setengah Badan */}
            <div className="relative flex flex-col items-center justify-center pt-2 lg:col-span-5">
              <div className="relative flex items-center justify-center">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-1 h-28 w-60 rounded-[1.75rem] border border-white/20 bg-gradient-to-br from-stone-200/20 via-stone-300/12 to-orange-300/10 backdrop-blur-md shadow-[0_24px_48px_rgba(0,0,0,0.45)] sm:h-32 sm:w-72"
                  style={{
                    transform: "skewY(-6deg) rotate(-1deg)",
                  }}
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute h-48 w-48 rounded-full bg-orange-400/20 blur-3xl"
                />
                <div
                  title="Klik robot untuk melihat ekspresinya!"
                  className="relative z-10"
                >
                  <InteractiveClayRobot
                    size="xl"
                    halfBody
                    interactivePoke
                  />
                </div>
              </div>

              <p className="mt-4 text-center text-[11px] font-medium text-stone-400">
                Gerakkan kursor atau klik robot barista untuk menyapa
              </p>
            </div>
          </div>
        </section>

        {/* ==================== 2. BENTO GRID 4 PILAR ("EKOSISTEM CERDAS") ==================== */}
        <section id="ekosistem" className="space-y-10">
          {/* Judul Bagian (Gaya "Intelligent Infrastructure" dengan aksen italic + garis bawah) */}
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight text-stone-50 sm:text-4xl lg:text-[42px]">
              Ekosistem Cerdas
            </h2>
            <p className="mt-4 text-xs leading-relaxed text-stone-400 sm:text-sm">
              Jelajahi pilar utama yang membuat pengelolaan keuangan UMKM kuliner
              lebih rapi, transparan, dan aman dari kebocoran margin.
            </p>
          </div>

          {/* Grid Bento Asimetris 2 Baris (4 + 8, lalu 8 + 4 — persis referensi!) */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            {/* KARTU 1 (4 Kolom): Catat Cepat AI (Stacked Log Cards seperti Smart Mobility) */}
            <div className="clay-card flex min-h-[310px] flex-col justify-between p-5 lg:col-span-4">
              <div className="relative space-y-2.5 overflow-hidden pb-6">
                {liveLogs.map((log, idx) => (
                  <motion.div
                    key={log.title}
                    initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: idx * 0.1 }}
                    className={`rounded-xl border border-white/10 bg-black/35 px-3.5 py-2.5 ${
                      idx === 2 ? "opacity-45" : idx === 1 ? "opacity-80" : "opacity-100"
                    }`}
                  >
                    <p className="text-[11px] font-bold text-stone-100">
                      {log.title}
                    </p>
                    <p className="mt-0.5 text-[10px] leading-snug text-stone-400">
                      {log.desc}
                    </p>
                  </motion.div>
                ))}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[#241D18] to-transparent"
                />
              </div>

              <div>
                <FileText className="h-6 w-6 text-orange-300" />
                <h3 className="mt-2.5 text-base font-bold text-stone-50">
                  Catat Cepat Harian
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-stone-400">
                  Tulis rekap bahasa sehari-hari, potongan komisi aplikasi dan sisa
                  DP otomatis terpilah rapi.
                </p>
              </div>
            </div>

            {/* KARTU 2 (8 Kolom): Persetujuan AI & Alert Feed (seperti Public Safety) */}
            <div className="clay-card flex min-h-[310px] flex-col justify-between p-5 lg:col-span-8">
              <div className="relative mx-auto w-full max-w-lg space-y-2.5 overflow-hidden pb-6">
                {hitlAlerts.map((al, idx) => {
                  const Icon = al.icon;
                  return (
                    <motion.div
                      key={al.title}
                      initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: idx * 0.12 }}
                      className={`flex items-center gap-3 rounded-xl border border-white/10 bg-black/35 px-3.5 py-2.5 ${
                        idx === 2 ? "opacity-55" : idx === 1 ? "opacity-85" : "opacity-100"
                      }`}
                    >
                      <span
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${al.tone}`}
                      >
                        <Icon className="h-4 w-4" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <p className="truncate text-xs font-bold text-stone-100">
                            {al.title}
                          </p>
                          <span className="shrink-0 text-[10px] text-stone-400">
                            {al.time}
                          </span>
                        </div>
                        <p className="truncate text-[11px] text-stone-400">
                          {al.desc}
                        </p>
                      </div>
                    </motion.div>
                  );
                })}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[#241D18] to-transparent"
                />
              </div>

              <div>
                <Bell className="h-6 w-6 text-orange-300" />
                <h3 className="mt-2.5 text-base font-bold text-stone-50">
                  Persetujuan AI &amp; Deteksi Risiko
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-stone-400">
                  Peringatan kenaikan harga bahan baku, margin aplikasi tipis, dan
                  prediksi kas minus lengkap dengan tombol Setujui / Edit / Tolak.
                </p>
              </div>
            </div>

            {/* KARTU 3 (8 Kolom): Hub Multi-Kanal dengan Garis Lengkung Bercahaya (seperti Eco Management) */}
            <div className="clay-card flex min-h-[320px] flex-col justify-between p-5 lg:col-span-8">
              <div className="relative flex flex-1 items-center justify-center py-4">
                <svg
                  viewBox="0 0 560 190"
                  fill="none"
                  className="h-44 w-full max-w-xl"
                  aria-hidden="true"
                >
                  {/* Jalur melengkung dari Kiri -> Hub Tengah -> 4 Kanal Kanan */}
                  <path
                    d="M92 95 H265"
                    stroke="rgba(255,240,224,0.22)"
                    strokeWidth="2"
                  />
                  <path
                    d="M265 95 C330 95, 365 28, 455 28"
                    stroke="rgba(255,240,224,0.2)"
                    strokeWidth="2"
                  />
                  <path
                    d="M265 95 C330 95, 365 72, 455 72"
                    stroke="rgba(255,240,224,0.2)"
                    strokeWidth="2"
                  />
                  <path
                    d="M265 95 C330 95, 365 118, 455 118"
                    stroke="rgba(255,240,224,0.2)"
                    strokeWidth="2"
                  />
                  <path
                    d="M265 95 C330 95, 365 162, 455 162"
                    stroke="rgba(255,240,224,0.2)"
                    strokeWidth="2"
                  />

                  {/* Garis Pulsa Cahaya Oranye Mengalir */}
                  <path
                    d="M92 95 H265"
                    stroke="#FB923C"
                    strokeWidth="2.5"
                    strokeDasharray="16 80"
                    className={prefersReducedMotion ? "" : "animate-pulse"}
                  />
                  <path
                    d="M265 95 C330 95, 365 28, 455 28"
                    stroke="#FB923C"
                    strokeWidth="2.2"
                    strokeDasharray="14 70"
                    className={prefersReducedMotion ? "" : "animate-pulse"}
                  />
                  <path
                    d="M265 95 C330 95, 365 72, 455 72"
                    stroke="#34D399"
                    strokeWidth="2.2"
                    strokeDasharray="14 70"
                    className={prefersReducedMotion ? "" : "animate-pulse"}
                  />

                  {/* Node Kiri: Pemilik Warung */}
                  <circle
                    cx="78"
                    cy="95"
                    r="24"
                    fill="rgba(249,115,22,0.16)"
                    stroke="rgba(251,146,60,0.55)"
                    strokeWidth="1.6"
                  />
                  <text
                    x="78"
                    y="99"
                    textAnchor="middle"
                    fill="#FAF7F2"
                    fontSize="11"
                    fontWeight="700"
                  >
                    Kasir
                  </text>

                  {/* Node Hub Tengah: UEMKAEM AI */}
                  <circle
                    cx="265"
                    cy="95"
                    r="30"
                    fill="rgba(249,115,22,0.28)"
                    stroke="#FB923C"
                    strokeWidth="2"
                  />
                  <text
                    x="265"
                    y="99"
                    textAnchor="middle"
                    fill="#FFFFFF"
                    fontSize="11"
                    fontWeight="700"
                  >
                    UEMKAEM
                  </text>

                  {/* 4 Node Kanan: GoFood, GrabFood, ShopeeFood, WA Tagihan */}
                  {[
                    { y: 28, label: "GoFood", stroke: "#34D399" },
                    { y: 72, label: "GrabFood", stroke: "#FB923C" },
                    { y: 118, label: "Shopee", stroke: "#FBBF24" },
                    { y: 162, label: "WA DP", stroke: "#60A5FA" },
                  ].map((node) => (
                    <g key={node.label}>
                      <rect
                        x="452"
                        y={node.y - 16}
                        width="88"
                        height="32"
                        rx="16"
                        fill="rgba(24,19,16,0.75)"
                        stroke={node.stroke}
                        strokeOpacity="0.65"
                        strokeWidth="1.5"
                      />
                      <text
                        x="496"
                        y={node.y + 4}
                        textAnchor="middle"
                        fill="#FAF7F2"
                        fontSize="11"
                        fontWeight="600"
                      >
                        {node.label}
                      </text>
                    </g>
                  ))}
                </svg>
              </div>

              <div>
                <Share2 className="h-6 w-6 text-orange-300" />
                <h3 className="mt-2.5 text-base font-bold text-stone-50">
                  Integrasi Multi-Kanal Pesan-Antar
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-stone-400">
                  Bandingkan untung bersih per porsi di makan langsung, GoFood,
                  GrabFood, dan ShopeeFood dengan saran harga khusus aplikasi.
                </p>
              </div>
            </div>

            {/* KARTU 4 (4 Kolom): Aktivitas & Progress Bar (seperti Digital Governance) */}
            <div className="clay-card flex min-h-[320px] flex-col justify-between p-5 lg:col-span-4">
              <div className="rounded-2xl border border-white/10 bg-black/35 p-4 tabular-nums">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-stone-100">
                    Kesehatan Warung
                  </span>
                  <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
                    +46,7% Margin
                  </span>
                </div>

                <div className="mt-4 space-y-3.5">
                  <div>
                    <div className="flex justify-between text-[11px] text-stone-300">
                      <span>Margin Untung Bersih</span>
                      <span className="font-bold text-white">88%</span>
                    </div>
                    <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                      <div className="h-full w-[88%] rounded-full bg-orange-400" />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-[11px] text-stone-300">
                      <span>Kesiapan Kas 30 Hari</span>
                      <span className="font-bold text-white">76%</span>
                    </div>
                    <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                      <div className="h-full w-[76%] rounded-full bg-emerald-400" />
                    </div>
                  </div>

                  <div className="opacity-65">
                    <div className="flex justify-between text-[11px] text-stone-400">
                      <span>Rekap Siap Cetak PDF</span>
                      <span>100%</span>
                    </div>
                    <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                      <div className="h-full w-full rounded-full bg-amber-300" />
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-4">
                <BarChart3 className="h-6 w-6 text-orange-300" />
                <h3 className="mt-2.5 text-base font-bold text-stone-50">
                  Rekap 3 Bulan &amp; PDF
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-stone-400">
                  Laporan Laba Rugi rapi lengkap dengan estimasi cicilan aman 30%
                  siap cetak untuk pengajuan modal usaha.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ==================== 3. PUSAT KENDALI SHOWCASE (GAYA "REPORT A PROBLEM / COMMAND CENTER") ==================== */}
        <section id="kendali" className="space-y-10">
          {/* Judul Tengah */}
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-stone-400">
              PUSAT KENDALI KEUANGAN KULINER
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-stone-50 sm:text-4xl lg:text-[42px]">
              Cegah kas bocor di usaha Anda
            </h2>
            <p className="mt-3 text-xs leading-relaxed text-stone-400 sm:text-sm">
              Dari pencatatan harian hingga pelunasan DP pelanggan, seluruh alur
              uang warung dapat dipantau tanpa perlu paham istilah akuntansi rumit.
            </p>
          </div>

          {/* Kartu Showcase Besar 2 Kolom (Kiri Editorial Kaca + Kanan Pratinjau Command Center) */}
          <div className="clay-card grid grid-cols-1 gap-8 rounded-[2rem] p-6 sm:p-8 lg:grid-cols-12 lg:items-center lg:p-10">
            {/* Panel Kiri */}
            <div className="space-y-5 lg:col-span-5">
              {/* 7 Titik Aksen Hangat seperti di Referensi */}
              <div className="flex items-center gap-1.5" aria-hidden="true">
                {Array.from({ length: 7 }).map((_, i) => (
                  <span
                    key={i}
                    className={`h-1.5 w-1.5 rounded-full ${
                      i < 4 ? "bg-orange-400" : "bg-orange-400/35"
                    }`}
                  />
                ))}
              </div>

              <h3 className="text-2xl font-bold leading-tight text-stone-50 sm:text-3xl">
                Pantau seluruh siklus kas warung dalam satu layar
              </h3>

              <p className="text-xs leading-relaxed text-stone-300 sm:text-sm">
                Bangun kebiasaan pencatatan yang ringan setiap tutup warung.
                UEMKAEM merangkum riwayat transaksi, menandai bahan yang naik
                harga, dan mengingatkan tagihan pelanggan sebelum sewa jatuh tempo.
              </p>

              <div className="grid grid-cols-2 gap-4 pt-1">
                <div>
                  <span className="flex h-8 w-8 items-center justify-center rounded-xl border border-orange-400/30 bg-orange-500/15 text-orange-300">
                    <Clock className="h-4 w-4" />
                  </span>
                  <h4 className="mt-2 text-xs font-bold text-stone-100">
                    Riwayat 3 Bulan
                  </h4>
                  <p className="mt-0.5 text-[11px] leading-relaxed text-stone-400">
                    Laba rugi terpisah antara omzet kotor, potongan aplikasi, dan
                    belanja bahan.
                  </p>
                </div>

                <div>
                  <span className="flex h-8 w-8 items-center justify-center rounded-xl border border-emerald-400/30 bg-emerald-500/15 text-emerald-300">
                    <TrendingUp className="h-4 w-4" />
                  </span>
                  <h4 className="mt-2 text-xs font-bold text-stone-100">
                    Prediksi 30 Hari
                  </h4>
                  <p className="mt-0.5 text-[11px] leading-relaxed text-stone-400">
                    Saran tagihan DP otomatis saat saldo kas diperkirakan turun
                    sebelum tanggal 25.
                  </p>
                </div>
              </div>

              {/* Tombol Pill ala "Open a Support Ticket" */}
              <div className="pt-2">
                <Link
                  href="/dashboard"
                  className="clay-button-secondary inline-flex items-center gap-3 rounded-full py-2 pl-2 pr-5 text-xs font-bold text-stone-100"
                >
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-orange-500 text-white">
                    <Sparkles className="h-4 w-4" />
                  </span>
                  <span>Buka Dasbor Warung</span>
                </Link>
              </div>
            </div>

            {/* Panel Kanan: Pratinjau Live Command Center */}
            <div className="lg:col-span-7">
              <div className="clay-card-sm border border-white/15 bg-black/35 p-5 sm:p-6">
                {/* Header Mini Dashboard */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-4">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-orange-500/20 text-orange-300">
                      <Store className="h-4 w-4" />
                    </span>
                    <div>
                      <p className="text-xs font-bold text-stone-100">
                        Pusat Kendali UEMKAEM
                      </p>
                      <p className="flex items-center gap-1.5 text-[11px] text-emerald-300">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                        Pemantauan Langsung Warung Nusantara Berkah
                      </p>
                    </div>
                  </div>
                  <span className="rounded-full border border-emerald-400/30 bg-emerald-500/15 px-2.5 py-1 text-[10px] font-bold text-emerald-300">
                    Sistem Aktif
                  </span>
                </div>

                {/* 2 Kartu Metrik Mini */}
                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 tabular-nums">
                  <div className="rounded-xl border border-white/10 bg-white/[0.04] p-3.5">
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-stone-400">
                      USULAN MENUNGGU HITL
                    </span>
                    <div className="mt-1.5 flex items-center gap-2">
                      <span className="text-lg font-bold text-white">
                        {pendingApprovalsCount} Usulan
                      </span>
                      <span className="rounded-full bg-amber-500/20 px-2 py-0.5 text-[10px] font-semibold text-amber-300">
                        Perlu Dicek
                      </span>
                    </div>
                  </div>

                  <div className="rounded-xl border border-white/10 bg-white/[0.04] p-3.5">
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-stone-400">
                      TAGIHAN BELUM LUNAS
                    </span>
                    <div className="mt-1.5 flex items-center gap-2">
                      <span className="text-lg font-bold text-white">
                        {formatRupiah(unpaidTotal)}
                      </span>
                      <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
                        Siap Ditagih
                      </span>
                    </div>
                  </div>
                </div>

                {/* Kurva Performa Halus */}
                <div className="mt-5 tabular-nums">
                  <span className="text-[11px] font-medium text-stone-400">
                    Untung Bersih Bulan Berjalan
                  </span>
                  <div className="mt-0.5 flex flex-wrap items-center gap-2">
                    <span className="text-xl font-bold text-white">
                      {formatRupiah(kpis.netProfit)}
                    </span>
                    <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
                      ↑ 46,7% Margin Sehat
                    </span>
                  </div>

                  <svg
                    viewBox="0 0 420 74"
                    fill="none"
                    className="mt-3 h-20 w-full"
                    aria-hidden="true"
                  >
                    <defs>
                      <linearGradient id="cmdCurveGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#F97316" stopOpacity="0.34" />
                        <stop offset="100%" stopColor="#F97316" stopOpacity="0.01" />
                      </linearGradient>
                    </defs>
                    <path
                      d="M0 54 C55 58, 95 26, 155 34 C215 42, 245 58, 295 36 C345 14, 380 12, 420 26 L420 74 L0 74 Z"
                      fill="url(#cmdCurveGrad)"
                    />
                    <path
                      d="M0 54 C55 58, 95 26, 155 34 C215 42, 245 58, 295 36 C345 14, 380 12, 420 26"
                      stroke="#FB923C"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                    />
                  </svg>
                  <p className="text-[10px] text-stone-500">Desember 2026</p>
                </div>

                {/* Baris Aksi Cepat ala Tiket */}
                <div className="mt-4 space-y-2 border-t border-white/10 pt-3.5 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-stone-200">
                        Usulan #HITL-01 (Telur Naik +21,4%)
                      </span>
                      <span className="rounded-md bg-orange-500/20 px-2 py-0.5 text-[10px] font-semibold text-orange-300">
                        3 Opsi Solusi
                      </span>
                    </div>
                    <Link
                      href="/persetujuan"
                      className="text-[11px] font-semibold text-orange-300 hover:underline"
                    >
                      Tinjau →
                    </Link>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl px-3.5 py-2 text-stone-400">
                    <span>
                      Tagihan #DP-02 (Nasi Kotak Bu Sari • Sisa Rp500.000)
                    </span>
                    <Link
                      href="/tagihan"
                      className="text-[11px] font-semibold text-emerald-300 hover:underline"
                    >
                      Pengingat WA →
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ==================== 4. PENUTUP MINIMALIS (GAYA "YOU'RE FINISHED") ==================== */}
        <footer className="flex flex-col items-center pb-10 pt-4 text-center">
          <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-stone-400">
            SIAP MENGELOLA WARUNG ANDA
          </p>
          <div
            aria-hidden="true"
            className="my-4 h-12 w-px bg-gradient-to-b from-orange-400/60 to-transparent"
          />

          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/dashboard"
              className="clay-button-primary rounded-full px-6 py-2.5 text-xs font-bold"
            >
              Masuk ke Dasbor
            </Link>
            <Link
              href="/catat"
              className="clay-button-secondary rounded-full px-5 py-2.5 text-xs"
            >
              Coba Catat Cepat
            </Link>
          </div>

          <p className="mt-6 text-[11px] text-stone-500">
            UEMKAEM v0.3 • Pengelola Keuangan UMKM Kuliner • Tech League 2026
          </p>
        </footer>
      </div>
    </div>
  );
}
