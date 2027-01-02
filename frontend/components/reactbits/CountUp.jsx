"use client";

import { useEffect, useRef } from "react";
import { useInView, useMotionValue, useReducedMotion, useSpring } from "framer-motion";

/**
 * React Bits - CountUp (JS-TW Variant adapted for LabaUMKM Rupiah & tabular-nums)
 * Sumber katalog: reactbits.dev/text-animations/count-up
 */
export default function CountUp({
  to,
  from = 0,
  direction = "up",
  delay = 0,
  duration = 1.1,
  className = "",
  startWhen = true,
  separator = ".",
  prefix = "",
  suffix = "",
  onStart,
  onEnd,
}) {
  const ref = useRef(null);
  const prefersReducedMotion = useReducedMotion();
  const target = Math.round(Number(to) || 0);
  const initial = Math.round(Number(from) || 0);

  const motionValue = useMotionValue(direction === "down" ? target : initial);
  const damping = 24 + 30 * (1 / Math.max(duration, 0.3));
  const stiffness = 110 * (1 / Math.max(duration, 0.3));

  const springValue = useSpring(motionValue, {
    damping,
    stiffness,
  });

  const isInView = useInView(ref, { once: true, margin: "0px" });

  const formatNumber = (val) => {
    const rounded = Math.round(val);
    const isNeg = rounded < 0;
    const absStr = Math.abs(rounded)
      .toString()
      .replace(/\B(?=(\d{3})+(?!\d))/g, separator);
    if (isNeg) {
      return `-${prefix}${absStr}${suffix}`;
    }
    return `${prefix}${absStr}${suffix}`;
  };

  useEffect(() => {
    if (ref.current) {
      ref.current.textContent = formatNumber(
        prefersReducedMotion ? target : direction === "down" ? target : initial
      );
    }
  }, [prefersReducedMotion]);

  useEffect(() => {
    if (prefersReducedMotion) {
      if (ref.current) {
        ref.current.textContent = formatNumber(target);
      }
      return;
    }

    if (isInView && startWhen) {
      if (typeof onStart === "function") onStart();

      const timeoutId = setTimeout(() => {
        motionValue.set(direction === "down" ? initial : target);
      }, delay * 1000);

      const durationTimeoutId = setTimeout(() => {
        if (ref.current) {
          ref.current.textContent = formatNumber(
            direction === "down" ? initial : target
          );
        }
        if (typeof onEnd === "function") onEnd();
      }, delay * 1000 + duration * 1000 + 250);

      return () => {
        clearTimeout(timeoutId);
        clearTimeout(durationTimeoutId);
      };
    }
  }, [isInView, startWhen, motionValue, direction, initial, target, delay, duration, prefersReducedMotion]);

  useEffect(() => {
    const unsubscribe = springValue.on("change", (latest) => {
      if (ref.current) {
        ref.current.textContent = formatNumber(latest);
      }
    });
    return () => unsubscribe();
  }, [springValue, separator, prefix, suffix]);

  return (
    <span
      ref={ref}
      className={`tabular-nums inline-block ${className}`}
    >
      {formatNumber(target)}
    </span>
  );
}
