"use client";

import { useEffect, useRef, useState } from "react";

const LOOP_PATH =
  "M 24 14 C 18 58, 52 96, 50 124 C 48 150, 18 148, 20 122 C 22 96, 54 128, 34 190 C 18 238, 54 252, 50 282 C 46 308, 16 306, 20 278 C 24 250, 54 290, 32 350 C 16 394, 52 406, 48 434 C 44 458, 18 456, 22 430 C 26 404, 48 446, 36 506";

export default function CurlyScrollbar({ lenisRef }) {
  const trackRef = useRef(null);
  const progressPathRef = useRef(null);
  const dotRef = useRef(null);
  const pathLengthRef = useRef(0);
  const draggingRef = useRef(false);
  const [isDragging, setIsDragging] = useState(false);

  // Sembunyikan scrollbar bawaan hanya selama landing page terpasang
  useEffect(() => {
    document.documentElement.classList.add("landing-custom-scroll");
    return () => {
      document.documentElement.classList.remove("landing-custom-scroll");
    };
  }, []);

  // Sinkronkan gambar garis & posisi titik penanda dengan scroll halaman
  useEffect(() => {
    const pathEl = progressPathRef.current;
    if (!pathEl) return;

    const totalLen = pathEl.getTotalLength();
    pathLengthRef.current = totalLen;
    pathEl.style.strokeDasharray = `${totalLen}`;

    const updateVisual = () => {
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const progress = Math.max(0, Math.min(1, window.scrollY / maxScroll));

      // Sisakan sedikit awal garis (min 3%) agar tetap terlihat lucu di paling atas
      const drawLen = Math.max(totalLen * 0.03, totalLen * progress);
      pathEl.style.strokeDashoffset = `${totalLen - drawLen}`;

      if (dotRef.current) {
        const pt = pathEl.getPointAtLength(drawLen);
        dotRef.current.setAttribute("cx", `${pt.x}`);
        dotRef.current.setAttribute("cy", `${pt.y}`);
      }
    };

    updateVisual();

    let rafId = 0;
    const onScroll = () => {
      if (rafId) return;
      rafId = requestAnimationFrame(() => {
        rafId = 0;
        updateVisual();
      });
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", updateVisual, { passive: true });

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", updateVisual);
    };
  }, []);

  // Klik & drag langsung pada scrollbar melingkar untuk menggulir halaman
  const scrollToClientY = (clientY, immediate = false) => {
    const el = trackRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (clientY - rect.top) / rect.height));
    const maxScroll = Math.max(
      0,
      document.documentElement.scrollHeight - window.innerHeight
    );
    const targetY = ratio * maxScroll;

    if (lenisRef?.current) {
      lenisRef.current.scrollTo(targetY, { immediate });
    } else {
      window.scrollTo({ top: targetY, behavior: immediate ? "auto" : "smooth" });
    }
  };

  const handlePointerDown = (e) => {
    e.preventDefault();
    draggingRef.current = true;
    setIsDragging(true);
    e.currentTarget.setPointerCapture?.(e.pointerId);
    scrollToClientY(e.clientY, false);
  };

  const handlePointerMove = (e) => {
    if (!draggingRef.current) return;
    scrollToClientY(e.clientY, true);
  };

  const handlePointerUp = (e) => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    setIsDragging(false);
    e.currentTarget.releasePointerCapture?.(e.pointerId);
  };

  return (
    <div
      ref={trackRef}
      role="scrollbar"
      aria-label="Navigasi gulir halaman"
      aria-orientation="vertical"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      title="Klik atau geser untuk scroll"
      className={`fixed right-1.5 top-24 bottom-8 z-40 hidden w-12 select-none items-center justify-center touch-none md:flex lg:right-3 lg:w-14 ${
        isDragging ? "cursor-grabbing" : "cursor-grab"
      }`}
    >
      <svg
        viewBox="0 0 64 520"
        fill="none"
        preserveAspectRatio="none"
        className="h-full w-full overflow-visible"
      >
        <defs>
          {/* Filter tekstur kuas/krayon organik ala goresan tangan */}
          <filter id="crayonScrollTexture" x="-20%" y="-5%" width="140%" height="110%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.065"
              numOctaves="3"
              seed="7"
              result="noise"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="noise"
              scale="3.2"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>

          <linearGradient id="curlyScrollGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1E3A5F" />
            <stop offset="55%" stopColor="#0D9488" />
            <stop offset="100%" stopColor="#14B8A6" />
          </linearGradient>
        </defs>

        {/* Jalur bayangan/track melingkar redup */}
        <path
          d={LOOP_PATH}
          stroke="#1E3A5F"
          strokeOpacity="0.14"
          strokeWidth="6.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          filter="url(#crayonScrollTexture)"
        />

        {/* Jalur aktif yang tergambar seiring scroll */}
        <path
          ref={progressPathRef}
          d={LOOP_PATH}
          stroke="url(#curlyScrollGrad)"
          strokeWidth="7.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          filter="url(#crayonScrollTexture)"
        />

        {/* Titik penanda di ujung garis */}
        <circle
          ref={dotRef}
          cx="24"
          cy="14"
          r="5.5"
          fill="#FFFFFF"
          stroke="#1E3A5F"
          strokeWidth="3"
        />
      </svg>
    </div>
  );
}
