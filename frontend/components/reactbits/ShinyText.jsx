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
          "linear-gradient(115deg, #4F46E5 0%, #6C63FF 38%, #C084FC 50%, #6C63FF 62%, #4338CA 100%)",
      }}
    >
      {text}
    </span>
  );
}
