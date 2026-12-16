"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "framer-motion";

const POKE_EXPRESSIONS = ["wink", "star", "love", "surprised", "laugh"];

/**
 * InteractiveClayRobot — Maskot Robot Barista/Koki 3D Interaktif yang Luwes & Hidup
 * - Fisika pegas terpisah antara Tubuh (lambat & lembut), Kepala (lincah & memiringkan kepala), dan Mata (cepat & responsif)
 * - Pernapasan organik (breathing + subtle idle head-tilt & micro-glances saat kursor diam)
 * - Lambaian tangan luwes dengan ayunan balik, serta efek squash & stretch elastis saat diklik
 */
export default function InteractiveClayRobot({
  size = "md", // "sm" | "md" | "lg" | "xl"
  mood = "idle", // "idle" | "thinking" | "happy"
  showBody = false,
  halfBody = false,
  interactivePoke = false,
  className = "",
}) {
  const uid = useId().replace(/:/g, "");
  const containerRef = useRef(null);
  const prefersReducedMotion = useReducedMotion();

  const [isHovered, setIsHovered] = useState(false);
  const [isBlinking, setIsBlinking] = useState(false);
  const [isPressed, setIsPressed] = useState(false);
  const [pokeIndex, setPokeIndex] = useState(-1);
  const pokeTimeoutRef = useRef(null);
  const lastPointerTimeRef = useRef(0);

  // Target pointer (-1 .. 1)
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);

  // 3 tingkat pegas berbeda untuk prinsip "overlapping action & follow-through"
  // 1. Tubuh: lebih berat & lambat mengikuti
  const bodyX = useSpring(rawX, { stiffness: 65, damping: 14, mass: 1.2 });
  const bodyY = useSpring(rawY, { stiffness: 65, damping: 14, mass: 1.2 });

  // 2. Kepala: lebih lincah & sedikit memantul lembut
  const headX = useSpring(rawX, { stiffness: 115, damping: 13, mass: 0.85 });
  const headY = useSpring(rawY, { stiffness: 115, damping: 13, mass: 0.85 });

  // 3. Mata: paling cepat & sigap melirik
  const eyeSpringX = useSpring(rawX, { stiffness: 210, damping: 18, mass: 0.45 });
  const eyeSpringY = useSpring(rawY, { stiffness: 210, damping: 18, mass: 0.45 });

  // Transformasi Tubuh (rotasi halus agar tidak gepeng seperti kartu 2D)
  const bodyRotateY = useTransform(bodyX, [-1, 1], [-6, 6]);
  const bodyRotateX = useTransform(bodyY, [-1, 1], [4, -4]);
  const bodyTiltZ = useTransform(bodyX, [-1, 1], [-2.5, 2.5]);

  // Transformasi Kepala 3D (sudut proporsional + parallax lapisan tebal agar bervolume)
  const headRotateY = useTransform(headX, [-1, 1], [-13, 13]);
  const headRotateX = useTransform(headY, [-1, 1], [9, -9]);
  const headTiltZ = useTransform(headX, [-1, 1], [-5.5, 5.5]);
  const headTranslateX = useTransform(headX, [-1, 1], [-4, 4]);
  const headTranslateY = useTransform(headY, [-1, 1], [-3, 3]);

  // Lapisan ketebalan belakang helm (memberi volume 3D nyata saat kepala menoleh)
  const backShellShiftX = useTransform(headX, [-1, 1], [7.5, -7.5]);
  const backShellShiftY = useTransform(headY, [-1, 1], [4.5, -4.5]);

  // Parallax kedalaman di dalam kepala
  const earShiftX = useTransform(headX, [-1, 1], [8.5, -8.5]);
  const earShiftY = useTransform(headY, [-1, 1], [4.5, -4.5]);

  const visorShiftX = useTransform(headX, [-1, 1], [-7, 7]);
  const visorShiftY = useTransform(headY, [-1, 1], [-5, 5]);

  const eyeShiftX = useTransform(eyeSpringX, [-1, 1], [-10.5, 10.5]);
  const eyeShiftY = useTransform(eyeSpringY, [-1, 1], [-7, 7]);

  const glossShiftX = useTransform(headX, [-1, 1], [11, -11]);
  const glossShiftY = useTransform(headY, [-1, 1], [6.5, -6.5]);

  // Pelacakan kursor global
  useEffect(() => {
    if (prefersReducedMotion) return;

    const handlePointerMove = (e) => {
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;

      const maxRangeX = Math.max(window.innerWidth * 0.42, 200);
      const maxRangeY = Math.max(window.innerHeight * 0.42, 200);

      const nx = Math.max(-1, Math.min(1, (e.clientX - centerX) / maxRangeX));
      const ny = Math.max(-1, Math.min(1, (e.clientY - centerY) / maxRangeY));

      lastPointerTimeRef.current = Date.now();
      rawX.set(nx);
      rawY.set(ny);
    };

    const handlePointerLeaveWindow = () => {
      rawX.set(0);
      rawY.set(0);
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("blur", handlePointerLeaveWindow);
    document.addEventListener("mouseleave", handlePointerLeaveWindow);

    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("blur", handlePointerLeaveWindow);
      document.removeEventListener("mouseleave", handlePointerLeaveWindow);
    };
  }, [prefersReducedMotion, rawX, rawY]);

  // Gerakan lirikan organik saat pengguna tidak menggerakkan kursor (> 3 detik)
  useEffect(() => {
    if (prefersReducedMotion) return;
    const glanceInterval = setInterval(() => {
      if (Date.now() - lastPointerTimeRef.current > 3200) {
        const rx = (Math.random() - 0.5) * 0.65;
        const ry = (Math.random() - 0.5) * 0.45;
        rawX.set(rx);
        rawY.set(ry);
      }
    }, 3600);
    return () => clearInterval(glanceInterval);
  }, [prefersReducedMotion, rawX, rawY]);

  // Kedipan mata organik
  useEffect(() => {
    if (prefersReducedMotion) return;
    let blinkTimer;
    let openTimer;

    const scheduleBlink = () => {
      const nextDelay = 2600 + Math.random() * 2800;
      blinkTimer = setTimeout(() => {
        setIsBlinking(true);
        openTimer = setTimeout(() => {
          setIsBlinking(false);
          scheduleBlink();
        }, 135);
      }, nextDelay);
    };

    scheduleBlink();
    return () => {
      clearTimeout(blinkTimer);
      clearTimeout(openTimer);
    };
  }, [prefersReducedMotion]);

  useEffect(() => {
    return () => {
      if (pokeTimeoutRef.current) clearTimeout(pokeTimeoutRef.current);
    };
  }, []);

  const handlePoke = useCallback(() => {
    if (!interactivePoke) return;
    setPokeIndex((prev) => (prev + 1) % POKE_EXPRESSIONS.length);
    if (pokeTimeoutRef.current) clearTimeout(pokeTimeoutRef.current);
    pokeTimeoutRef.current = setTimeout(() => {
      setPokeIndex(-1);
    }, 2400);
  }, [interactivePoke]);

  const pokedExpression = pokeIndex >= 0 ? POKE_EXPRESSIONS[pokeIndex] : null;
  const isPoked = Boolean(pokedExpression);

  const activeMood =
    mood === "thinking"
      ? "thinking"
      : isPoked
      ? "happy"
      : mood === "happy" || isHovered
      ? "happy"
      : "idle";

  const dims = halfBody
    ? size === "xl"
      ? "h-56 w-64 sm:h-64 sm:w-72 lg:h-72 lg:w-80"
      : "h-14 w-[62px] sm:h-[60px] sm:w-[68px]"
    : showBody
    ? size === "xl"
      ? "h-64 w-56 sm:h-72 sm:w-64 lg:h-80 lg:w-72"
      : size === "lg"
      ? "h-32 w-28 sm:h-36 sm:w-32"
      : "h-20 w-[72px]"
    : size === "sm"
    ? "h-12 w-12"
    : "h-16 w-16 sm:h-[68px] sm:w-[68px]";

  const vb = halfBody
    ? "0 8 180 140"
    : showBody
    ? "0 0 180 210"
    : "22 8 136 108";

  const renderTorso = showBody || halfBody;

  return (
    <div
      ref={containerRef}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => {
        setIsHovered(false);
        setIsPressed(false);
      }}
      onPointerDown={() => interactivePoke && setIsPressed(true)}
      onPointerUp={() => setIsPressed(false)}
      onClick={handlePoke}
      style={{ perspective: "680px" }}
      className={`relative select-none ${dims} ${
        interactivePoke ? "cursor-pointer" : ""
      } ${className}`}
    >
      {/* Bayangan mengambang lembut */}
      {!halfBody && (
        <motion.div
          aria-hidden="true"
          animate={
            prefersReducedMotion
              ? {}
              : {
                  scale: activeMood === "happy" ? [1, 0.84, 1] : [1, 0.91, 1],
                  opacity: [0.24, 0.14, 0.24],
                }
          }
          transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut" }}
          className="pointer-events-none absolute bottom-0.5 left-1/2 h-2.5 w-3/5 -translate-x-1/2 rounded-full bg-black blur-[6px]"
        />
      )}

      {/* WRAPPER ELASTIS (Squash & Stretch + Floating Breath) */}
      <motion.div
        style={{ transformStyle: "preserve-3d", transformOrigin: "50% 80%" }}
        animate={
          prefersReducedMotion
            ? undefined
            : isPressed
            ? {
                scaleX: 1.07,
                scaleY: 0.91,
                y: 4,
              }
            : isPoked
            ? {
                scaleX: [1.06, 0.94, 1.03, 1],
                scaleY: [0.92, 1.08, 0.97, 1],
                y: [0, -10, 1, -4, 0],
              }
            : {
                scaleX: [1, 0.992, 1],
                scaleY: [1, 1.018, 1],
                y: [0, -5, 0],
              }
        }
        transition={
          isPressed
            ? { type: "spring", stiffness: 450, damping: 22 }
            : isPoked
            ? { duration: 0.65, ease: [0.22, 1, 0.36, 1] }
            : { duration: 3.4, repeat: Infinity, ease: "easeInOut" }
        }
        className="relative h-full w-full"
      >
        {/* ==================== GRUP TUBUH (Bergerak lebih lambat & lembut) ==================== */}
        {renderTorso && (
          <motion.div
            style={
              prefersReducedMotion
                ? undefined
                : {
                    rotateX: bodyRotateX,
                    rotateY: bodyRotateY,
                    rotateZ: bodyTiltZ,
                    transformStyle: "preserve-3d",
                    transformOrigin: "50% 70%",
                  }
            }
            className="pointer-events-none absolute inset-0"
          >
            {/* Torso, Kaos, Celemek & Kaki (zIndex: 2 agar lengan keluar dari dalam lengan baju) */}
            <div style={{ zIndex: 2 }} className="absolute inset-0">
              <svg
                viewBox={vb}
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="h-full w-full"
              >
                <defs>
                  <radialGradient id={`navy-${uid}`} cx="34%" cy="25%" r="76%">
                    <stop offset="0%" stopColor="#4B5D7B" />
                    <stop offset="52%" stopColor="#2A364B" />
                    <stop offset="100%" stopColor="#141C2B" />
                  </radialGradient>
                  <linearGradient id={`violet-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#C084FC" />
                    <stop offset="55%" stopColor="#8B5CF6" />
                    <stop offset="100%" stopColor="#6B12FF" />
                  </linearGradient>
                  <linearGradient id={`shirt-${uid}`} x1="0%" y1="30%" x2="100%" y2="70%">
                    <stop offset="0%" stopColor="#8E86A8" />
                    <stop offset="28%" stopColor="#E4E0F2" />
                    <stop offset="68%" stopColor="#C1BBD8" />
                    <stop offset="100%" stopColor="#726A8D" />
                  </linearGradient>
                  <linearGradient id={`apron-${uid}`} x1="0%" y1="25%" x2="100%" y2="75%">
                    <stop offset="0%" stopColor="#3B2E52" />
                    <stop offset="30%" stopColor="#756194" />
                    <stop offset="68%" stopColor="#554470" />
                    <stop offset="100%" stopColor="#2B2040" />
                  </linearGradient>
                </defs>

                {/* Kaki & Sepatu Bulat (Hanya mode full body) */}
                {!halfBody && (
                  <g>
                    <rect x="57" y="156" width="24" height="22" rx="8" fill={`url(#navy-${uid})`} />
                    <circle cx="80" cy="176" r="6" fill={`url(#violet-${uid})`} />
                    <circle cx="80" cy="176" r="2.8" fill="#1E293B" />
                    <path
                      d="M44 191C44 179 54 172 68 172C82 172 90 179 90 191C90 197 84 200 67 200C50 200 44 197 44 191Z"
                      fill={`url(#navy-${uid})`}
                    />
                    <ellipse cx="62" cy="180" rx="9" ry="3.5" fill="#FFFFFF" opacity="0.16" />

                    <rect x="99" y="156" width="24" height="22" rx="8" fill={`url(#navy-${uid})`} />
                    <circle cx="127" cy="176" r="6.5" fill={`url(#violet-${uid})`} />
                    <circle cx="127" cy="176" r="3" fill="#1E293B" />
                    <path
                      d="M92 192C92 180 101 173 115 173C129 173 138 180 138 192C138 198 131 201 115 201C99 201 92 198 92 192Z"
                      fill={`url(#navy-${uid})`}
                    />
                    <ellipse cx="111" cy="181" rx="9" ry="3.5" fill="#FFFFFF" opacity="0.16" />
                  </g>
                )}

                {/* Leher Mekanik */}
                <rect x="77" y="92" width="26" height="12" rx="4" fill="#1B2434" />
                <rect x="79" y="96" width="22" height="2.5" rx="1" fill="#3B4963" />

                {/* Kaos Abu-Abu Katun */}
                <path
                  d="M52 103C58 97 72 95 90 95C108 95 122 97 128 103L140 116L125 126L119 119L121 154H59L61 119L55 126L40 116L52 103Z"
                  fill={`url(#shirt-${uid})`}
                />
                {/* Bayangan kontak dagu & kepala jatuh ke kerah (memberi kedalaman 3D) */}
                <ellipse cx="90" cy="100" rx="22" ry="6.5" fill="#130E24" opacity="0.48" />
                <path
                  d="M73 97C79 104 101 104 107 97"
                  stroke="#8C95A4"
                  strokeWidth="3"
                  strokeLinecap="round"
                />

                {/* Celemek (Apron) Smoked Violet */}
                <path d="M68 97L64 113" stroke="#4C3B66" strokeWidth="4.2" strokeLinecap="round" />
                <path d="M112 97L116 113" stroke="#4C3B66" strokeWidth="4.2" strokeLinecap="round" />
                <path
                  d="M64 111H116L122 166C122 168 120 170 118 170H62C60 170 58 168 58 166L64 111Z"
                  fill={`url(#apron-${uid})`}
                />
                <rect
                  x="72"
                  y="142"
                  width="36"
                  height="21"
                  rx="3.5"
                  fill="#4C3C68"
                  stroke="#3B2E52"
                  strokeWidth="1.2"
                />
                <path
                  d="M60 135C74 139 106 139 120 135"
                  stroke="#8A74AD"
                  strokeWidth="4.2"
                  strokeLinecap="round"
                />
                <circle cx="90" cy="137" r="4" fill="#776299" stroke="#3B2E52" strokeWidth="1" />
                <path
                  d="M87 137C79 135 76 142 81 146M93 137C101 135 104 142 99 146"
                  stroke="#8A74AD"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                />
                <path
                  d="M88 139L83 153M92 139L97 153"
                  stroke="#7D68A1"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
              </svg>
            </div>

            {/* Lengan Kiri (Mengayun Halus Ikut Napas — Poros terkunci tepat di dalam lengan baju 128,116) */}
            <div style={{ zIndex: 1 }} className="absolute inset-0">
              <svg viewBox={vb} fill="none" xmlns="http://www.w3.org/2000/svg" className="h-full w-full">
                <defs>
                  <radialGradient id={`lArmNavy-${uid}`} cx="34%" cy="25%" r="76%">
                    <stop offset="0%" stopColor="#4B5D7B" />
                    <stop offset="52%" stopColor="#2A364B" />
                    <stop offset="100%" stopColor="#141C2B" />
                  </radialGradient>
                  <linearGradient id={`lArmOrange-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#C084FC" />
                    <stop offset="100%" stopColor="#6B12FF" />
                  </linearGradient>
                </defs>
                <g transform="translate(128, 116)">
                  <g
                    style={{
                      transformOrigin: "0px 0px",
                      animation: prefersReducedMotion
                        ? "none"
                        : activeMood === "happy"
                        ? "robotLeftHappy 1.1s ease-in-out 2"
                        : "robotLeftIdle 3.8s ease-in-out infinite",
                    }}
                  >
                    <g transform="translate(-128, -116)">
                      <path
                        d="M123 108L137 132"
                        stroke={`url(#lArmNavy-${uid})`}
                        strokeWidth="15"
                        strokeLinecap="round"
                      />
                      <circle cx="135" cy="126" r="7.5" fill={`url(#lArmOrange-${uid})`} />
                      <circle cx="135" cy="126" r="3.6" fill="#232E40" />
                      <rect
                        x="128"
                        y="129"
                        width="17"
                        height="19"
                        rx="7.5"
                        transform="rotate(-8 128 129)"
                        fill={`url(#lArmNavy-${uid})`}
                      />
                      <rect
                        x="130"
                        y="144"
                        width="15"
                        height="4.5"
                        rx="2.2"
                        transform="rotate(-8 130 144)"
                        fill={`url(#lArmOrange-${uid})`}
                      />
                      <ellipse cx="139" cy="156" rx="7.5" ry="9" fill={`url(#lArmNavy-${uid})`} />
                    </g>
                  </g>
                </g>
              </svg>
            </div>

            {/* Lengan Kanan Melambai Luwes & Organik — Poros terkunci tepat di dalam lengan baju 49,117 */}
            <div style={{ zIndex: 1 }} className="absolute inset-0">
              <svg viewBox={vb} fill="none" xmlns="http://www.w3.org/2000/svg" className="h-full w-full">
                <defs>
                  <radialGradient id={`rArmNavy-${uid}`} cx="34%" cy="25%" r="76%">
                    <stop offset="0%" stopColor="#4B5D7B" />
                    <stop offset="52%" stopColor="#2A364B" />
                    <stop offset="100%" stopColor="#141C2B" />
                  </radialGradient>
                  <linearGradient id={`rArmOrange-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#C084FC" />
                    <stop offset="55%" stopColor="#8B5CF6" />
                    <stop offset="100%" stopColor="#6B12FF" />
                  </linearGradient>
                </defs>
                <g transform="translate(49, 117)">
                  <g
                    style={{
                      transformOrigin: "0px 0px",
                      animation: prefersReducedMotion
                        ? "none"
                        : activeMood === "happy"
                        ? "robotWaveHappy 0.95s ease-in-out 2"
                        : "robotWaveIdle 3.2s ease-in-out infinite",
                    }}
                  >
                    <g transform="translate(-49, -117)">
                      <path
                        d="M52 115L38 122L28 106"
                        stroke={`url(#rArmNavy-${uid})`}
                        strokeWidth="14"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      <circle cx="42" cy="121" r="7.5" fill={`url(#rArmOrange-${uid})`} />
                      <circle cx="42" cy="121" r="3.6" fill="#232E40" />
                      <rect
                        x="21"
                        y="98"
                        width="16"
                        height="4.8"
                        rx="2.4"
                        transform="rotate(-32 21 98)"
                        fill={`url(#rArmOrange-${uid})`}
                      />
                      <ellipse
                        cx="22"
                        cy="91"
                        rx="8.5"
                        ry="8"
                        transform="rotate(-24 22 91)"
                        fill={`url(#rArmNavy-${uid})`}
                      />
                      <path
                        d="M15 88L9 79M19 84L15 73M24 83L22 72M28 85L30 76M29 91L36 86"
                        stroke="#32415A"
                        strokeWidth="3.6"
                        strokeLinecap="round"
                      />
                      <circle cx="9" cy="79" r="1.4" fill="#64748B" />
                      <circle cx="15" cy="73" r="1.4" fill="#64748B" />
                      <circle cx="22" cy="72" r="1.4" fill="#64748B" />
                      <circle cx="30" cy="76" r="1.4" fill="#64748B" />
                    </g>
                  </g>
                </g>
              </svg>
            </div>
          </motion.div>
        )}

        {/* ==================== GRUP KEPALA INDEPENDEN (Lebih lincah & memiringkan kepala) ==================== */}
        <motion.div
          style={
            prefersReducedMotion
              ? undefined
              : {
                  rotateX: headRotateX,
                  rotateY: headRotateY,
                  rotateZ: headTiltZ,
                  x: headTranslateX,
                  y: headTranslateY,
                  transformStyle: "preserve-3d",
                  transformOrigin: "50% 42%",
                }
          }
          animate={
            prefersReducedMotion
              ? undefined
              : isPoked
              ? { rotateZ: [0, -8, 8, -4, 0] }
              : { y: [0, -2, 0] }
          }
          transition={
            isPoked
              ? { duration: 0.65, ease: "easeOut" }
              : { duration: 3.4, repeat: Infinity, ease: "easeInOut", delay: 0.25 }
          }
          className="pointer-events-none absolute inset-0"
        >
          {/* Lapisan Volume Belakang Helm (Ketebalan 3D nyata saat kepala menoleh) */}
          <motion.div
            style={prefersReducedMotion ? undefined : { x: backShellShiftX, y: backShellShiftY, z: -14 }}
            className="absolute inset-0"
          >
            <svg viewBox={vb} fill="none" xmlns="http://www.w3.org/2000/svg" className="h-full w-full">
              <defs>
                <radialGradient id={`backShell-${uid}`} cx="36%" cy="24%" r="76%">
                  <stop offset="0%" stopColor="#5E749A" />
                  <stop offset="50%" stopColor="#34435E" />
                  <stop offset="100%" stopColor="#1B2336" />
                </radialGradient>
              </defs>
              <rect
                x="41"
                y="17"
                width="98"
                height="78"
                rx="37"
                fill={`url(#backShell-${uid})`}
                stroke="#A78BFA"
                strokeOpacity="0.28"
                strokeWidth="1.2"
              />
            </svg>
          </motion.div>

          {/* Earcups Samping Ber-Ring Violet (Kedalaman Samping 3D) */}
          <motion.div
            style={prefersReducedMotion ? undefined : { x: earShiftX, y: earShiftY, z: -10 }}
            className="absolute inset-0"
          >
            <svg viewBox={vb} fill="none" xmlns="http://www.w3.org/2000/svg" className="h-full w-full">
              <defs>
                <radialGradient id={`earNavy-${uid}`} cx="34%" cy="25%" r="76%">
                  <stop offset="0%" stopColor="#5D7399" />
                  <stop offset="50%" stopColor="#2A364B" />
                  <stop offset="100%" stopColor="#101624" />
                </radialGradient>
                <linearGradient id={`earOrange-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#D8B4FE" />
                  <stop offset="50%" stopColor="#A855F7" />
                  <stop offset="100%" stopColor="#6B12FF" />
                </linearGradient>
              </defs>
              <rect x="33" y="45" width="14" height="30" rx="7" fill={`url(#earNavy-${uid})`} />
              <ellipse cx="35.5" cy="60" rx="3.4" ry="11" fill={`url(#earOrange-${uid})`} />
              <ellipse cx="36" cy="60" rx="1.4" ry="6.5" fill="#182032" />

              <rect x="133" y="45" width="14" height="30" rx="7" fill={`url(#earNavy-${uid})`} />
              <ellipse cx="144.5" cy="60" rx="3.6" ry="11.5" fill={`url(#earOrange-${uid})`} />
              <ellipse cx="144" cy="60" rx="1.5" ry="7" fill="#182032" />
            </svg>
          </motion.div>

          {/* Cangkang Helm 3D Volumetric + Violet Rim Bounce Light */}
          <motion.div style={prefersReducedMotion ? undefined : { z: 0 }} className="absolute inset-0">
            <svg
              viewBox={vb}
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="h-full w-full drop-shadow-[0_16px_22px_rgba(7,4,18,0.62)]"
            >
              <defs>
                <radialGradient id={`helmet-${uid}`} cx="32%" cy="20%" r="78%">
                  <stop offset="0%" stopColor="#7C94BE" />
                  <stop offset="28%" stopColor="#46587A" />
                  <stop offset="68%" stopColor="#232D42" />
                  <stop offset="100%" stopColor="#0F1422" />
                </radialGradient>
                <radialGradient id={`rimBounce-${uid}`} cx="80%" cy="88%" r="55%">
                  <stop offset="0%" stopColor="#C084FC" stopOpacity="0.48" />
                  <stop offset="55%" stopColor="#8B5CF6" stopOpacity="0.12" />
                  <stop offset="100%" stopColor="#8B5CF6" stopOpacity="0" />
                </radialGradient>
                <linearGradient id={`helmetEdge-${uid}`} x1="15%" y1="0%" x2="85%" y2="100%">
                  <stop offset="0%" stopColor="#D6E4FF" stopOpacity="0.52" />
                  <stop offset="50%" stopColor="#7A90B5" stopOpacity="0.16" />
                  <stop offset="100%" stopColor="#C084FC" stopOpacity="0.45" />
                </linearGradient>
              </defs>
              <rect x="43" y="18" width="94" height="76" rx="36" fill={`url(#helmet-${uid})`} />
              {/* Pantulan cahaya violet dari background DarkVeil di sisi bawah-kanan helm */}
              <rect x="43" y="18" width="94" height="76" rx="36" fill={`url(#rimBounce-${uid})`} />
              <path
                d="M69 20C64 26 62 32 61 36"
                stroke="#141B2B"
                strokeWidth="1.8"
                strokeLinecap="round"
                opacity="0.72"
              />
              <path
                d="M111 20C116 26 118 32 119 36"
                stroke="#141B2B"
                strokeWidth="1.8"
                strokeLinecap="round"
                opacity="0.72"
              />
              {/* Highlight tepi lengkung 3D atas-kiri dan pantulan ungu bawah-kanan */}
              <rect
                x="44"
                y="19"
                width="92"
                height="74"
                rx="35"
                stroke={`url(#helmetEdge-${uid})`}
                strokeWidth="1.8"
              />
            </svg>
          </motion.div>

          {/* Kilau Specular Dinamis di Kening (Bergerak mengikuti cahaya 3D) */}
          <motion.div
            style={prefersReducedMotion ? undefined : { x: glossShiftX, y: glossShiftY, z: 6 }}
            className="absolute inset-0"
          >
            <svg viewBox={vb} fill="none" xmlns="http://www.w3.org/2000/svg" className="h-full w-full">
              <defs>
                <radialGradient id={`domeSpecular-${uid}`} cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.55" />
                  <stop offset="60%" stopColor="#E9D5FF" stopOpacity="0.18" />
                  <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
                </radialGradient>
              </defs>
              <ellipse
                cx="68"
                cy="28"
                rx="22"
                ry="7"
                transform="rotate(-10 68 28)"
                fill={`url(#domeSpecular-${uid})`}
              />
            </svg>
          </motion.div>

          {/* Visor Kaca Hitam Glossy 3D Menonjol */}
          <motion.div
            style={prefersReducedMotion ? undefined : { x: visorShiftX, y: visorShiftY, z: 14 }}
            className="absolute inset-0"
          >
            <svg
              viewBox={vb}
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="h-full w-full drop-shadow-[0_6px_10px_rgba(4,2,12,0.58)]"
            >
              <defs>
                <linearGradient id={`visor-${uid}`} x1="15%" y1="5%" x2="85%" y2="95%">
                  <stop offset="0%" stopColor="#2B2F42" />
                  <stop offset="42%" stopColor="#121420" />
                  <stop offset="100%" stopColor="#07080F" />
                </linearGradient>
                <linearGradient id={`visorRim-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#94A8CC" stopOpacity="0.85" />
                  <stop offset="50%" stopColor="#435270" stopOpacity="0.55" />
                  <stop offset="100%" stopColor="#C084FC" stopOpacity="0.65" />
                </linearGradient>
                <linearGradient id={`glassGlare-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.42" />
                  <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
                </linearGradient>
              </defs>
              {/* Bezel 3D cekung di sekitar kaca visor */}
              <rect
                x="50.5"
                y="33.5"
                width="79"
                height="49"
                rx="22.5"
                fill="#182032"
                stroke={`url(#visorRim-${uid})`}
                strokeWidth="1.8"
              />
              <rect x="53" y="36" width="74" height="44" rx="20" fill={`url(#visor-${uid})`} />
              {/* Pantulan kaca lengkung atas */}
              <ellipse
                cx="72"
                cy="46"
                rx="20"
                ry="8.5"
                transform="rotate(-12 72 46)"
                fill={`url(#glassGlare-${uid})`}
              />
              {/* Pantulan halus violet di tepi bawah kaca visor */}
              <path
                d="M68 77C80 79.5 100 79.5 112 77"
                stroke="#C084FC"
                strokeOpacity="0.38"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>
          </motion.div>

          {/* Mata LED Lengkung + 5 Ekspresi Klik (Melayang di dalam kaca visor) */}
          <motion.div
            style={prefersReducedMotion ? undefined : { x: eyeShiftX, y: eyeShiftY, z: 22 }}
            className="absolute inset-0"
          >
            <svg viewBox={vb} fill="none" xmlns="http://www.w3.org/2000/svg" className="h-full w-full">
              <defs>
                <filter id={`warmGlow-${uid}`} x="-35%" y="-35%" width="170%" height="170%">
                  <feGaussianBlur stdDeviation="2.5" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>

              <g filter={`url(#warmGlow-${uid})`}>
                {activeMood === "thinking" ? (
                  <g>
                    <circle
                      cx="73"
                      cy="57"
                      r="5.5"
                      stroke="#DDD6FE"
                      strokeWidth="3.2"
                      strokeDasharray="12 6"
                    />
                    <circle
                      cx="107"
                      cy="57"
                      r="5.5"
                      stroke="#DDD6FE"
                      strokeWidth="3.2"
                      strokeDasharray="12 6"
                    />
                  </g>
                ) : pokedExpression === "wink" ? (
                  <g>
                    <path
                      d="M65 59C66.5 49.5 79.5 49.5 81 59"
                      stroke="#E9D5FF"
                      strokeWidth="4.4"
                      strokeLinecap="round"
                    />
                    <path
                      d="M100 52L112 57.5L100 63"
                      stroke="#E9D5FF"
                      strokeWidth="4"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M84 67.5C87 71 93 71 96 67.5"
                      stroke="#E9D5FF"
                      strokeWidth="3"
                      strokeLinecap="round"
                    />
                    <ellipse cx="63" cy="66" rx="4.5" ry="2.2" fill="#FF8FA3" opacity="0.7" />
                    <ellipse cx="117" cy="66" rx="4.5" ry="2.2" fill="#FF8FA3" opacity="0.7" />
                  </g>
                ) : pokedExpression === "star" ? (
                  <g>
                    <path
                      d="M73 48L75.4 54.6L82 57L75.4 59.4L73 66L70.6 59.4L64 57L70.6 54.6L73 48Z"
                      fill="#E9D5FF"
                    />
                    <path
                      d="M107 48L109.4 54.6L116 57L109.4 59.4L107 66L104.6 59.4L98 57L104.6 54.6L107 48Z"
                      fill="#E9D5FF"
                    />
                    <path
                      d="M82 67C85.5 72.5 94.5 72.5 98 67"
                      stroke="#E9D5FF"
                      strokeWidth="3.2"
                      strokeLinecap="round"
                    />
                  </g>
                ) : pokedExpression === "love" ? (
                  <g>
                    <path
                      d="M73 65C73 65 64 59.2 64 53.8C64 50.8 66.4 49 68.8 49C70.6 49 72.1 50.1 73 51.6C73.9 50.1 75.4 49 77.2 49C79.6 49 82 50.8 82 53.8C82 59.2 73 65 73 65Z"
                      fill="#FF869E"
                    />
                    <path
                      d="M107 65C107 65 98 59.2 98 53.8C98 50.8 100.4 49 102.8 49C104.6 49 106.1 50.1 107 51.6C107.9 50.1 109.4 49 111.2 49C113.6 49 116 50.8 116 53.8C116 59.2 107 65 107 65Z"
                      fill="#FF869E"
                    />
                    <path
                      d="M84 68.5C87.2 72 92.8 72 96 68.5"
                      stroke="#E9D5FF"
                      strokeWidth="3"
                      strokeLinecap="round"
                    />
                  </g>
                ) : pokedExpression === "surprised" ? (
                  <g>
                    <circle cx="73" cy="55" r="7" fill="#E9D5FF" />
                    <circle cx="70.8" cy="52.5" r="2.2" fill="#FFFFFF" />
                    <circle cx="107" cy="55" r="7" fill="#E9D5FF" />
                    <circle cx="104.8" cy="52.5" r="2.2" fill="#FFFFFF" />
                    <ellipse
                      cx="90"
                      cy="68.5"
                      rx="4.2"
                      ry="5"
                      stroke="#E9D5FF"
                      strokeWidth="2.8"
                    />
                  </g>
                ) : pokedExpression === "laugh" ? (
                  <g>
                    <path
                      d="M66 51.5L78 57L66 62.5"
                      stroke="#E9D5FF"
                      strokeWidth="4.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M114 51.5L102 57L114 62.5"
                      stroke="#E9D5FF"
                      strokeWidth="4.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M81 65.5H99C98.5 72 81.5 72 81 65.5Z"
                      fill="#E9D5FF"
                    />
                    <ellipse cx="63" cy="66" rx="4.5" ry="2.2" fill="#FF8FA3" opacity="0.78" />
                    <ellipse cx="117" cy="66" rx="4.5" ry="2.2" fill="#FF8FA3" opacity="0.78" />
                  </g>
                ) : isBlinking ? (
                  <g>
                    <path
                      d="M65 59H81"
                      stroke="#E9D5FF"
                      strokeWidth="3.8"
                      strokeLinecap="round"
                    />
                    <path
                      d="M99 59H115"
                      stroke="#E9D5FF"
                      strokeWidth="3.8"
                      strokeLinecap="round"
                    />
                  </g>
                ) : (
                  <g>
                    <path
                      d={
                        activeMood === "happy"
                          ? "M64 61C65.5 49.5 80.5 49.5 82 61"
                          : "M65 60.5C66.5 51 79.5 51 81 60.5"
                      }
                      stroke="#E9D5FF"
                      strokeWidth={activeMood === "happy" ? "4.6" : "4.2"}
                      strokeLinecap="round"
                    />
                    <path
                      d={
                        activeMood === "happy"
                          ? "M98 61C99.5 49.5 114.5 49.5 116 61"
                          : "M99 60.5C100.5 51 113.5 51 115 60.5"
                      }
                      stroke="#E9D5FF"
                      strokeWidth={activeMood === "happy" ? "4.6" : "4.2"}
                      strokeLinecap="round"
                    />
                  </g>
                )}
              </g>
            </svg>
          </motion.div>
        </motion.div>
      </motion.div>
    </div>
  );
}
