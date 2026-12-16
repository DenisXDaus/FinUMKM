"use client";

/**
 * React Bits - ShinyText (JS-TW Variant adapted for Light Pastel AI Status Pills)
 * Sumber katalog: reactbits.dev/text-animations/shiny-text
 */
export default function ShinyText({ text = "", disabled = false, className = "" }) {
  return (
    <span
      className={`inline-block bg-clip-text text-transparent ${
        disabled ? "" : "animate-shiny-text"
      } ${className}`}
      style={{
        backgroundImage:
          "linear-gradient(115deg, #1D4ED8 0%, #3B82F6 38%, #7DD3FC 50%, #3B82F6 62%, #1E40AF 100%)",
      }}
    >
      {text}
    </span>
  );
}
