"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "@/context/ThemeContext";

export default function ThemeToggle({ compact = false, className = "" }) {
  const { isLight, toggleTheme } = useTheme();

  if (compact) {
    return (
      <button
        type="button"
        onClick={(e) => toggleTheme(e)}
        aria-label={isLight ? "Ganti ke Dark Mode" : "Ganti ke Light Mode"}
        title={isLight ? "Ganti ke Dark Mode" : "Ganti ke Light Mode"}
        className={`clay-button-secondary h-9 w-9 rounded-full p-0 ${className}`}
      >
        {isLight ? (
          <Moon className="h-4 w-4 text-violet-600" />
        ) : (
          <Sun className="h-4 w-4 text-amber-300" />
        )}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={(e) => toggleTheme(e)}
      aria-label={isLight ? "Ganti ke Dark Mode" : "Ganti ke Light Mode"}
      title={isLight ? "Ganti ke Dark Mode" : "Ganti ke Light Mode"}
      className={`clay-button-secondary rounded-full px-3 py-1.5 text-xs font-semibold ${className}`}
    >
      {isLight ? (
        <>
          <Moon className="h-3.5 w-3.5 text-violet-600" />
          <span>Dark</span>
        </>
      ) : (
        <>
          <Sun className="h-3.5 w-3.5 text-amber-300" />
          <span>Light</span>
        </>
      )}
    </button>
  );
}
