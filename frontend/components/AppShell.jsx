"use client";

import { useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  Bell,
  CheckCircle2,
  FileText,
  Grid,
  Info,
  LayoutGrid,
  LogOut,
  Menu,
  PencilLine,
  Receipt,
  Search,
  Settings,
  Sparkles,
  TrendingUp,
  UtensilsCrossed,
  X,
} from "lucide-react";
import { useFinance } from "@/context/FinanceContext";
import Dock from "@/components/reactbits/Dock";
import { ClayOwnerAvatar } from "@/components/ClayIllustrations";
import InteractiveClayRobot from "@/components/InteractiveClayRobot";

const BRAND_LEFT_LETTERS = [
  { char: "L", shift: "-translate-y-[1px]" },
  { char: "a", shift: "translate-y-[1.5px] scale-90" },
  { char: "b", shift: "-translate-y-[0.5px]" },
  { char: "a", shift: "translate-y-[1px] scale-95" },
];

const BRAND_RIGHT_LETTERS = [
  { char: "M", shift: "translate-y-[1px] scale-95" },
  { char: "K", shift: "-translate-y-[1px]" },
  { char: "M", shift: "translate-y-[0.5px]" },
];

const FloatingAiCopilot = dynamic(
  () => import("@/components/FloatingAiCopilot"),
  { ssr: false }
);

