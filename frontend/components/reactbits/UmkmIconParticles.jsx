"use client";

import { useEffect, useRef } from "react";

/**
 * Clean 24x24 stroke-based UMKM SVG icon definitions
 * covering all 4 categories: Toko & Produk, Keuangan & Legalitas,
 * Pertumbuhan & Digitalisasi, serta Kuliner & Nuansa Lokal.
 */
const UMKM_ICONS = [
  // 1. Storefront (Etalase / Toko kecil)
  `<path d="m2 7 4.41-4.41A2 2 0 0 1 7.83 2h8.34a2 2 0 0 1 1.42.59L22 7"/><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><path d="M15 22v-4a2 2 0 0 0-2-2h-2a2 2 0 0 0-2 2v4"/><path d="M2 7h20"/><path d="M22 7v3a2 2 0 0 1-2 2a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 16 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 12 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 8 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 4 12a2 2 0 0 1-2-2V7"/>`,
  // 2. Shopping Bag (Tas belanja)
  `<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/>`,
  // 3. Package / Box (Kotak paket)
  `<path d="M16.5 9.4 7.55 4.24"/><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.29 7 12 12 20.71 7"/><line x1="12" x2="12" y1="22" y2="12"/>`,
  // 4. Tag (Label harga / promo)
  `<path d="M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z"/><circle cx="7.5" cy="7.5" r=".5" fill="currentColor"/>`,
  // 5. QR Code (QRIS)
  `<rect width="5" height="5" x="3" y="3" rx="1"/><rect width="5" height="5" x="16" y="3" rx="1"/><rect width="5" height="5" x="3" y="16" rx="1"/><path d="M21 16h-3a2 2 0 0 0-2 2v3"/><path d="M21 21v.01"/><path d="M12 7v3a2 2 0 0 1-2 2H7"/><path d="M3 12h.01"/><path d="M12 3h.01"/><path d="M12 16v.01"/><path d="M16 12h1"/><path d="M21 12v.01"/><path d="M12 21v-1"/>`,
  // 6. Wallet (Dompet / modal)
  `<path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"/><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"/>`,
  // 7. Coins (Koin bertumpuk / omzet)
  `<circle cx="8" cy="8" r="6"/><path d="M18.09 10.37A6 6 0 1 1 10.34 18"/><path d="M7 6h1v4"/><path d="m16.71 13.88.7.71-2.82 2.82"/>`,
  // 8. Receipt (Struk / nota)
  `<path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z"/><path d="M14 8H8"/><path d="M16 12H8"/><path d="M13 16H8"/>`,
  // 9. Shield Check (Legalitas / NIB / sertifikasi)
  `<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/>`,
  // 10. Trending Up (Grafik naik)
  `<polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/>`,
  // 11. Sprout (Tunas / pertumbuhan)
  `<path d="M7 20h10"/><path d="M10 20c5.5-2.5.8-6.4 3-10"/><path d="M9.5 9.4c1.1.8 1.8 2.2 2.3 3.7-2 .4-3.5.4-4.8-.3-1.2-.6-2.3-1.9-3-4.2 2.8-.5 4.4 0 5.5.8z"/><path d="M14.1 6a7 7 0 0 0-1.1 4c1.9-.1 3.3-.6 4.3-1.4 1-1 1.6-2.3 1.7-4.6-2.7.1-4 1-4.9 2z"/>`,
  // 12. Lightbulb (Inovasi / semangat usaha)
  `<path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/>`,
  // 13. Smartphone (Social commerce)
  `<rect width="14" height="20" x="5" y="2" rx="2" ry="2"/><path d="M12 18h.01"/>`,
  // 14. Handshake (Kemitraan & supplier)
  `<path d="m11 17 2 2a1 1 0 1 0 3-3"/><path d="m14 14 2.5 2.5a1 1 0 1 0 3-3l-3.88-3.88a3 3 0 0 0-4.24 0l-.88.88a1 1 0 1 1-3-3l2.81-2.81a5.79 5.79 0 0 1 7.06-.87l.47.28a2 2 0 0 0 1.42.25L21 4"/><path d="m21 3 1 11h-2"/><path d="M3 3 2 14l6.5 6.5a1 1 0 1 0 3-3"/><path d="M3 4h8"/>`,
  // 15. Utensils (Kuliner - sendok garpu)
  `<path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/>`,
  // 16. Coffee (Kuliner - cangkir kopi)
  `<path d="M10 2v2"/><path d="M14 2v2"/><path d="M16 8a1 1 0 0 1 1 1v8a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1h14a4 4 0 1 1 0 8h-1"/><path d="M6 2v2"/>`,
];

