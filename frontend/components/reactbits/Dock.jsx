"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";

/**
 * React Bits - Dock (Dark Frosted Glassmorphism Mobile Bottom Nav)
 */
export default function Dock({ items = [], activePath = "/", onOpenMore }) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <nav
      aria-label="Navigasi Bawah Mobile"
      className="no-print fixed bottom-3 left-1/2 z-40 w-[calc(100%-1.25rem)] max-w-md -translate-x-1/2 lg:hidden"
    >
      <div className="clay-card flex items-center justify-between rounded-[1.6rem] px-2 py-1.5">
        {items.map((item) => {
          const Icon = item.icon;
          const isActive =
            item.href === "/"
              ? activePath === "/"
              : item.href
              ? activePath.startsWith(item.href)
              : item.isActive;

          const pill = (
            <motion.div
              whileTap={prefersReducedMotion ? undefined : { scale: 0.92 }}
              className={`relative flex min-w-[60px] flex-col items-center justify-center rounded-[1.15rem] px-2.5 py-1.5 text-[11px] font-semibold transition-all ${
                isActive
                  ? "bg-violet-500/25 text-white ring-1 ring-violet-400/45 shadow-[0_6px_16px_rgba(139,92,246,0.32)]"
                  : "text-stone-400 hover:text-white"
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
        })}
      </div>
    </nav>
  );
}