export default function AppShell({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const {
    profile,
    pendingApprovalsCount,
    menus,
    receivables,
    authStatus,
    authError,
    logout,
    toasts,
    dismissToast,
  } = useFinance();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);
  const isPublicRoute = ["/", "/landing", "/login"].includes(pathname);

  useEffect(() => {
    if (authStatus === "loading") return;
    if (!isPublicRoute && authStatus === "unauthenticated") {
      router.replace("/login");
    } else if (pathname === "/login" && authStatus === "authenticated") {
      router.replace("/dashboard");
    }
  }, [authStatus, isPublicRoute, pathname, router]);

  const unpaidCount = useMemo(
    () => receivables.filter((r) => r.status !== "LUNAS").length,
    [receivables]
  );

  const navItems = [
    {
      href: "/dashboard",
      label: "Beranda",
      shortLabel: "Beranda",
      icon: LayoutGrid,
      badge: pendingApprovalsCount,
    },
    {
      href: "/catat",
      label: "Catat & Tagihan",
      shortLabel: "Catat",
      icon: PencilLine,
      badge: unpaidCount,
    },
    {
      href: "/menu",
      label: "Menu & Harga",
      shortLabel: "Menu",
      icon: UtensilsCrossed,
    },
    {
      href: "/rekap",
      label: "Laporan",
      shortLabel: "Laporan",
      icon: FileText,
    },
  ];

  const mobileDockItems = navItems;

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    const items = [
      { label: "Beranda (Ringkasan Kas)", sub: "Uang kas, penjualan & hal perlu dicek", href: "/dashboard" },
      { label: "Catat Penjualan & Belanja", sub: "Tulis catatan harian & potongan aplikasi", href: "/catat" },
      { label: "Pesanan Belum Lunas (DP)", sub: "Catat pelunasan & kirim pengingat WhatsApp", href: "/catat?tab=tagihan" },
      { label: "Menu, Resep & Harga", sub: "Modal bahan & untung GoFood, Grab, Shopee", href: "/menu" },
      { label: "Laporan Untung-Rugi & PDF", sub: "Rekap 3 bulan & batas cicilan aman", href: "/rekap" },
      { label: "Perkiraan Kas 30 Hari", sub: "Jadwal sewa, gaji & biaya rutin bulanan", href: "/rekap?tab=kas" },
      { label: "Saran Penyesuaian Harga", sub: "Periksa saran kenaikan harga menu", href: "/persetujuan" },
      { label: "Data Warung & Potongan Aplikasi", sub: "Atur nama warung & potongan komisi", href: "/profil" },
      ...menus.map((m) => ({
        label: m.name,
        sub: `Menu • Harga warung Rp${m.basePrice.toLocaleString("id-ID")}`,
        href: "/menu",
      })),
      ...receivables.map((r) => ({
        label: `Pesanan ${r.customerName}`,
        sub: `${r.customerType === "LANGGANAN" ? "Pelanggan Tetap" : "Pelanggan Baru"} • Sisa Rp${r.remainingAmount.toLocaleString("id-ID")}`,
        href: "/catat?tab=tagihan",
      })),
    ];
    return items
      .filter(
        (it) =>
          it.label.toLowerCase().includes(q) || it.sub.toLowerCase().includes(q)
      )
      .slice(0, 5);
  }, [searchQuery, menus, receivables]);

  const toastOverlay = (
    <div
      aria-live="polite"
      className="no-print pointer-events-none fixed right-3 top-4 z-[60] flex w-[calc(100%-1.5rem)] max-w-md flex-col gap-2.5 sm:right-5 sm:top-5"
    >
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            initial={{ opacity: 0, y: -12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.96 }}
            className="pointer-events-auto relative flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3.5 text-sm font-bold text-[#0F172A] shadow-[0_18px_42px_-10px_rgba(15,23,42,0.22)]"
          >
            <div className="flex min-w-0 items-center gap-3">
              <span
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                  t.variant === "info"
                    ? "bg-teal-50"
                    : "bg-emerald-50"
                }`}
              >
                {t.variant === "info" ? (
                  <Info className="h-5 w-5 text-[#0D9488]" />
                ) : (
                  <CheckCircle2 className="h-5 w-5 text-[#15803D]" />
                )}
              </span>
              <span className="leading-snug text-[#0F172A]">
                {t.message}
              </span>
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
              {t.action && (
                <button
                  type="button"
                  onClick={() => {
                    dismissToast(t.id);
                    t.action.onClick?.();
                  }}
                  className="rounded-full bg-[#1E3A5F] px-3.5 py-1.5 text-xs font-bold text-white transition hover:bg-[#152B47] active:scale-95"
                >
                  {t.action.label || "Urungkan"}
                </button>
              )}
              <button
                type="button"
                onClick={() => dismissToast(t.id)}
                aria-label="Tutup notifikasi"
                className="rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );

  if (isPublicRoute) {
    return (
      <>
        {toastOverlay}
        {children}
      </>
    );
  }

  if (authStatus !== "authenticated") {
    return (
      <div className="flex min-h-screen items-center justify-center px-4 text-center">
        <div className="clay-card max-w-sm p-6">
          <p className="text-sm font-bold text-stone-100">
            {authStatus === "loading"
              ? "Memeriksa sesi dan memuat data usaha..."
              : authError || "Sesi tidak aktif. Mengarahkan ke halaman masuk..."}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      {toastOverlay}

      <div className="flex w-full flex-col px-3.5 pb-28 pt-3.5 sm:px-5 lg:px-8 lg:pb-28 lg:pt-6">
        {/* Area Utama (Full Width — Navigasi Dipindah ke Floating Bottom Dock) */}
        <div className="min-w-0 flex-1">
          {/* Top Bar Terpadu (Mobile, Tablet & Desktop): Pencarian + Hamburger Menu */}
          <header className="no-print relative mb-5 lg:mb-6">
            <div className="flex items-center justify-between gap-3">
              <Link
                href="/dashboard"
                className="flex flex-col items-start rounded-2xl pt-3 transition hover:opacity-95 sm:pt-3.5"
              >
                <span
                  aria-label="LabaUMKM"
                  className="relative z-10 flex select-none items-baseline leading-[0.82]"
                >
                  {/* L a b a */}
                  <span className="pointer-events-none flex shrink-0 items-baseline overflow-visible">
                    {BRAND_LEFT_LETTERS.map((item, idx) => (
                      <span
                        key={`nav-l-${item.char}-${idx}`}
                        className={`inline-block origin-center scale-y-[1.18] text-[20px] font-black tracking-[-0.055em] text-[#1E3A5F] sm:text-[24px] ${item.shift}`}
                        style={{
                          textShadow: "1.5px 2px 0px rgba(13, 148, 136, 0.9)",
                        }}
                      >
                        {item.char}
                      </span>
                    ))}
                  </span>

                  {/* U + Maskot Ayam 3D Diam (Tidak Bergerak) */}
                  <span className="relative mx-[1.5px] inline-flex shrink-0 items-end justify-center overflow-visible">
                    <span className="pointer-events-none absolute bottom-[6%] -left-[4%] z-10 -translate-x-1/2 -rotate-[6deg]">
                      <InteractiveClayRobot
                        size="sm"
                        peekPose
                        still
                        className="!h-10 !w-10 sm:!h-12 sm:!w-12"
                      />
                    </span>
                    <span
                      className="pointer-events-none relative z-20 inline-block origin-center scale-y-[1.18] text-[22px] font-black tracking-[-0.05em] text-[#1E3A5F] sm:text-[26px]"
                      style={{
                        textShadow: "1.5px 2px 0px rgba(13, 148, 136, 0.9)",
                      }}
                    >
                      U
                    </span>
                  </span>

                  {/* M K M */}
                  <span className="pointer-events-none relative flex shrink-0 items-baseline overflow-visible">
                    {BRAND_RIGHT_LETTERS.map((item, idx) => (
                      <span
                        key={`nav-r-${item.char}-${idx}`}
                        className={`inline-block origin-center scale-y-[1.18] text-[19.5px] font-black tracking-[-0.055em] text-[#1E3A5F] sm:text-[23.5px] ${item.shift}`}
                        style={{
                          textShadow: "1.5px 2px 0px rgba(13, 148, 136, 0.9)",
                        }}
                      >
                        {item.char}
                      </span>
                    ))}
                  </span>
                </span>
              </Link>

              <div className="flex items-center gap-2 sm:gap-2.5">
                {/* Kotak Pencarian Langsung (Tablet & Desktop) */}
                <div className="relative hidden lg:block lg:w-72">
                  <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onFocus={() => setSearchFocused(true)}
                    onBlur={() => setTimeout(() => setSearchFocused(false), 160)}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Cari menu, pelanggan, halaman..."
                    className="clay-inset w-full rounded-full py-2.5 pl-10 pr-4 text-sm font-medium text-clay-ink placeholder:text-slate-400"
                  />

                  {searchFocused && searchResults.length > 0 && (
                    <div className="absolute right-0 top-12 z-50 w-80 overflow-hidden rounded-2xl border border-slate-200 bg-white p-1.5 shadow-[0_18px_40px_-10px_rgba(15,23,42,0.22)]">
                      {searchResults.map((res, idx) => (
                        <button
                          key={`desk-${res.href}-${idx}`}
                          type="button"
                          onMouseDown={() => {
                            router.push(res.href);
                            setSearchQuery("");
                          }}
                          className="flex w-full flex-col rounded-xl px-3.5 py-2.5 text-left hover:bg-slate-100"
                        >
                          <span className="text-sm font-bold text-[#0F172A]">
                            {res.label}
                          </span>
                          <span className="text-xs text-slate-500">
                            {res.sub}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Tombol Langsung Saran Harga (Terlihat Jelas tanpa Harus Cari di Menu) */}
                <Link
                  href="/persetujuan"
                  className={`clay-button-secondary relative inline-flex min-h-[40px] items-center gap-2 rounded-full px-3.5 py-2 text-xs font-bold sm:text-sm ${
                    pathname === "/persetujuan" ? "border-[#1E3A5F] text-[#1E3A5F]" : ""
                  }`}
                >
                  <Bell className="h-4 w-4 text-[#1E3A5F]" />
                  <span className="hidden sm:inline">Saran Harga</span>
                  {pendingApprovalsCount > 0 && (
                    <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-amber-600 px-1.5 text-xs font-bold text-white tabular-nums">
                      {pendingApprovalsCount}
                    </span>
                  )}
                </Link>

                {/* Tombol Pencarian (Mobile & Tablet) */}
                <button
                  type="button"
                  onClick={() => {
                    setMobileSearchOpen((v) => !v);
                    setMobileMenuOpen(false);
                  }}
                  aria-label="Cari menu atau pelanggan"
                  className={`clay-button-secondary h-10 w-10 rounded-full p-0 lg:hidden ${
                    mobileSearchOpen ? "border-[#0D9488] text-[#0D9488]" : ""
                  }`}
                >
                  {mobileSearchOpen ? (
                    <X className="h-4 w-4" />
                  ) : (
                    <Search className="h-4 w-4" />
                  )}
                </button>

                {/* Tombol Menu Usaha / Pengaturan (Label Jelas) */}
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen((v) => !v);
                    setMobileSearchOpen(false);
                  }}
                  aria-label="Buka menu pengaturan usaha"
                  aria-expanded={mobileMenuOpen}
                  className="clay-button-secondary relative inline-flex min-h-[40px] items-center gap-2 rounded-full px-3 py-2 text-xs font-bold sm:px-4 sm:text-sm"
                >
                  {mobileMenuOpen ? (
                    <X className="h-4 w-4" />
                  ) : (
                    <Menu className="h-4 w-4" />
                  )}
                  <span className="hidden sm:inline">Pengaturan</span>
                </button>
              </div>
            </div>

            {/* Kotak Pencarian Expandable (Mobile) */}
            <AnimatePresence>
              {mobileSearchOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  className="relative mt-3 sm:hidden"
                >
                  <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    autoFocus
                    value={searchQuery}
                    onFocus={() => setSearchFocused(true)}
                    onBlur={() => setTimeout(() => setSearchFocused(false), 160)}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Cari menu, tagihan, halaman..."
                    className="clay-inset w-full rounded-2xl py-2.5 pl-10 pr-4 text-sm font-medium text-clay-ink placeholder:text-slate-400"
                  />

                  {searchResults.length > 0 && (
                    <div className="absolute left-0 right-0 top-[calc(100%+6px)] z-50 overflow-hidden rounded-2xl border border-slate-200 bg-white p-1.5 shadow-[0_18px_40px_-10px_rgba(15,23,42,0.22)]">
                      {searchResults.map((res, idx) => (
                        <button
                          key={`mob-${res.href}-${idx}`}
                          type="button"
                          onMouseDown={() => {
                            router.push(res.href);
                            setSearchQuery("");
                            setMobileSearchOpen(false);
                          }}
                          className="flex w-full flex-col rounded-xl px-3 py-2 text-left hover:bg-slate-100"
                        >
                          <span className="text-xs font-bold text-[#0F172A]">
                            {res.label}
                          </span>
                          <span className="text-[11px] text-slate-500">
                            {res.sub}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>

            {/* Dropdown Hamburger Menu (Mobile & Desktop) */}
            <AnimatePresence>
              {mobileMenuOpen && (
                <>
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onClick={() => setMobileMenuOpen(false)}
                    className="fixed inset-0 z-40 bg-slate-900/20 backdrop-blur-[1px]"
                  />
                  <motion.div
                    initial={{ opacity: 0, y: -8, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -8, scale: 0.96 }}
                    className="absolute right-0 top-13 z-50 w-72 overflow-hidden rounded-2xl border border-slate-200 bg-white p-2 shadow-[0_20px_50px_-12px_rgba(15,23,42,0.25)]"
                  >
                    <Link
                      href="/profil"
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex items-center gap-3 rounded-xl px-3.5 py-3 transition hover:bg-slate-100"
                    >
                      <ClayOwnerAvatar className="h-10 w-10 shrink-0" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-bold text-[#0F172A]">
                          Data &amp; Pengaturan Warung
                        </p>
                        <p className="truncate text-xs font-medium text-slate-500">
                          {profile.businessName}
                        </p>
                      </div>
                    </Link>

                    <div className="my-1.5 border-t border-slate-100" />

                    <Link
                      href="/persetujuan"
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex items-center justify-between gap-2 rounded-xl px-3.5 py-3 text-sm font-bold text-[#0F172A] transition hover:bg-slate-100"
                    >
                      <span className="flex items-center gap-2.5">
                        <Bell className="h-4 w-4 text-[#1E3A5F]" />
                        <span>Saran Penyesuaian Harga</span>
                      </span>
                      {pendingApprovalsCount > 0 && (
                        <span className="flex h-5 min-w-[22px] items-center justify-center rounded-full bg-amber-600 px-1.5 text-xs font-bold text-white tabular-nums">
                          {pendingApprovalsCount}
                        </span>
                      )}
                    </Link>

                    <button
                      type="button"
                      onClick={async () => {
                        setMobileMenuOpen(false);
                        await logout();
                        router.replace("/login");
                      }}
                      className="mt-0.5 flex w-full items-center gap-2.5 rounded-xl px-3.5 py-3 text-left text-sm font-bold text-rose-600 transition hover:bg-rose-50"
                    >
                      <LogOut className="h-4 w-4" />
                      <span>Keluar Akun</span>
                    </button>
                  </motion.div>
                </>
              )}
            </AnimatePresence>
          </header>

          <main>{children}</main>
        </div>
      </div>

      <Dock
        items={mobileDockItems}
        desktopItems={navItems}
        activePath={pathname}
        onOpenMore={() => setMobileMenuOpen((v) => !v)}
      />

      <FloatingAiCopilot />
    </div>
  );
}
