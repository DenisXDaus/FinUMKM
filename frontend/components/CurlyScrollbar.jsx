"use client";

import { useEffect, useRef, useState } from "react";

const LOOP_PATH =
  "M 40 12 C 66 56, 16 102, 50 156 C 74 196, 18 242, 46 294 C 68 336, 14 388, 54 440 C 76 472, 20 518, 44 568 C 68 618, 16 668, 52 720 C 72 752, 28 784, 44 808";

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

    const SAMPLES = 200;
    const points = new Array(SAMPLES + 1);
    for (let i = 0; i <= SAMPLES; i++) {
      points[i] = pathEl.getPointAtLength((i / SAMPLES) * totalLen);
    }

    let maxScroll = Math.max(
      1,
      document.documentElement.scrollHeight - window.innerHeight
    );

    const updateMaxScroll = () => {
      maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
    };

    let lastDrawLen = -1;

    const updateVisual = () => {
      const progress = Math.max(0, Math.min(1, window.scrollY / maxScroll));

      // Sisakan sedikit awal garis (min 3%) agar tetap terlihat lucu di paling atas
      const drawLen = Math.max(totalLen * 0.03, totalLen * progress);
      if (Math.abs(drawLen - lastDrawLen) < 0.35) return;
      lastDrawLen = drawLen;
      pathEl.style.strokeDashoffset = `${totalLen - drawLen}`;

      if (dotRef.current) {
        const idx = Math.max(
          0,
          Math.min(SAMPLES, Math.round((drawLen / totalLen) * SAMPLES))
        );
        const pt = points[idx];
        dotRef.current.style.transform = `translate3d(${pt.x}px, ${pt.y}px, 0)`;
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

    const onResize = () => {
      updateMaxScroll();
      updateVisual();
    };

    const ro = new ResizeObserver(onResize);
    ro.observe(document.documentElement);

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      ro.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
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
      style={{ contain: "layout paint", willChange: "transform" }}
      className={`fixed right-1 top-16 bottom-4 z-40 hidden w-14 select-none items-center justify-center touch-none md:flex lg:right-2.5 lg:w-16 ${
        isDragging ? "cursor-grabbing" : "cursor-grab"
      }`}
    >
      <svg
        viewBox="0 0 84 820"
        fill="none"
        preserveAspectRatio="xMidYMid meet"
        className="h-full w-full"
      >
        <defs>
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
          strokeOpacity="0.15"
          strokeWidth="6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Jalur aktif yang tergambar seiring scroll */}
        <path
          ref={progressPathRef}
          d={LOOP_PATH}
          stroke="url(#curlyScrollGrad)"
          strokeWidth="7"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Titik penanda di ujung garis */}
        <g
          ref={dotRef}
          style={{ transform: "translate3d(40px, 12px, 0)" }}
        >
          <circle
            cx="0"
            cy="0"
            r="5.5"
            fill="#FFFFFF"
            stroke="#1E3A5F"
            strokeWidth="3"
          />
        </g>
      </svg>
    </div>
  );
}
