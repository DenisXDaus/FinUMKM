"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  BarChart3,
  Bell,
  Clock,
  FileText,
  Globe,
  Instagram,
  Linkedin,
  LogIn,
  Mail,
  Menu,
  MessageCircle,
  Receipt,
  Share2,
  ShieldCheck,
  Sparkles,
  Store,
  TrendingUp,
  UtensilsCrossed,
  X,
  Zap,
} from "lucide-react";
import { useFinance } from "@/context/FinanceContext";
import { useTheme } from "@/context/ThemeContext";
import InteractiveClayRobot from "@/components/InteractiveClayRobot";
import ThemeToggle from "@/components/ThemeToggle";
import ClickSpark from "@/components/reactbits/ClickSpark";
import Magnet from "@/components/reactbits/Magnet";
import { formatRupiah } from "@/utils/format";

export default function LandingPage() {
  const prefersReducedMotion = useReducedMotion();
  const { isLight } = useTheme();
  const { kpis, pendingApprovalsCount, receivables } = useFinance();

  const [isScrolled, setIsScrolled] = useState(false);
  const [islandHovered, setIslandHovered] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("beranda");

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setIsScrolled(y > 48);

      const kendaliEl = document.getElementById("kendali");
      const ekosistemEl = document.getElementById("ekosistem");
      if (kendaliEl && y + 260 >= kendaliEl.offsetTop) {
        setActiveSection("kendali");
      } else if (ekosistemEl && y + 260 >= ekosistemEl.offsetTop) {
        setActiveSection("ekosistem");
      } else {
        setActiveSection("beranda");
      }
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const unpaidTotal = receivables
    .filter((r) => r.status !== "LUNAS")
    .reduce((sum, r) => sum + r.remainingAmount, 0);

  const letterColor = isLight ? "text-black" : "text-white";
  const letters = [
    { char: "f", color: letterColor, offset: "z-10" },
    { char: "i", color: letterColor, offset: "-ml-1 sm:-ml-1.5 z-20" },
    { char: "n", color: letterColor, offset: "-ml-1 sm:-ml-1.5 z-10" },
    {
      char: "U",
      color: letterColor,
      offset: "-ml-1.5 sm:-ml-2 translate-y-4 sm:translate-y-6 z-30",
    },
    { char: "M", color: letterColor, offset: "-ml-1.5 sm:-ml-2 z-20" },
    { char: "K", color: letterColor, offset: "-ml-1.5 sm:-ml-2 z-10" },
    { char: "M", color: letterColor, offset: "-ml-2 sm:-ml-3 z-20" },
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
      tone: "text-violet-300 bg-violet-500/20",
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
      tone: "text-fuchsia-300 bg-fuchsia-500/20",
    },
  ];

  return (
    <div className="relative min-h-screen overflow-x-hidden px-3 pt-5 pb-0 sm:px-6 sm:pt-8 lg:px-10 lg:pt-10">
      {/* ==================== DYNAMIC ISLAND GLASSMORPHISM NAVBAR ==================== */}
      <div className="pointer-events-none fixed inset-x-0 top-0 z-50 flex justify-center px-3 pt-3.5 sm:px-6 sm:pt-4">
        <motion.header
          layout
          onMouseEnter={() => setIslandHovered(true)}
          onMouseLeave={() => setIslandHovered(false)}
          animate={
            prefersReducedMotion
              ? undefined
              : {
                  scale: isScrolled && islandHovered ? 1.025 : 1,
                  y: isScrolled ? 2 : 0,
                }
          }
          transition={{
            layout: { type: "spring", stiffness: 280, damping: 28, mass: 0.9 },
            scale: { type: "spring", stiffness: 360, damping: 24 },
            y: { type: "spring", stiffness: 300, damping: 26 },
          }}
          className={`pointer-events-auto flex items-center justify-between rounded-full backdrop-blur-2xl backdrop-saturate-150 transition-[background-color,border-color,box-shadow,padding,gap] duration-500 ${
            isScrolled
              ? isLight
                ? "w-auto gap-4 border border-white/95 bg-white/65 px-3.5 py-2 shadow-[0_18px_42px_-10px_rgba(15,23,42,0.18),0_0_0_1px_rgba(15,23,42,0.06),inset_0_1.5px_1px_rgba(255,255,255,1),inset_0_-1px_0_rgba(255,255,255,0.6)] sm:gap-6 sm:px-5"
                : "w-auto gap-4 border border-white/35 bg-white/[0.16] px-3.5 py-2 shadow-[0_22px_50px_-10px_rgba(0,0,0,0.65),inset_0_1.5px_1px_rgba(255,255,255,0.52),inset_0_-1px_0_rgba(255,255,255,0.16)] sm:gap-6 sm:px-5"
              : isLight
              ? "w-full max-w-6xl gap-4 border border-white/90 bg-white/50 px-5 py-3 shadow-[0_14px_34px_-12px_rgba(15,23,42,0.12),0_0_0_1px_rgba(15,23,42,0.05),inset_0_1.5px_1px_rgba(255,255,255,0.96),inset_0_-1px_0_rgba(255,255,255,0.5)] sm:px-7"
              : "w-full max-w-6xl gap-4 border border-white/30 bg-white/[0.12] px-5 py-3 shadow-[0_16px_38px_-12px_rgba(0,0,0,0.55),inset_0_1.5px_1px_rgba(255,255,255,0.45),inset_0_-1px_0_rgba(255,255,255,0.14)] sm:px-7"
          }`}
        >
          {/* Brand + Dynamic Island Live Indicator */}
          <Link
            href="/"
            className="flex shrink-0 items-center gap-2 text-sm font-bold tracking-[0.22em] text-stone-100 sm:text-base"
          >
            <span
              className={`inline-block rounded-full transition-all duration-300 ${
                isScrolled
                  ? isLight
                    ? "h-2 w-2 bg-black/80"
                    : "h-2 w-2 bg-white shadow-[0_0_10px_rgba(255,255,255,0.95)]"
                  : "h-0 w-0 opacity-0"
              }`}
            />
            <span>finUMKM</span>
          </Link>

          {/* Menu Navigasi Tengah */}
          <nav
            aria-label="Navigasi Landing Page"
            className={`hidden items-center font-semibold tracking-wider text-stone-200 transition-all duration-300 md:flex ${
              isScrolled ? "gap-1 text-[11px]" : "gap-5 text-xs"
            }`}
          >
            {[
              { id: "beranda", href: "#beranda", label: "BERANDA", isRoute: false },
              { id: "ekosistem", href: "#ekosistem", label: "FITUR", isRoute: false },
              { id: "kendali", href: "#kendali", label: "TENTANG", isRoute: false },
              { id: "dashboard", href: "/dashboard", label: "DASBOR", isRoute: true },
            ].map((item) => {
              const isActive = !item.isRoute && activeSection === item.id;
              const cls = `rounded-full px-3 py-1 transition-all duration-300 ${
                isActive
                  ? isLight
                    ? "bg-black/10 text-black"
                    : "bg-white/25 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.4)]"
                  : isLight
                  ? "hover:bg-black/5 hover:text-black"
                  : "hover:bg-white/15 hover:text-white"
              }`;
              return item.isRoute ? (
                <Link key={item.id} href={item.href} className={cls}>
                  {item.label}
                </Link>
              ) : (
                <a key={item.id} href={item.href} className={cls}>
                  {item.label}
                </a>
              );
            })}
          </nav>

          {/* Aksi Kanan: Toggle Tema + Tombol Masuk + Hamburger Mobile */}
          <div className="flex shrink-0 items-center gap-2">
            <ThemeToggle compact={isScrolled} />
            <Link
              href="/login"
              className={`hidden items-center justify-center gap-1.5 rounded-full border font-semibold backdrop-blur-md transition-all duration-300 sm:inline-flex ${
                isLight
                  ? "border-black/15 bg-black/85 px-3.5 py-1.5 text-xs text-white hover:bg-black"
                  : "border-white/40 bg-white/20 px-3.5 py-1.5 text-xs text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.45)] hover:bg-white/30"
              }`}
            >
              <LogIn className="h-3.5 w-3.5" />
              <span>Masuk</span>
            </Link>
            <button
              type="button"
              onClick={() => setMobileNavOpen((v) => !v)}
              aria-label={mobileNavOpen ? "Tutup menu navigasi" : "Buka menu navigasi"}
              aria-expanded={mobileNavOpen}
              className={`inline-flex h-9 w-9 items-center justify-center rounded-full border backdrop-blur-md transition-all duration-200 md:hidden ${
                isLight
                  ? "border-black/15 bg-white/80 text-black hover:bg-white"
                  : "border-white/35 bg-white/20 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.45)] hover:bg-white/30"
              }`}
            >
              {mobileNavOpen ? (
                <X className="h-4 w-4" />
              ) : (
                <Menu className="h-4 w-4" />
              )}
            </button>
          </div>
        </motion.header>
      </div>

      {/* Dropdown Hamburger Mobile (Ekspansi Dynamic Island Glassmorphism) */}
      <AnimatePresence>
        {mobileNavOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileNavOpen(false)}
              className="fixed inset-0 z-40 bg-black/30 backdrop-blur-[2px] md:hidden"
            />
            <motion.div
              initial={
                prefersReducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, y: -14, scale: 0.94 }
              }
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={
                prefersReducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, y: -10, scale: 0.95 }
              }
              transition={{ type: "spring", stiffness: 320, damping: 26 }}
              className={`fixed inset-x-3 top-20 z-50 mx-auto max-w-md rounded-3xl p-4 backdrop-blur-2xl backdrop-saturate-150 md:hidden ${
                isLight
                  ? "border border-white/95 bg-white/80 shadow-[0_22px_48px_-12px_rgba(15,23,42,0.22),inset_0_1.5px_1px_rgba(255,255,255,1)]"
                  : "border border-white/35 bg-white/[0.16] shadow-[0_24px_54px_-12px_rgba(0,0,0,0.72),inset_0_1.5px_1px_rgba(255,255,255,0.5)]"
              }`}
            >
              <nav aria-label="Menu Mobile Landing Page" className="flex flex-col gap-1.5">
                {[
                  { id: "beranda", href: "#beranda", label: "Beranda", isRoute: false },
                  { id: "ekosistem", href: "#ekosistem", label: "Fitur", isRoute: false },
                  { id: "kendali", href: "#kendali", label: "Tentang", isRoute: false },
                  { id: "dashboard", href: "/dashboard", label: "Dasbor", isRoute: true },
                ].map((item) => {
                  const isActive = !item.isRoute && activeSection === item.id;
                  const cls = `flex items-center justify-between rounded-2xl px-4 py-2.5 text-sm font-semibold transition ${
                    isActive
                      ? isLight
                        ? "bg-black/10 text-black"
                        : "bg-white/25 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.35)]"
                      : isLight
                      ? "text-stone-800 hover:bg-black/5"
                      : "text-white/90 hover:bg-white/15"
                  }`;
                  return item.isRoute ? (
                    <Link
                      key={item.id}
                      href={item.href}
                      onClick={() => setMobileNavOpen(false)}
                      className={cls}
                    >
                      <span>{item.label}</span>
                      <ArrowRight className="h-3.5 w-3.5 opacity-70" />
                    </Link>
                  ) : (
                    <a
                      key={item.id}
                      href={item.href}
                      onClick={() => setMobileNavOpen(false)}
                      className={cls}
                    >
                      <span>{item.label}</span>
                    </a>
                  );
                })}

                <div className={`my-1.5 h-px ${isLight ? "bg-black/10" : "bg-white/20"}`} />

                <Link
                  href="/login"
                  onClick={() => setMobileNavOpen(false)}
                  className={`flex items-center justify-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-bold transition ${
                    isLight
                      ? "bg-black text-white hover:bg-black/90"
                      : "border border-white/40 bg-white/25 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.45)] hover:bg-white/35"
                  }`}
                >
                  <LogIn className="h-4 w-4" />
                  <span>Masuk ke Aplikasi</span>
                </Link>
              </nav>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <div className="relative mx-auto max-w-6xl space-y-20 sm:space-y-24">
        {/* ==================== 1. HERO STAGE (GLASSMORPHISM + ROBOT 3D SETENGAH BADAN) ==================== */}
        <section className="px-2 pb-6 pt-16 sm:px-4 sm:pb-8 sm:pt-20 lg:px-6 lg:pb-10 lg:pt-20">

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
                aria-label="finUMKM"
                className="mt-2 flex flex-wrap items-baseline select-none leading-none"
              >
                {letters.map((item, idx) => (
                  <span
                    key={`${item.char}-${idx}`}
                    className={`relative inline-block text-5xl font-bold tracking-tight sm:text-7xl lg:text-[84px] ${item.color} ${item.offset}`}
                    style={{
                      textShadow: isLight
                        ? "0 8px 18px rgba(0, 0, 0, 0.14), 0 2px 4px rgba(0, 0, 0, 0.08)"
                        : "0 12px 26px rgba(0, 0, 0, 0.55), 0 2px 6px rgba(0, 0, 0, 0.35)",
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
                <ClickSpark sparkColor="#F3EEFF">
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

                
              </div>
            </div>

            {/* Kanan: Podium Miring Kaca + Robot Barista 3D Setengah Badan */}
            <div className="relative flex flex-col items-center justify-center pt-2 lg:col-span-5">
              <div className="relative flex items-center justify-center">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-1 h-28 w-60 rounded-[1.75rem] border border-white/20 bg-gradient-to-br from-stone-200/20 via-stone-300/12 to-violet-300/10 backdrop-blur-md shadow-[0_24px_48px_rgba(0,0,0,0.45)] sm:h-32 sm:w-72"
                  style={{
                    transform: "skewY(-6deg) rotate(-1deg)",
                  }}
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute h-48 w-48 rounded-full bg-violet-400/20 blur-3xl"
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
            <div className="flex min-h-[310px] flex-col justify-between p-5 lg:col-span-4">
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
              </div>

              <div>
                <FileText className="h-6 w-6 text-violet-300" />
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
            <div className="flex min-h-[310px] flex-col justify-between p-5 lg:col-span-8">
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
              </div>

              <div>
                <Bell className="h-6 w-6 text-violet-300" />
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
            <div className="flex min-h-[320px] flex-col justify-between p-5 lg:col-span-8">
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
                    stroke={isLight ? "rgba(109,40,217,0.25)" : "rgba(224,212,255,0.22)"}
                    strokeWidth="2"
                  />
                  <path
                    d="M265 95 C330 95, 365 28, 455 28"
                    stroke={isLight ? "rgba(109,40,217,0.22)" : "rgba(224,212,255,0.2)"}
                    strokeWidth="2"
                  />
                  <path
                    d="M265 95 C330 95, 365 72, 455 72"
                    stroke={isLight ? "rgba(109,40,217,0.22)" : "rgba(224,212,255,0.2)"}
                    strokeWidth="2"
                  />
                  <path
                    d="M265 95 C330 95, 365 118, 455 118"
                    stroke={isLight ? "rgba(109,40,217,0.22)" : "rgba(224,212,255,0.2)"}
                    strokeWidth="2"
                  />
                  <path
                    d="M265 95 C330 95, 365 162, 455 162"
                    stroke={isLight ? "rgba(109,40,217,0.22)" : "rgba(224,212,255,0.2)"}
                    strokeWidth="2"
                  />

                  {/* Garis Pulsa Cahaya Violet Mengalir */}
                  <path
                    d="M92 95 H265"
                    stroke={isLight ? "#7C3AED" : "#A78BFA"}
                    strokeWidth="2.5"
                    strokeDasharray="16 80"
                    className={prefersReducedMotion ? "" : "animate-pulse"}
                  />
                  <path
                    d="M265 95 C330 95, 365 28, 455 28"
                    stroke={isLight ? "#7C3AED" : "#A78BFA"}
                    strokeWidth="2.2"
                    strokeDasharray="14 70"
                    className={prefersReducedMotion ? "" : "animate-pulse"}
                  />
                  <path
                    d="M265 95 C330 95, 365 72, 455 72"
                    stroke={isLight ? "#10B981" : "#34D399"}
                    strokeWidth="2.2"
                    strokeDasharray="14 70"
                    className={prefersReducedMotion ? "" : "animate-pulse"}
                  />

                  {/* Node Kiri: Pemilik Warung */}
                  <circle
                    cx="78"
                    cy="95"
                    r="24"
                    fill={isLight ? "rgba(139,92,246,0.16)" : "rgba(139,92,246,0.16)"}
                    stroke={isLight ? "#7C3AED" : "rgba(167,139,250,0.65)"}
                    strokeWidth="1.8"
                  />
                  <text
                    x="78"
                    y="99"
                    textAnchor="middle"
                    fill={isLight ? "#3B0764" : "#F8F7FC"}
                    fontSize="11"
                    fontWeight="700"
                  >
                    Kasir
                  </text>

                  {/* Node Hub Tengah: finUMKM AI */}
                  <circle
                    cx="265"
                    cy="95"
                    r="30"
                    fill={isLight ? "#7C3AED" : "rgba(139,92,246,0.28)"}
                    stroke={isLight ? "#6D28D9" : "#A78BFA"}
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
                    finUMKM
                  </text>

                  {/* 4 Node Kanan: GoFood, GrabFood, ShopeeFood, WA Tagihan */}
                  {[
                    { y: 28, label: "GoFood", stroke: "#10B981" },
                    { y: 72, label: "GrabFood", stroke: "#8B5CF6" },
                    { y: 118, label: "Shopee", stroke: "#F59E0B" },
                    { y: 162, label: "WA DP", stroke: "#3B82F6" },
                  ].map((node) => (
                    <g key={node.label}>
                      <rect
                        x="452"
                        y={node.y - 16}
                        width="88"
                        height="32"
                        rx="16"
                        fill={isLight ? "rgba(255,255,255,0.88)" : "rgba(24,19,16,0.75)"}
                        stroke={node.stroke}
                        strokeOpacity="0.72"
                        strokeWidth="1.5"
                      />
                      <text
                        x="496"
                        y={node.y + 4}
                        textAnchor="middle"
                        fill={isLight ? "#141126" : "#F8F7FC"}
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
                <Share2 className="h-6 w-6 text-violet-300" />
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
            <div className="flex min-h-[320px] flex-col justify-between p-5 lg:col-span-4">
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
                      <span className="font-bold text-stone-50">88%</span>
                    </div>
                    <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                      <div className="h-full w-[88%] rounded-full bg-violet-500" />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-[11px] text-stone-300">
                      <span>Kesiapan Kas 30 Hari</span>
                      <span className="font-bold text-stone-50">76%</span>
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
                      <div className="h-full w-full rounded-full bg-fuchsia-300" />
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-4">
                <BarChart3 className="h-6 w-6 text-violet-300" />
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
          <div className="grid grid-cols-1 gap-8 p-2 sm:p-4 lg:grid-cols-12 lg:items-center lg:p-6">
            {/* Panel Kiri */}
            <div className="space-y-5 lg:col-span-5">
              {/* 7 Titik Aksen Hangat seperti di Referensi */}
              <div className="flex items-center gap-1.5" aria-hidden="true">
                {Array.from({ length: 7 }).map((_, i) => (
                  <span
                    key={i}
                    className={`h-1.5 w-1.5 rounded-full ${
                      i < 4 ? "bg-violet-500" : "bg-violet-500/35"
                    }`}
                  />
                ))}
              </div>

              <h3 className="text-2xl font-bold leading-tight text-stone-50 sm:text-3xl">
                Pantau seluruh siklus kas warung dalam satu layar
              </h3>

              <p className="text-xs leading-relaxed text-stone-300 sm:text-sm">
                Bangun kebiasaan pencatatan yang ringan setiap tutup warung.
                finUMKM merangkum riwayat transaksi, menandai bahan yang naik
                harga, dan mengingatkan tagihan pelanggan sebelum sewa jatuh tempo.
              </p>

              <div className="grid grid-cols-2 gap-4 pt-1">
                <div>
                  <span className="flex h-8 w-8 items-center justify-center rounded-xl border border-violet-400/30 bg-violet-500/20 text-violet-300">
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
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-violet-500 text-white">
                    <Sparkles className="h-4 w-4" />
                  </span>
                  <span>Buka Dasbor Warung</span>
                </Link>
              </div>
            </div>

            {/* Panel Kanan: Pratinjau Live Command Center */}
            <div className="lg:col-span-7">
              <div className="p-2 sm:p-4">
                {/* Header Mini Dashboard */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-4">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-500/20 text-violet-300">
                      <Store className="h-4 w-4" />
                    </span>
                    <div>
                      <p className="text-xs font-bold text-stone-100">
                        Pusat Kendali finUMKM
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
                      <span className="text-lg font-bold text-stone-50">
                        {pendingApprovalsCount} Usulan
                      </span>
                      <span className="rounded-full bg-fuchsia-500/20 px-2 py-0.5 text-[10px] font-semibold text-fuchsia-300">
                        Perlu Dicek
                      </span>
                    </div>
                  </div>

                  <div className="rounded-xl border border-white/10 bg-white/[0.04] p-3.5">
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-stone-400">
                      TAGIHAN BELUM LUNAS
                    </span>
                    <div className="mt-1.5 flex items-center gap-2">
                      <span className="text-lg font-bold text-stone-50">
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
                    <span className="text-xl font-bold text-stone-50">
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
                        <stop offset="0%" stopColor="#8B5CF6" stopOpacity="0.34" />
                        <stop offset="100%" stopColor="#8B5CF6" stopOpacity="0.01" />
                      </linearGradient>
                    </defs>
                    <path
                      d="M0 54 C55 58, 95 26, 155 34 C215 42, 245 58, 295 36 C345 14, 380 12, 420 26 L420 74 L0 74 Z"
                      fill="url(#cmdCurveGrad)"
                    />
                    <path
                      d="M0 54 C55 58, 95 26, 155 34 C215 42, 245 58, 295 36 C345 14, 380 12, 420 26"
                      stroke="#A78BFA"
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
                      <span className="rounded-md bg-violet-500/20 px-2 py-0.5 text-[10px] font-semibold text-violet-300">
                        3 Opsi Solusi
                      </span>
                    </div>
                    <Link
                      href="/persetujuan"
                      className="text-[11px] font-semibold text-violet-300 hover:underline"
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

        {/* ==================== 4. FOOTER MINIMALIS DENGAN GIANT WORDMARK ==================== */}
        <footer className="pt-12 sm:pt-16">
          {/* Baris Atas: 4 Kolom */}
          <div className="grid grid-cols-1 gap-10 md:grid-cols-12 md:gap-8">
            {/* Kolom 1: Brand + Garis Vertikal + Deskripsi */}
            <div className="flex items-start gap-3.5 md:col-span-5">
              <div className="flex flex-col items-center pt-0.5">
                <span className="flex h-6 w-6 items-center justify-center rounded-md bg-violet-500 text-white shadow-sm">
                  <Sparkles className="h-3.5 w-3.5" />
                </span>
                <span
                  aria-hidden="true"
                  className="mt-2 h-16 w-px bg-gradient-to-b from-violet-400/80 to-transparent"
                />
              </div>

              <div className="max-w-xs space-y-2">
                <p className="text-base font-bold tracking-tight text-stone-50">
                  finUMKM
                </p>
                <p className="text-xs leading-relaxed text-stone-400">
                  Asisten keuangan harian untuk UMKM kuliner. Pantau omzet,
                  potongan aplikasi pesan-antar, dan arus kas 30 hari dengan
                  lebih tenang.
                </p>
              </div>
            </div>

            {/* Kolom 2: JELAJAHI */}
            <div className="space-y-3 md:col-span-2">
              <h3 className="text-[11px] font-bold uppercase tracking-[0.16em] text-stone-100">
                Jelajahi
              </h3>
              <ul className="space-y-2 text-xs text-stone-400">
                <li>
                  <a href="#beranda" className="transition hover:text-violet-300">
                    Beranda
                  </a>
                </li>
                <li>
                  <a href="#ekosistem" className="transition hover:text-violet-300">
                    Fitur
                  </a>
                </li>
                <li>
                  <Link href="/dashboard" className="transition hover:text-violet-300">
                    Dasbor
                  </Link>
                </li>
              </ul>
            </div>

            {/* Kolom 3: LAYANAN */}
            <div className="space-y-3 md:col-span-2">
              <h3 className="text-[11px] font-bold uppercase tracking-[0.16em] text-stone-100">
                Layanan
              </h3>
              <ul className="space-y-2 text-xs text-stone-400">
                <li>
                  <Link href="/catat" className="transition hover:text-violet-300">
                    Catat Cepat
                  </Link>
                </li>
                <li>
                  <Link href="/persetujuan" className="transition hover:text-violet-300">
                    Persetujuan AI
                  </Link>
                </li>
                <li>
                  <Link href="/prediksi" className="transition hover:text-violet-300">
                    Prediksi Kas
                  </Link>
                </li>
              </ul>
            </div>

            {/* Kolom 4: HUBUNGI KAMI */}
            <div className="space-y-3 md:col-span-3">
              <h3 className="text-[11px] font-bold uppercase tracking-[0.16em] text-stone-100">
                Hubungi Kami
              </h3>
              <ul className="space-y-2 text-xs text-stone-400">
                <li>
                  <a
                    href="mailto:halo@finumkm.id"
                    className="transition hover:text-violet-300"
                  >
                    Email
                  </a>
                </li>
                <li>
                  <Link href="/tagihan" className="transition hover:text-violet-300">
                    WhatsApp
                  </Link>
                </li>
                <li className="text-stone-400">Indonesia • Tech League 2026</li>
              </ul>
            </div>
          </div>

          {/* Baris Tengah: Copyright — Garis Horizontal — Ikon Sosial */}
          <div className="mt-12 flex flex-wrap items-center gap-4">
            <p className="shrink-0 text-xs text-stone-400">© 2026 finUMKM</p>

            <div
              aria-hidden="true"
              className={`h-px flex-1 ${
                isLight ? "bg-violet-950/15" : "bg-white/15"
              }`}
            />

            <div className="flex items-center gap-3 text-stone-300">
              <a
                href="#beranda"
                aria-label="Website finUMKM"
                className="transition hover:text-violet-300"
              >
                <Globe className="h-4 w-4" />
              </a>
              <a
                href="mailto:halo@finumkm.id"
                aria-label="Email finUMKM"
                className="transition hover:text-violet-300"
              >
                <Mail className="h-4 w-4" />
              </a>
              <Link
                href="/tagihan"
                aria-label="WhatsApp finUMKM"
                className="transition hover:text-violet-300"
              >
                <MessageCircle className="h-4 w-4" />
              </Link>
              <a
                href="#ekosistem"
                aria-label="LinkedIn finUMKM"
                className="transition hover:text-violet-300"
              >
                <Linkedin className="h-4 w-4" />
              </a>
              <a
                href="#kendali"
                aria-label="Instagram finUMKM"
                className="transition hover:text-violet-300"
              >
                <Instagram className="h-4 w-4" />
              </a>
            </div>
          </div>

          {/* Baris Bawah: Giant Wordmark Terpotong Halus di Tepi Bawah */}
          <div className="mt-10 overflow-hidden select-none">
            <p
              aria-hidden="true"
              className={`-mb-[0.14em] text-center text-[17.5vw] font-extrabold leading-[0.82] tracking-[-0.04em] lg:text-[185px] ${
                isLight ? "text-black" : "text-white"
              }`}
            >
              finUMKM
            </p>
          </div>
        </footer>
      </div>
    </div>
  );
}
