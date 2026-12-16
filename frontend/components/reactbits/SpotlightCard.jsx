"use client";

import { useRef } from "react";

/**
 * React Bits - SpotlightCard (Zero-rerender CSS variable edition)
 */
export default function SpotlightCard({
  children,
  className = "",
  spotlightColor = "rgba(139, 92, 246, 0.14)",
  onClick,
}) {
  const divRef = useRef(null);
  const spotRef = useRef(null);

  const handleMouseMove = (e) => {
    const el = divRef.current;
    const spot = spotRef.current;
    if (!el || !spot) return;
    const rect = el.getBoundingClientRect();
    spot.style.background = `radial-gradient(360px circle at ${e.clientX - rect.left}px ${e.clientY - rect.top}px, ${spotlightColor}, transparent 75%)`;
  };

  return (
    <div
      ref={divRef}
      onClick={onClick}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => {
        if (spotRef.current) spotRef.current.style.opacity = "1";
      }}
      onMouseLeave={() => {
        if (spotRef.current) spotRef.current.style.opacity = "0";
      }}
      className={`clay-card relative overflow-hidden ${className}`}
    >
      <div
        ref={spotRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 ease-out"
      />
      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
}
