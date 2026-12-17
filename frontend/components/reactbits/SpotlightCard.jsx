"use client";

/**
 * React Bits - SpotlightCard (Unified with MagicBento global light engine)
 */
export default function SpotlightCard({
  children,
  className = "",
  onClick,
}) {
  return (
    <div
      onClick={onClick}
      className={`clay-card relative overflow-hidden ${className}`}
    >
      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
}
