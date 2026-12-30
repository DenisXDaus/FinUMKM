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
import {
  ClayBowlLogo,
  ClayOwnerAvatar,
} from "@/components/ClayIllustrations";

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

  const navItems = [
    {
      href: "/dashboard",
      label: "Dasbor",
      shortLabel: "Dasbor",
      icon: LayoutGrid,
    },
    {
      href: "/catat",
      label: "Catat Cepat",
      shortLabel: "Catat",
      icon: PencilLine,
    },
    {
      href: "/persetujuan",
      label:
        pendingApprovalsCount > 0
          ? `Persetujuan AI (${pendingApprovalsCount})`
          : "Persetujuan AI",
      shortLabel: "Persetujuan",
      icon: Sparkles,
      badge: pendingApprovalsCount,
    },
    {
      href: "/menu-aplikasi",
      label: "Menu & Aplikasi",
      shortLabel: "Menu",
      icon: UtensilsCrossed,
    },
    {
      href: "/tagihan",
      label: "Tagihan & Pelunasan",
      shortLabel: "Tagihan",
      icon: Receipt,
    },
    {
      href: "/prediksi",
      label: "Prediksi Kas",
      shortLabel: "Prediksi",
      icon: TrendingUp,
    },
    {
      href: "/rekap",
      label: "Rekap PDF",
      shortLabel: "Rekap",
      icon: FileText,
    },
  ];

  const mobileDockItems = [
    navItems[0],
    navItems[1],
    navItems[2],
    navItems[4],
    {
      id: "more-menu",
      label: "Menu Lain",
      shortLabel: "Lainnya",
      icon: Grid,
      isMoreTrigger: true,
      isActive:
        ["/menu-aplikasi", "/prediksi", "/rekap", "/profil"].includes(pathname) ||
        mobileMenuOpen,
      onClick: () => setMobileMenuOpen((v) => !v),
    },
  ];

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    const items = [
      { label: "Dasbor Utama", sub: "Ringkasan usaha", href: "/dashboard" },
      { label: "Catat Cepat & Potongan", sub: "Input rekap harian", href: "/catat" },
      { label: "Persetujuan AI (HITL)", sub: "Tinjau usulan harga & resep", href: "/persetujuan" },
      { label: "Menu, HPP & Komisi Aplikasi", sub: "GoFood, GrabFood, ShopeeFood", href: "/menu-aplikasi" },
      { label: "Tagihan & Pengingat WA", sub: "Bu Sari & Kantor Pak Budi", href: "/tagihan" },
      { label: "Prediksi Arus Kas 30 Hari", sub: "Jadwal sewa tanggal 25", href: "/prediksi" },
      { label: "Rekap Laba Rugi & PDF", sub: "Laporan 3 bulan & cicilan aman", href: "/rekap" },
      { label: "Profil Usaha & Preset Komisi", sub: "Pengaturan warung", href: "/profil" },
      ...menus.map((m) => ({
        label: m.name,
        sub: `Menu • Harga warung Rp${m.basePrice.toLocaleString("id-ID")}`,
        href: "/menu-aplikasi",
      })),
      ...receivables.map((r) => ({
        label: `Tagihan ${r.customerName}`,
        sub: `${r.customerType} • Sisa Rp${r.remainingAmount.toLocaleString("id-ID")}`,
        href: "/tagihan",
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
      className="no-print pointer-events-none fixed right-3 top-4 z-[60] flex w-[calc(100%-1.5rem)] max-w-md flex-col gap-2.5 sm:right-5 sm:top-5 lg:inset-0 lg:right-0 lg:top-0 lg:w-auto lg:max-w-none lg:items-center lg:justify-center"
    >
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            initial={{ opacity: 0, y: -14, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.94 }}
            className="pointer-events-auto relative flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3.5 text-sm font-semibold text-[#0F172A] shadow-[0_18px_42px_-10px_rgba(15,23,42,0.22)] lg:min-h-[240px] lg:w-[290px] lg:flex-col lg:items-center lg:justify-center lg:gap-4 lg:rounded-3xl lg:p-6 lg:text-center lg:shadow-[0_28px_70px_-14px_rgba(15,23,42,0.28)]"
          >
            <div className="flex min-w-0 items-center gap-2.5 lg:flex-col lg:gap-3">
              <span
                className={`flex shrink-0 items-center justify-center lg:h-14 lg:w-14 lg:rounded-2xl ${
                  t.variant === "info"
                    ? "lg:bg-teal-50"
                    : "lg:bg-emerald-50"
                }`}
              >
                {t.variant === "info" ? (
                  <Info className="h-5 w-5 text-[#0D9488] lg:h-7 lg:w-7" />
                ) : (
                  <CheckCircle2 className="h-5 w-5 text-[#15803D] lg:h-7 lg:w-7" />
                )}
              </span>
              <span className="leading-snug text-[#0F172A] lg:text-base lg:font-bold">
                {t.message}
              </span>
            </div>

            <div className="flex shrink-0 items-center gap-2 lg:w-full lg:justify-center">
              {t.action && (
                <button
                  type="button"
                  onClick={() => {
                    dismissToast(t.id);
                    t.action.onClick?.();
                  }}
                  className="rounded-full bg-[#1E3A5F] px-3.5 py-1.5 text-xs font-bold text-white transition hover:bg-[#152B47] active:scale-95 lg:w-full lg:py-2.5 lg:text-sm"
                >
                  {t.action.label || "Urungkan"}
                </button>
              )}
              <button
                type="button"
                onClick={() => dismissToast(t.id)}
                aria-label="Tutup notifikasi"
                className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 lg:absolute lg:right-3.5 lg:top-3.5"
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
          {/* Top Bar Mobile */}
          <header className="no-print mb-4 flex items-center justify-between gap-2 lg:hidden">
            <Link href="/dashboard" className="flex items-center gap-2.5">
              <ClayBowlLogo className="h-10 w-10 shrink-0 drop-shadow-sm" />
              <div>
                <span className="block text-base font-bold leading-tight text-stone-50">
                  finUMKM
                </span>
                <span className="block text-[11px] font-medium text-stone-400">
                  {profile.businessName}
                </span>
              </div>
            </Link>

            <div className="flex items-center gap-2">
              <Link
                href="/persetujuan"
                aria-label="Notifikasi Persetujuan AI"
                className="clay-button-secondary relative h-9 w-9 rounded-full p-0"
              >
                <Bell className="h-4 w-4 text-stone-200" />
                {pendingApprovalsCount > 0 && (
                  <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-blue-500 px-1 text-[10px] font-bold text-white tabular-nums">
                    {pendingApprovalsCount}
                  </span>
                )}
              </Link>
            </div>
          </header>

          {/* Top Bar Desktop */}
          <header className="no-print mb-6 hidden items-center justify-between gap-4 lg:flex">
            <Link
              href="/dashboard"
              className="flex items-center gap-3 rounded-2xl transition hover:opacity-95"
            >
              <ClayBowlLogo className="h-10 w-10 shrink-0 drop-shadow-sm" />
              <div className="min-w-0">
                <span className="block text-[17px] font-bold tracking-tight text-stone-50">
                  finUMKM
                </span>
                <span className="block text-[11px] font-medium text-stone-400">
                  {profile.businessName}
                </span>
              </div>
            </Link>

            <div className="flex items-center gap-3">
              <div className="relative w-64">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-stone-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onFocus={() => setSearchFocused(true)}
                  onBlur={() => setTimeout(() => setSearchFocused(false), 160)}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari menu, tagihan..."
                  className="clay-inset w-full rounded-full py-2 pl-9 pr-3.5 text-xs font-medium text-stone-100 placeholder:text-stone-400"
                />

                {searchFocused && searchResults.length > 0 && (
                  <div className="clay-card-sm absolute right-0 top-11 z-50 w-72 overflow-hidden p-1.5">
                    {searchResults.map((res, idx) => (
                      <button
                        key={`${res.href}-${idx}`}
                        type="button"
                        onMouseDown={() => {
                          router.push(res.href);
                          setSearchQuery("");
                        }}
                        className="flex w-full flex-col rounded-xl px-3 py-2 text-left hover:bg-white/10"
                      >
                        <span className="text-xs font-semibold text-stone-100">
                          {res.label}
                        </span>
                        <span className="text-[11px] text-stone-400">
                          {res.sub}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <Link
                href="/persetujuan"
                aria-label="Notifikasi Persetujuan AI"
                className="clay-button-secondary relative h-9 w-9 rounded-full p-0"
              >
                <Bell className="h-4 w-4 text-stone-200" />
                {pendingApprovalsCount > 0 && (
                  <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-blue-500 px-1 text-[10px] font-bold text-white tabular-nums">
                    {pendingApprovalsCount}
                  </span>
                )}
              </Link>

              <Link
                href="/profil"
                title="Profil Usaha & Komisi"
                className="flex items-center gap-2 rounded-full border border-white/15 bg-white/10 py-1 pl-1 pr-3 transition hover:border-blue-400/50"
              >
                <ClayOwnerAvatar className="h-7 w-7 shrink-0" />
                <span className="max-w-[120px] truncate text-xs font-semibold text-stone-100">
                  Profil
                </span>
              </Link>

              <Link
                href="/login"
                onClick={async (event) => {
                  event.preventDefault();
                  await logout();
                  router.replace("/login");
                }}
                title="Keluar"
                aria-label="Keluar"
                className="clay-button-secondary h-9 w-9 rounded-full p-0 text-stone-300 hover:text-rose-400"
              >
                <LogOut className="h-4 w-4" />
              </Link>
            </div>
          </header>

          <main>{children}</main>
        </div>
      </div>

      {/* Drawer Navigasi Lengkap Mobile */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileMenuOpen(false)}
              className="no-print fixed inset-0 z-40 bg-black/45 backdrop-blur-[2px] lg:hidden"
            />
            <motion.div
              initial={{ opacity: 0, y: 30, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 24, scale: 0.96 }}
              className="no-print clay-card fixed inset-x-3 bottom-24 z-50 p-4 lg:hidden"
            >
              <div className="mb-3 flex items-center justify-between">
                <span className="text-xs font-bold text-stone-300">
                  Menu Lengkap FinUMKM
                </span>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  className="clay-button-secondary h-7 w-7 rounded-full p-0"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {[
                  ...navItems,
                  { href: "/profil", label: "Profil Usaha", icon: Settings },
                  { href: "/login", label: "Halaman Login", icon: LogOut },
                ].map((item) => {
                  const Icon = item.icon;
                  const active =
                    item.href === "/dashboard"
                      ? pathname === "/dashboard"
                      : pathname.startsWith(item.href);
                  if (item.href === "/login") {
                    return (
                      <button
                        key={item.href}
                        type="button"
                        onClick={async () => {
                          await logout();
                          router.replace("/login");
                          setMobileMenuOpen(false);
                        }}
                        className="clay-button-secondary flex items-center justify-start gap-2 rounded-2xl px-3 py-2.5 text-xs font-semibold"
                      >
                        <Icon className="h-4 w-4 shrink-0" />
                        <span className="truncate">Keluar</span>
                      </button>
                    );
                  }
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className={`flex items-center gap-2 rounded-2xl px-3 py-2.5 text-xs font-semibold ${
                        active
                          ? "clay-button-primary justify-start text-white"
                          : "clay-button-secondary justify-start"
                      }`}
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      <span className="truncate">{item.label}</span>
                    </Link>
                  );
                })}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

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
