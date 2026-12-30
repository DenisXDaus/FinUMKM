"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";

/**
 * React Bits - Dock (Floating Glassmorphism Bottom Nav — Mobile & Desktop)
 */
export default function Dock({
  items = [],
  desktopItems = null,
  activePath = "/",
  onOpenMore,
}) {
  const prefersReducedMotion = useReducedMotion();

  const renderItem = (item) => {
    const Icon = item.icon;
    const isActive =
      item.href === "/dashboard" || item.href === "/"
        ? activePath === item.href
        : item.href
        ? activePath.startsWith(item.href)
        : item.isActive;

    const pill = (
      <motion.div
        whileTap={prefersReducedMotion ? undefined : { scale: 0.94 }}
        className={`relative flex min-h-[50px] min-w-[70px] flex-col items-center justify-center rounded-[1.15rem] px-3 py-2 text-xs font-bold transition-all lg:min-w-[96px] lg:px-4 lg:py-2.5 lg:text-[13px] ${
          isActive
            ? "bg-[#1E3A5F] text-white shadow-md"
            : "text-slate-700 hover:bg-slate-100 hover:text-[#1E3A5F]"
        }`}
      >
        <div className="relative">
          <Icon className="h-5 w-5 stroke-[2.1]" />
          {item.badge > 0 && (
            <span className="absolute -right-2.5 -top-1.5 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-red-600 px-1 text-[11px] font-bold text-white tabular-nums shadow">
              {item.badge}
            </span>
          )}
        </div>
        <span className="mt-1 truncate leading-tight">
          {item.shortLabel || item.label}
        </span>
      </motion.div>
    );

    if (item.onClick || item.isMoreTrigger) {
      return (
        <button
          key={item.id || item.label}
          type="button"
          onClick={item.onClick || onOpenMore}
          className="focus:outline-none"
        >
          {pill}
        </button>
      );
    }

    return (
      <Link key={item.href} href={item.href} className="focus:outline-none">
        {pill}
      </Link>
    );
  };

  return (
    <nav
      aria-label="Navigasi Bawah"
      className="no-print fixed bottom-3 left-1/2 z-40 w-[calc(100%-1.25rem)] max-w-md -translate-x-1/2 lg:bottom-5 lg:w-auto lg:max-w-none"
    >
      {/* Mobile Dock (< lg) */}
      <div className="clay-card flex items-center justify-between rounded-[1.6rem] px-2 py-1.5 lg:hidden">
        {items.map(renderItem)}
      </div>

      {/* Desktop Dock (>= lg) — Semua 7 Menu Utama */}
      <div className="clay-card hidden items-center gap-1.5 rounded-[1.75rem] px-3 py-2 lg:flex">
        {(desktopItems || items).map(renderItem)}
      </div>
    </nav>
  );
}
