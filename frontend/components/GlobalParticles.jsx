"use client";

import { usePathname } from "next/navigation";
import { useTheme } from "@/context/ThemeContext";
import UmkmIconParticles from "@/components/reactbits/UmkmIconParticles";

export default function GlobalParticles() {
  const pathname = usePathname();
  const { isLight } = useTheme();

  if (pathname !== "/") {
    return null;
  }

  return (
    <div
      aria-hidden="true"
      className="no-print pointer-events-none fixed inset-0 z-0"
    >
      <UmkmIconParticles
        colors={
          isLight
            ? ["#1D4ED8", "#334155", "#2563EB"]
            : ["#ffffff", "#bfdbfe", "#60a5fa"]
        }
        iconCount={52}
        dotCount={95}
        speed={0.28}
        parallaxStrength={26}
        lightMode={isLight}
      />
    </div>
  );
}
