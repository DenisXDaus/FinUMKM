"use client";

import { usePathname } from "next/navigation";
import { useTheme } from "@/context/ThemeContext";
import Particles from "@/components/reactbits/Particles";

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
      <Particles
        particleColors={
          isLight
            ? ["#2563EB", "#3B82F6", "#64748B"]
            : ["#ffffff", "#bfdbfe", "#60a5fa"]
        }
        particleCount={200}
        particleSpread={10}
        speed={0.1}
        particleBaseSize={100}
        glow={isLight ? 0.35 : 0.5}
        twinkle={0.3}
        moveParticlesOnHover
        hoverEffect="parallax"
        lightMode={isLight}
        opacity={isLight ? 0.55 : 1}
      />
    </div>
  );
}
