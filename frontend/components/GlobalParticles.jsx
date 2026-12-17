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
            ? ["#3B82F6", "#64748B", "#475569"]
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
