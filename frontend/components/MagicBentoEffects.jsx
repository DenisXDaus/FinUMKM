"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

const SPOTLIGHT_RADIUS = 300;
const WAVE_DURATION = 1.1;

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

/**
 * MagicBento Interactive Light Engine (adapted from React Bits <MagicBento />).
 * Applies cursor-following inner spotlight, cross-card border glow across neighboring
 * cards, and click light-wave ripple to all `.clay-card` & `.glass-card` elements
 * inside `[data-magic-bento-scope]` without altering any page layout or content.
 */
export default function MagicBentoEffects() {
  const pathname = usePathname();

  useEffect(() => {
    const scope = document.querySelector("[data-magic-bento-scope]");
    if (!scope) return undefined;

    const reduced =
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
    if (reduced) return undefined;

    const pointer = { x: -1e5, y: -1e5, inside: false };
    const light = { x: -1e5, y: -1e5, ready: false };
    const wave = { x: 0, y: 0, t: -1, reach: 900 };

    let cards = [];
    let rects = [];
    const cardState = new WeakMap();
    let dirty = true;
    let raf = 0;
    let last = 0;

    const getState = (el) => {
      let st = cardState.get(el);
      if (!st) {
        st = { hot: 0, near: 0, written: {} };
        cardState.set(el, st);
      }
      return st;
    };

    const writeVar = (el, st, name, value) => {
      if (st.written[name] === value) return;
      st.written[name] = value;
      el.style.setProperty(name, value);
    };

    const collectCards = () => {
      cards = Array.from(scope.querySelectorAll(".clay-card, .glass-card"));
      dirty = true;
    };

    const measure = () => {
      dirty = false;
      rects = cards.map((el) =>
        el.isConnected ? el.getBoundingClientRect() : null
      );
    };

    const startWave = (x, y) => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      wave.x = x;
      wave.y = y;
      wave.t = 0;
      wave.reach =
        Math.max(
          Math.hypot(x, y),
          Math.hypot(x - vw, y),
          Math.hypot(x, y - vh),
          Math.hypot(x - vw, y - vh)
        ) + 140;
    };

    const frame = (now) => {
      raf = 0;
      if (document.hidden) return;
      if (dirty) measure();

      const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
      last = now;

      let busy = false;

      if (pointer.inside) {
        if (!light.ready) {
          light.x = pointer.x;
          light.y = pointer.y;
          light.ready = true;
        } else {
          const follow = 1 - Math.exp(-dt * 18);
          light.x += (pointer.x - light.x) * follow;
          light.y += (pointer.y - light.y) * follow;
          if (Math.hypot(pointer.x - light.x, pointer.y - light.y) > 0.4) {
            busy = true;
          }
        }
      }

      let waveRadius = 0;
      let waveAlpha = 0;
      if (wave.t >= 0) {
        wave.t += dt / WAVE_DURATION;
        if (wave.t >= 1) {
          wave.t = -1;
        } else {
          const eased = 1 - Math.pow(1 - wave.t, 3);
          waveRadius = eased * wave.reach;
          waveAlpha = Math.sin(wave.t * Math.PI) * (1 - wave.t * 0.45);
          busy = true;
        }
      }

      const ease = 1 - Math.exp(-dt * 10);
      const radius = SPOTLIGHT_RADIUS;

      for (let i = 0; i < cards.length; i++) {
        const el = cards[i];
        const rect = rects[i];
        if (!el || !rect || rect.width === 0 || rect.height === 0) continue;
        // Skip cards completely outside viewport for performance
        if (
          rect.bottom < -radius ||
          rect.top > window.innerHeight + radius
        ) {
          continue;
        }

        const st = getState(el);
        const lx = light.x - rect.left;
        const ly = light.y - rect.top;

        const insideCard =
          pointer.inside &&
          pointer.x >= rect.left &&
          pointer.x <= rect.right &&
          pointer.y >= rect.top &&
          pointer.y <= rect.bottom;

        // Distance from cursor to nearest edge of card (for cross-card border glow)
        let targetNear = 0;
        if (pointer.inside) {
          const dx = Math.max(rect.left - light.x, 0, light.x - rect.right);
          const dy = Math.max(rect.top - light.y, 0, light.y - rect.bottom);
          const dist = Math.hypot(dx, dy);
          if (dist < radius) {
            const t = 1 - dist / radius;
            targetNear = t * t * (3 - 2 * t);
          }
        }

        const targetHot = insideCard ? 1 : 0;
        st.hot += (targetHot - st.hot) * ease;
        st.near += (targetNear - st.near) * ease;

        if (st.hot < 0.002 && targetHot === 0) st.hot = 0;
        if (st.near < 0.002 && targetNear === 0) st.near = 0;

        if (
          Math.abs(targetHot - st.hot) > 0.004 ||
          Math.abs(targetNear - st.near) > 0.004
        ) {
          busy = true;
        }

        if (st.hot > 0 || st.near > 0) {
          writeVar(el, st, "--mb-x", `${lx.toFixed(1)}px`);
          writeVar(el, st, "--mb-y", `${ly.toFixed(1)}px`);
        }
        writeVar(el, st, "--mb-hot", st.hot.toFixed(3));
        writeVar(el, st, "--mb-near", st.near.toFixed(3));

        if (waveAlpha > 0.002) {
          writeVar(el, st, "--mb-wx", `${(wave.x - rect.left).toFixed(1)}px`);
          writeVar(el, st, "--mb-wy", `${(wave.y - rect.top).toFixed(1)}px`);
          writeVar(el, st, "--mb-wr", `${waveRadius.toFixed(1)}px`);
          writeVar(el, st, "--mb-wa", clamp(waveAlpha, 0, 1).toFixed(3));
        } else if (st.written["--mb-wa"] !== "0") {
          writeVar(el, st, "--mb-wa", "0");
        }
      }

      if (busy) {
        raf = requestAnimationFrame(frame);
      } else {
        last = 0;
      }
    };

    const wake = () => {
      if (!raf && !document.hidden) {
        raf = requestAnimationFrame(frame);
      }
    };

    const onPointerMove = (e) => {
      if (e.pointerType === "touch") return;
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.inside = true;
      wake();
    };

    const onPointerLeave = () => {
      pointer.inside = false;
      light.ready = false;
      wake();
    };

    const onPointerDown = (e) => {
      const target = e.target;
      if (!(target instanceof Element)) return;
      if (!target.closest(".clay-card, .glass-card")) return;
      startWave(e.clientX, e.clientY);
      wake();
    };

    const onScrollOrResize = () => {
      // Cukup tandai dirty tanpa memicu reflow/repaint spotlight di setiap frame scroll
      dirty = true;
    };

    collectCards();

    const observer = new MutationObserver(() => {
      collectCards();
    });
    observer.observe(scope, { childList: true, subtree: true });

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("pointerleave", onPointerLeave, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("scroll", onScrollOrResize, { passive: true, capture: true });
    window.addEventListener("resize", onScrollOrResize, { passive: true });

    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("pointerleave", onPointerLeave);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("scroll", onScrollOrResize, true);
      window.removeEventListener("resize", onScrollOrResize);
    };
  }, [pathname]);

  return null;
}
