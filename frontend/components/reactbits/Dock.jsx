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
        whileTap={prefersReducedMotion ? undefined : { scale: 0.92 }}
        className={`relative flex min-w-[60px] flex-col items-center justify-center rounded-[1.15rem] px-2.5 py-1.5 text-[11px] font-semibold transition-all lg:min-w-[74px] lg:px-3.5 lg:py-2 ${
          isActive
            ? "bg-white/15 text-white ring-1 ring-white/25"
            : "text-stone-400 hover:bg-white/[0.06] hover:text-white"
        }`}
      >
        <div className="relative">
          <Icon className="h-[18px] w-[18px] stroke-[2]" />
          {item.badge > 0 && (
            <span className="absolute -right-2.5 -top-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white tabular-nums shadow">
              {item.badge}
            </span>
          )}
        </div>
        <span className="mt-0.5 truncate leading-tight">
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