const seeded = (seed) => {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

function buildSpriteSheet(colors, strokeWidth = 1.65) {
  const sprites = [];
  for (let c = 0; c < colors.length; c++) {
    const color = colors[c];
    const row = [];
    for (let i = 0; i < UMKM_ICONS.length; i++) {
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="${strokeWidth}" stroke-linecap="round" stroke-linejoin="round">${UMKM_ICONS[i]}</svg>`;
      const img = new Image();
      img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
      row.push(img);
    }
    sprites.push(row);
  }
  return sprites;
}

export default function UmkmIconParticles({
  iconCount = 52,
  dotCount = 95,
  colors = ["#ffffff", "#bfdbfe", "#60a5fa"],
  speed = 0.28,
  parallaxStrength = 26,
  lightMode = false,
  className = "",
}) {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const colorKey = colors.join(",");

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return undefined;

    const ctx = canvas.getContext("2d");
    if (!ctx) return undefined;

    const reduced =
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
    const palette = colors.length ? colors : ["#ffffff"];
    const sprites = buildSpriteSheet(palette, lightMode ? 1.9 : 1.65);

    const view = { width: 1, height: 1, dpr: 1 };
    const pointer = { nx: 0, ny: 0, targetX: 0, targetY: 0 };
    const bursts = [];

    const next = seeded(20260417);

    // Build floating UMKM icon particles with depth layers (0.35 = far, 1.0 = near)
    const icons = Array.from({ length: iconCount }, (_, idx) => {
      const depth = 0.35 + next() * 0.65;
      return {
        x: next(),
        y: next(),
        depth,
        size: 16 + depth * 18,
        iconIdx: idx % UMKM_ICONS.length,
        colorIdx: Math.floor(next() * palette.length),
        vx: (next() - 0.5) * 0.012 * depth,
        vy: -(0.006 + next() * 0.014) * depth,
        rot: (next() - 0.5) * 0.5,
        rotSpeed: (next() - 0.5) * 0.25,
        phase: next() * Math.PI * 2,
        wobbleFreq: 0.4 + next() * 0.7,
        baseAlpha: (lightMode ? 0.24 : 0.12) + depth * (lightMode ? 0.24 : 0.16),
      };
    });

    // Build subtle glowing dot particles (ambient starfield)
    const dots = Array.from({ length: dotCount }, () => {
      const depth = 0.25 + next() * 0.75;
      return {
        x: next(),
        y: next(),
        depth,
        radius: 0.9 + depth * 1.9,
        color: palette[Math.floor(next() * palette.length)],
        vx: (next() - 0.5) * 0.01 * depth,
        vy: -(0.004 + next() * 0.01) * depth,
        phase: next() * Math.PI * 2,
        twinkleFreq: 1.4 + next() * 2.4,
        baseAlpha: (lightMode ? 0.28 : 0.2) + depth * (lightMode ? 0.34 : 0.38),
      };
    });

    const resize = () => {
      const w = Math.max(1, container.clientWidth);
      const h = Math.max(1, container.clientHeight);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      view.width = w;
      view.height = h;
      view.dpr = dpr;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
    };

    const onPointerMove = (e) => {
      const rect = container.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      pointer.targetX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.targetY = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    };

    const onPointerLeave = () => {
      pointer.targetX = 0;
      pointer.targetY = 0;
    };

    const onPointerDown = (e) => {
      if (reduced) return;
      const rect = container.getBoundingClientRect();
      bursts.push({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
        age: 0,
      });
      if (bursts.length > 3) bursts.shift();
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(container);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("pointerleave", onPointerLeave, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });

    let raf = 0;
    let last = 0;
    let elapsed = 0;

    const draw = (now) => {
      raf = 0;
      if (document.hidden) return;

      const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
      last = now;
      if (!reduced) elapsed += dt;

      // Smooth cursor parallax
      const follow = 1 - Math.exp(-dt * 4.5);
      pointer.nx += (pointer.targetX - pointer.nx) * follow;
      pointer.ny += (pointer.targetY - pointer.ny) * follow;

      // Advance click bursts
      for (let i = bursts.length - 1; i >= 0; i--) {
        bursts[i].age += dt;
        if (bursts[i].age > 1.3) bursts.splice(i, 1);
      }

      const { width: w, height: h, dpr } = view;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      // 1. Draw subtle glowing dot particles
      for (let i = 0; i < dots.length; i++) {
        const d = dots[i];
        if (!reduced) {
          d.x = (d.x + d.vx * speed * dt + 1) % 1;
          d.y = (d.y + d.vy * speed * dt + 1) % 1;
        }
        let px =
          d.x * w +
          Math.sin(elapsed * 0.6 + d.phase) * 8 * d.depth -
          pointer.nx * parallaxStrength * 0.7 * d.depth;
        let py =
          d.y * h +
          Math.cos(elapsed * 0.5 + d.phase) * 8 * d.depth -
          pointer.ny * parallaxStrength * 0.7 * d.depth;

        let flash = 0;
        for (let b = 0; b < bursts.length; b++) {
          const burst = bursts[b];
          const dx = px - burst.x;
          const dy = py - burst.y;
          const dist = Math.hypot(dx, dy);
          const ring = burst.age * 420;
          const wave = Math.exp(-Math.pow((dist - ring) / 48, 2));
          const fade = Math.max(0, 1 - burst.age / 1.3);
          if (dist > 1) {
            px += (dx / dist) * wave * fade * 18 * d.depth;
            py += (dy / dist) * wave * fade * 18 * d.depth;
          }
          flash += wave * fade;
        }

        const twinkle =
          0.65 + 0.35 * Math.sin(elapsed * d.twinkleFreq + d.phase);
        const alpha = Math.min(1, d.baseAlpha * twinkle + flash * 0.45);
        const r = d.radius * (1 + flash * 0.5);

        ctx.globalAlpha = alpha;
        ctx.fillStyle = d.color;
        ctx.beginPath();
        ctx.arc(px, py, r, 0, Math.PI * 2);
        ctx.fill();
      }

      // 2. Draw floating UMKM vector icon sprites
      for (let i = 0; i < icons.length; i++) {
        const ic = icons[i];
        if (!reduced) {
          ic.x = (ic.x + ic.vx * speed * dt + 1) % 1;
          ic.y = (ic.y + ic.vy * speed * dt + 1) % 1;
          ic.rot += ic.rotSpeed * speed * dt;
        }

        const sprite = sprites[ic.colorIdx]?.[ic.iconIdx];
        if (!sprite || !sprite.complete || sprite.naturalWidth === 0) continue;

        let px =
          ic.x * (w + 80) -
          40 +
          Math.sin(elapsed * ic.wobbleFreq + ic.phase) * 14 * ic.depth -
          pointer.nx * parallaxStrength * ic.depth;
        let py =
          ic.y * (h + 80) -
          40 +
          Math.cos(elapsed * ic.wobbleFreq * 0.8 + ic.phase) * 12 * ic.depth -
          pointer.ny * parallaxStrength * ic.depth;

        let flash = 0;
        for (let b = 0; b < bursts.length; b++) {
          const burst = bursts[b];
          const dx = px - burst.x;
          const dy = py - burst.y;
          const dist = Math.hypot(dx, dy);
          const ring = burst.age * 420;
          const wave = Math.exp(-Math.pow((dist - ring) / 56, 2));
          const fade = Math.max(0, 1 - burst.age / 1.3);
          if (dist > 1) {
            px += (dx / dist) * wave * fade * 26 * ic.depth;
            py += (dy / dist) * wave * fade * 26 * ic.depth;
          }
          flash += wave * fade;
        }

        // Soft edge fade near top/bottom viewport edges
        const edgeY =
          Math.min(1, Math.max(0, (py + 30) / 80)) *
          Math.min(1, Math.max(0, (h + 30 - py) / 80));
        const pulse = 0.8 + 0.2 * Math.sin(elapsed * 1.1 + ic.phase);
        const alpha = Math.min(0.65, (ic.baseAlpha * pulse + flash * 0.35) * edgeY);
        if (alpha < 0.01) continue;

        const size = ic.size * (1 + flash * 0.22);

        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(ic.rot + Math.sin(elapsed * 0.5 + ic.phase) * 0.08);
        ctx.globalAlpha = alpha;
        ctx.drawImage(sprite, -size / 2, -size / 2, size, size);
        ctx.restore();
      }

      ctx.globalAlpha = 1;

      if (!reduced) {
        raf = requestAnimationFrame(draw);
      }
    };

    const onVisibility = () => {
      if (!document.hidden && !raf) {
        last = 0;
        raf = requestAnimationFrame(draw);
      }
    };
    document.addEventListener("visibilitychange", onVisibility);

    raf = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("pointerleave", onPointerLeave);
      window.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [iconCount, dotCount, colorKey, speed, parallaxStrength, lightMode]);

  return (
    <div
      ref={containerRef}
      className={`relative h-full w-full overflow-hidden ${className}`}
    >
      <canvas ref={canvasRef} className="block h-full w-full" />
    </div>
  );
}
