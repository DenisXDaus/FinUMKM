"use client";

import { memo, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  AlertTriangle,
  ArrowDownRight,
  ArrowRight,
  BarChart3,
  Bell,
  CheckCircle2,
  Clock,
  FileText,
  Globe,
  Instagram,
  Linkedin,
  LogIn,
  Mail,
  Menu,
  MessageCircle,
  Share2,
  ShieldCheck,
  Sparkles,
  Store,
  TrendingUp,
  X,
  Zap,
} from "lucide-react";
import { useFinance } from "@/context/FinanceContext";
import { useTheme } from "@/context/ThemeContext";
import CurlyScrollbar from "@/components/CurlyScrollbar";
import ClickSpark from "@/components/reactbits/ClickSpark";
import Magnet from "@/components/reactbits/Magnet";
import { formatRupiah } from "@/utils/format";

const InteractiveClayRobot = dynamic(
  () => import("@/components/InteractiveClayRobot"),
  { ssr: false }
);

const NAV_ITEMS = [
  { id: "beranda", href: "#beranda", label: "BERANDA", isRoute: false },
  { id: "alur", href: "#alur", label: "ALUR", isRoute: false },
  { id: "ekosistem", href: "#ekosistem", label: "FITUR", isRoute: false },
  { id: "kendali", href: "#kendali", label: "TENTANG", isRoute: false },
  { id: "dashboard", href: "/dashboard", label: "DASBOR", isRoute: true },
];

const LandingNavbar = memo(function LandingNavbar({
  isLight,
  prefersReducedMotion,
  lenisRef,
}) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [islandHovered, setIslandHovered] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("beranda");
  const scrolledRef = useRef(false);
  const activeSectionRef = useRef("beranda");

  useEffect(() => {
    let rafId = 0;
    const sectionIds = ["kendali", "ekosistem", "alur", "beranda"];
    let cachedSections = null;

    const getSections = () => {
      if (
        cachedSections &&
        cachedSections.every((item) => item.el && item.el.isConnected)
      ) {
        return cachedSections;
      }
      cachedSections = sectionIds.map((id) => ({
        id,
        el: document.getElementById(id),
      }));
      return cachedSections;
    };

    const updateOnScroll = () => {
      rafId = 0;
      const nextScrolled = window.scrollY > 48;
      if (nextScrolled !== scrolledRef.current) {
        scrolledRef.current = nextScrolled;
        setIsScrolled(nextScrolled);
      }

      const sections = getSections();
      let nextActive = "beranda";
      for (let i = 0; i < sections.length; i++) {
        const { id, el } = sections[i];
        if (el && el.getBoundingClientRect().top <= 240) {
          nextActive = id;
          break;
        }
      }
      if (nextActive !== activeSectionRef.current) {
        activeSectionRef.current = nextActive;
        setActiveSection(nextActive);
      }
    };

    const onScroll = () => {
      if (!rafId) rafId = requestAnimationFrame(updateOnScroll);
    };
    updateOnScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  useEffect(() => {
    const lenis = lenisRef.current;
    if (!lenis) return;
    if (mobileNavOpen) {
      lenis.stop();
    } else {
      lenis.start();
    }
  }, [mobileNavOpen, lenisRef]);

  return (
    <>
      {/* ==================== DYNAMIC ISLAND GLASSMORPHISM NAVBAR ==================== */}
      <div className="pointer-events-none fixed inset-x-0 top-0 z-50 flex justify-center px-3 pt-3.5 sm:px-6 sm:pt-4">
        <header
          onMouseEnter={() => setIslandHovered(true)}
          onMouseLeave={() => setIslandHovered(false)}
          className={`pointer-events-auto flex items-center justify-between rounded-full [transform:translateZ(0)] backdrop-blur-sm transition-[max-width,padding,background-color,border-color,transform] duration-300 ease-out ${
            !prefersReducedMotion && isScrolled && islandHovered
              ? "translate-y-[2px] scale-[1.025]"
              : ""
          } ${
            isScrolled
              ? isLight
                ? "w-full max-w-[250px] gap-3 border border-white/95 bg-white/88 px-3.5 py-2 shadow-[0_18px_42px_-10px_rgba(15,23,42,0.18),0_0_0_1px_rgba(15,23,42,0.06),inset_0_1.5px_1px_rgba(255,255,255,1)] sm:max-w-[360px] sm:gap-5 sm:px-5 md:max-w-[700px]"
                : "w-full max-w-[250px] gap-3 border border-white/30 bg-zinc-950/82 px-3.5 py-2 shadow-[0_22px_50px_-10px_rgba(0,0,0,0.75),inset_0_1.5px_1px_rgba(255,255,255,0.35)] sm:max-w-[360px] sm:gap-5 sm:px-5 md:max-w-[700px]"
              : isLight
              ? "w-full max-w-6xl gap-4 border border-white/90 bg-white/80 px-5 py-3 shadow-[0_14px_34px_-12px_rgba(15,23,42,0.12),0_0_0_1px_rgba(15,23,42,0.05),inset_0_1.5px_1px_rgba(255,255,255,0.96)] sm:px-7"
              : "w-full max-w-6xl gap-4 border border-white/25 bg-zinc-950/72 px-5 py-3 shadow-[0_16px_38px_-12px_rgba(0,0,0,0.6),inset_0_1.5px_1px_rgba(255,255,255,0.32)] sm:px-7"
          }`}
        >
          {/* Brand */}
          <Link
            href="/"
            className="flex shrink-0 items-center gap-2 text-sm font-bold tracking-[0.06em] text-stone-100 sm:text-base sm:tracking-[0.14em]"
          >
            <span
              className={`inline-block rounded-full transition-all duration-300 ${
                isScrolled
                  ? isLight
                    ? "h-2 w-2 bg-[#0D9488]"
                    : "h-2 w-2 bg-teal-400 shadow-[0_0_10px_rgba(45,212,191,0.95)]"
                  : "h-0 w-0 opacity-0"
              }`}
            />
            <span>LabaUMKM</span>
          </Link>

          {/* Menu Navigasi Tengah */}
          <nav
            aria-label="Navigasi Landing Page"
            className={`hidden items-center font-semibold tracking-wider text-stone-200 transition-all duration-300 md:flex ${
              isScrolled ? "gap-1 text-[11px]" : "gap-4 text-xs"
            }`}
          >
            {NAV_ITEMS.map((item) => {
              const isActive = !item.isRoute && activeSection === item.id;
              const cls = `rounded-full px-3 py-1 transition-all duration-300 ${
                isActive
                  ? isLight
                    ? "bg-black/10 text-black"
                    : "bg-white/20 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.35)]"
                  : isLight
                  ? "hover:bg-black/5 hover:text-black"
                  : "hover:bg-white/10 hover:text-white"
              }`;
              return item.isRoute ? (
                <Link key={item.id} href={item.href} className={cls}>
                  {item.label}
                </Link>
              ) : (
                <a key={item.id} href={item.href} className={cls}>
                  {item.label}
                </a>
              );
            })}
          </nav>

          {/* Aksi Kanan */}
          <div className="flex shrink-0 items-center gap-2">
            <Link
              href="/login"
              className={`hidden items-center justify-center gap-1.5 rounded-full border font-semibold backdrop-blur-md transition-all duration-300 sm:inline-flex ${
                isLight
                  ? "border-[#1E3A5F] bg-[#1E3A5F] px-4 py-1.5 text-xs text-white hover:bg-[#152B47]"
                  : "border-white/35 bg-white/15 px-4 py-1.5 text-xs text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.35)] hover:bg-white/25"
              }`}
            >
              <LogIn className="h-3.5 w-3.5" />
              <span>Masuk</span>
            </Link>
            <button
              type="button"
              onClick={() => setMobileNavOpen((v) => !v)}
              aria-label={mobileNavOpen ? "Tutup menu navigasi" : "Buka menu navigasi"}
              aria-expanded={mobileNavOpen}
              className={`inline-flex h-9 w-9 items-center justify-center rounded-full border backdrop-blur-md transition-all duration-200 md:hidden ${
                isLight
                  ? "border-black/15 bg-white/80 text-black hover:bg-white"
                  : "border-white/35 bg-white/15 text-white hover:bg-white/25"
              }`}
            >
              {mobileNavOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </header>
      </div>

      {/* Dropdown Hamburger Mobile */}
      <AnimatePresence>
        {mobileNavOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileNavOpen(false)}
              className="fixed inset-0 z-40 bg-black/35 backdrop-blur-[3px] md:hidden"
            />
            <motion.div
              initial={
                prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -14, scale: 0.94 }
              }
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={
                prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -10, scale: 0.95 }
              }
              transition={{ type: "spring", stiffness: 320, damping: 26 }}
              className={`fixed inset-x-3 top-20 z-50 mx-auto max-w-md rounded-3xl p-4 backdrop-blur-md md:hidden ${
                isLight
                  ? "border border-white/95 bg-white/90 shadow-[0_22px_48px_-12px_rgba(15,23,42,0.22)]"
                  : "border border-white/30 bg-zinc-950/90 shadow-[0_24px_54px_-12px_rgba(0,0,0,0.8)]"
              }`}
            >
              <nav aria-label="Menu Mobile Landing Page" className="flex flex-col gap-1.5">
                {NAV_ITEMS.map((item) => {
                  const isActive = !item.isRoute && activeSection === item.id;
                  const cls = `flex items-center justify-between rounded-2xl px-4 py-2.5 text-sm font-semibold transition ${
                    isActive
                      ? isLight
                        ? "bg-black/10 text-black"
                        : "bg-white/20 text-white"
                      : isLight
                      ? "text-stone-800 hover:bg-black/5"
                      : "text-white/90 hover:bg-white/10"
                  }`;
                  return item.isRoute ? (
                    <Link
                      key={item.id}
                      href={item.href}
                      onClick={() => setMobileNavOpen(false)}
                      className={cls}
                    >
                      <span>{item.label}</span>
                      <ArrowRight className="h-3.5 w-3.5 opacity-70" />
                    </Link>
                  ) : (
                    <a
                      key={item.id}
                      href={item.href}
                      onClick={() => setMobileNavOpen(false)}
                      className={cls}
                    >
                      <span>{item.label}</span>
                    </a>
                  );
                })}
                <div className={`my-1.5 h-px ${isLight ? "bg-black/10" : "bg-white/15"}`} />
                <Link
                  href="/login"
                  onClick={() => setMobileNavOpen(false)}
                  className={`flex items-center justify-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-bold transition ${
                    isLight
                      ? "bg-black text-white hover:bg-black/90"
                      : "border border-white/35 bg-white/20 text-white hover:bg-white/30"
                  }`}
                >
                  <LogIn className="h-4 w-4" />
                  <span>Masuk ke Aplikasi</span>
                </Link>
              </nav>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
});

const LandingPageContent = memo(function LandingPageContent({
  isLight,
  prefersReducedMotion,
  displayNetProfit,
  displayPendingCount,
  displayUnpaidTotal,
}) {
  const rootRef = useRef(null);
  const lenisRef = useRef(null);
  const marqueeWrapRef = useRef(null);
  const marqueeTrackRef = useRef(null);
  const horizontalPinRef = useRef(null);
  const horizontalTrackRef = useRef(null);
  const horizontalProgressRef = useRef(null);
  const commandPinRef = useRef(null);

  useEffect(() => {
    const wrap = marqueeWrapRef.current;
    const track = marqueeTrackRef.current;
    if (!wrap || !track) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.some((entry) => entry.isIntersecting);
        track.style.animationPlayState = visible ? "" : "paused";
      },
      { threshold: 0 }
    );
    observer.observe(wrap);
    return () => observer.disconnect();
  }, []);

  // ==================== LENIS + GSAP SCROLLTRIGGER SYNC ====================
  useEffect(() => {
    if (prefersReducedMotion) return;

    gsap.registerPlugin(ScrollTrigger);

    const lenis = new Lenis({
      lerp: 0.135,
      smoothWheel: true,
      wheelMultiplier: 1,
      anchors: { offset: -96 },
      stopInertiaOnNavigate: true,
    });
    lenisRef.current = lenis;

    lenis.on("scroll", ScrollTrigger.update);

    const updateLenis = (time) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(updateLenis);
    gsap.ticker.lagSmoothing(0);

    const ctx = gsap.context(() => {
      // 1. HERO KINETIC ENTRANCE TIMELINE
      const heroTl = gsap.timeline({ defaults: { ease: "power4.out" } });

      heroTl
        .from(".hero-meta", {
          y: 22,
          opacity: 0,
          duration: 0.7,
          stagger: 0.08,
          clearProps: "transform,opacity",
        })
        .from(
          ".hero-char",
          {
            yPercent: 120,
            rotateZ: 7,
            opacity: 0,
            duration: 0.95,
            stagger: 0.055,
            clearProps: "transform,opacity",
          },
          "-=0.45"
        )
        .from(
          ".hero-copy",
          {
            y: 28,
            opacity: 0,
            duration: 0.75,
            stagger: 0.1,
            clearProps: "transform,opacity",
          },
          "-=0.55"
        )
        .from(
          ".hero-robot-stage",
          {
            scale: 0.8,
            y: 64,
            opacity: 0,
            duration: 1.0,
            ease: "back.out(1.45)",
            clearProps: "transform,opacity",
          },
          "-=0.7"
        );

      // 2. PINNED HORIZONTAL SHOWCASE (#alur) — AKTIF DI SEMUA UKURAN LAYAR (MOBILE, TABLET & DESKTOP)
      const pinSection = horizontalPinRef.current;
      const track = horizontalTrackRef.current;
      if (pinSection && track) {
        const getScrollAmount = () =>
          Math.max(0, track.scrollWidth - pinSection.clientWidth + 24);

        gsap.to(track, {
          x: () => -getScrollAmount(),
          ease: "none",
          scrollTrigger: {
            trigger: pinSection,
            start: "top top+=76",
            end: () => `+=${getScrollAmount() + 180}`,
            pin: true,
            pinSpacing: true,
            scrub: true,
            fastScrollEnd: true,
            invalidateOnRefresh: true,
            anticipatePin: 1,
            onUpdate: (self) => {
              if (horizontalProgressRef.current) {
                horizontalProgressRef.current.style.transform = `scaleX(${Math.max(
                  0.06,
                  self.progress
                )})`;
              }
            },
          },
        });
      }

      // 3. SECTION HEADERS MASKED REVEAL
      gsap.utils.toArray(".reveal-heading").forEach((el) => {
        gsap.from(el, {
          y: 44,
          opacity: 0,
          duration: 0.9,
          ease: "power3.out",
          scrollTrigger: {
            trigger: el,
            start: "top 85%",
            once: true,
          },
        });
      });

      // 4. BENTO CARDS DRAMATIC STAGGER + SVG DRAW + PROGRESS FILL
      gsap.from(".bento-card", {
        y: 56,
        scale: 0.96,
        opacity: 0,
        duration: 0.85,
        stagger: 0.12,
        ease: "power3.out",
        scrollTrigger: {
          trigger: ".bento-grid",
          start: "top 82%",
          once: true,
        },
      });

      gsap.utils.toArray(".bento-progress-fill").forEach((bar) => {
        gsap.fromTo(
          bar,
          { scaleX: 0, transformOrigin: "left center" },
          {
            scaleX: 1,
            duration: 1.15,
            ease: "power3.out",
            scrollTrigger: {
              trigger: bar,
              start: "top 88%",
              once: true,
            },
          }
        );
      });

      gsap.utils.toArray(".kanal-path").forEach((path) => {
        const len =
          typeof path.getTotalLength === "function" ? path.getTotalLength() : 260;
        gsap.fromTo(
          path,
          { strokeDasharray: len, strokeDashoffset: len },
          {
            strokeDashoffset: 0,
            duration: 1.4,
            ease: "power2.inOut",
            scrollTrigger: {
              trigger: ".kanal-svg",
              start: "top 82%",
              once: true,
            },
          }
        );
      });

      // 5. COMMAND CENTER SCRUBBED CINEMATIC TIMELINE (#kendali — NO OVERLAP)
      const cmdSection = commandPinRef.current;
      if (cmdSection) {
        const cmdCurve = cmdSection.querySelector(".cmd-profit-curve");
        const curveLen =
          cmdCurve && typeof cmdCurve.getTotalLength === "function"
            ? cmdCurve.getTotalLength()
            : 520;

        if (cmdCurve) {
          gsap.set(cmdCurve, {
            strokeDasharray: curveLen,
            strokeDashoffset: curveLen,
          });
        }

        const cmdTl = gsap.timeline({
          scrollTrigger: {
            trigger: cmdSection,
            start: "top 78%",
            end: "center 45%",
            scrub: true,
            fastScrollEnd: true,
            invalidateOnRefresh: true,
          },
        });

        cmdTl
          .from(".cmd-panel-frame", {
            y: 48,
            scale: 0.94,
            opacity: 0.35,
            duration: 0.8,
            ease: "power2.out",
          })
          .from(
            ".cmd-kpi-card",
            {
              y: 22,
              opacity: 0,
              stagger: 0.15,
              duration: 0.55,
            },
            "-=0.3"
          )
          .to(
            ".cmd-profit-curve",
            {
              strokeDashoffset: 0,
              duration: 0.9,
              ease: "power2.inOut",
            },
            "-=0.25"
          )
          .from(
            ".cmd-action-row",
            {
              x: 24,
              opacity: 0,
              stagger: 0.16,
              duration: 0.55,
            },
            "-=0.35"
          );
      }

      // 6. GIANT FOOTER WORDMARK SCRUB REVEAL
      gsap.from(".footer-wordmark", {
        yPercent: 48,
        opacity: 0.25,
        ease: "none",
        scrollTrigger: {
          trigger: ".footer-wordmark-wrap",
          start: "top bottom",
          end: "bottom bottom",
          scrub: true,
        },
      });
    }, rootRef);

    ScrollTrigger.sort();
    const rafRefresh = requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });
    const timerRefresh = setTimeout(() => {
      ScrollTrigger.refresh();
    }, 180);

    return () => {
      cancelAnimationFrame(rafRefresh);
      clearTimeout(timerRefresh);
      gsap.ticker.remove(updateLenis);
      ctx.revert();
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [prefersReducedMotion]);

  const marqueeItems = [
    "CATAT CEPAT HARIAN",
    "KOMISI APLIKASI GOFOOD • GRABFOOD • SHOPEEFOOD",
    "PERSETUJUAN OTOMATIS",
    "RADAR KAS 30 HARI",
    "PENGINGAT TAGIHAN WHATSAPP",
    "REKAP UNTUNG RUGI PDF",
    "ASISTEN KEUANGAN UMKM KULINER",
  ];

  const leftLetters = [
    { char: "L", shift: "-translate-y-0.5 sm:-translate-y-2" },
    { char: "a", shift: "translate-y-1 sm:translate-y-4 scale-95 sm:scale-90" },
    { char: "b", shift: "-translate-y-0.5 sm:-translate-y-1" },
    { char: "a", shift: "translate-y-0.5 sm:translate-y-2 scale-95" },
  ];

  const rightLetters = [
    { char: "M", shift: "translate-y-2 sm:translate-y-4 scale-95" },
    { char: "K", shift: "-translate-y-1 sm:-translate-y-2" },
    { char: "M", shift: "translate-y-1 sm:translate-y-2" },
  ];

  const workflowCards = [
    {
      step: "01",
      tag: "CATAT BAHASA HARIAN",
      title: "Catat Penjualan Semudah Chat",
      desc: "Cukup tulis transaksi harian seperti biasa. Sistem langsung memilah omzet, komisi aplikasi, modal bahan, dan uang muka pelanggan.",
      metricLabel: "CONTOH REKAP",
      metricValue: "GoFood 15 Nasgor",
      badge: "Otomatis Terpilah",
      href: "/catat",
    },
    {
      step: "02",
      tag: "KOMISI APLIKASI",
      title: "Bedah Komisi GoFood & Grab",
      desc: "Bandingkan untung bersih tiap porsi antara makan di tempat, GoFood, GrabFood, dan ShopeeFood lengkap dengan saran harga jual aman.",
      metricLabel: "KOMISI APLIKASI",
      metricValue: "20% + Rp1.000",
      badge: "Untung Terjaga",
      href: "/menu",
    },
    {
      step: "03",
      tag: "PERLU PERSETUJUAN",
      title: "Deteksi Modal Bahan Naik",
      desc: "Saat harga telur naik +21,4%, LabaUMKM menyiapkan 3 opsi solusi modal bahan & harga jual. Anda tetap memegang kendali penuh: Setujui, Ubah, atau Tolak.",
      metricLabel: "USULAN MENUNGGU",
      metricValue: `${displayPendingCount} Perlu Dicek`,
      badge: "Kendali Penuh Anda",
      href: "/persetujuan",
    },
    {
      step: "04",
      tag: "PREDIKSI KAS 30 HARI",
      title: "Radar Kas & Tagihan WhatsApp",
      desc: "Peringatan dini jika saldo diperkirakan menipis sebelum tanggal sewa, lengkap dengan pengingat pelunasan tagihan pelanggan via WhatsApp.",
      metricLabel: "TAGIHAN BELUM LUNAS",
      metricValue: formatRupiah(displayUnpaidTotal),
      badge: "Siap Ditagih",
      href: "/prediksi",
    },
    {
      step: "05",
      tag: "LAPORAN SIAP MODAL",
      title: "Rekap Untung Rugi 3 Bulan",
      desc: "Ringkasan keuangan rapi dalam bahasa sehari-hari lengkap dengan estimasi cicilan aman 30%—siap dicetak PDF untuk pengajuan modal.",
      metricLabel: "UNTUNG BERSIH",
      metricValue: formatRupiah(displayNetProfit),
      badge: "Siap Cetak PDF",
      href: "/rekap",
    },
  ];

  const liveLogs = [
    {
      title: "GoFood_Rekap_Siang.trx",
      desc: "15 Nasi Goreng • Komisi Aplikasi 20% + Rp1.000 otomatis terhitung.",
    },
    {
      title: "Tagihan_BuSari_Katering.json",
      desc: "Masuk Rp500.000 • Sisa Rp500.000 tercatat ke Tagihan Belum Lunas.",
    },
    {
      title: "Modal_Telur_5kg.log",
      desc: "Belanja Rp170.000 • Kenaikan Modal Bahan +21,4% terdeteksi otomatis.",
    },
  ];

  const hitlAlerts = [
    {
      icon: AlertTriangle,
      title: "Kenaikan Harga Telur (+21,4%)",
      time: "2m lalu",
      desc: "3 opsi solusi Modal Bahan siap Anda tinjau untuk Nasi Goreng & Nasi Kotak.",
      tone: "text-amber-700 bg-amber-100 dark:text-amber-300 dark:bg-amber-500/20",
    },
    {
      icon: AlertTriangle,
      title: "Untung GoFood Mulai Tipis",
      time: "5m lalu",
      desc: "Usulan penyesuaian harga Es Teh Manis ke Rp8.000 menunggu persetujuan.",
      tone: "text-amber-700 bg-amber-100 dark:text-amber-300 dark:bg-amber-500/20",
    },
    {
      icon: Bell,
      title: "Peringatan Sewa Tempat Tgl 25",
      time: "10m lalu",
      desc: "Saldo kas diprediksi kurang Rp800.000 — bisa ditutup dari Tagihan Bu Sari.",
      tone: "text-rose-700 bg-rose-100 dark:text-rose-300 dark:bg-rose-500/20",
    },
  ];

  return (
    <div
      ref={rootRef}
      className="editorial-grid-bg relative min-h-screen overflow-x-clip bg-[#F8FAFC] px-3 pt-0 pb-0 sm:px-6 lg:px-10"
    >
      {/* Custom Hand-Drawn Loop-de-Loop Scrollbar (Desktop/Tablet) */}
      <CurlyScrollbar lenisRef={lenisRef} />

      <LandingNavbar
        isLight={isLight}
        prefersReducedMotion={prefersReducedMotion}
        lenisRef={lenisRef}
      />

      <div className="relative mx-auto max-w-6xl">
        {/* ==================== 1. EDITORIAL POSTER HERO (FULL-WIDTH GIANT TYPOGRAPHY + 3D CENTER) ==================== */}
        <section
          id="beranda"
          className="relative mx-[calc(50%-50vw)] flex min-h-[100svh] w-screen flex-col justify-between px-4 pt-20 pb-0 sm:px-8 sm:pt-[76px] lg:px-14"
        >
          {/* Main Poster Stage */}
          <div className="relative flex w-full flex-1 flex-col justify-center gap-7 py-2 sm:justify-between sm:gap-0 sm:py-3">
            {/* Center Group: LabaUMKM + Ayam 3D + Callout Panah */}
            <div className="relative flex w-full flex-col items-start justify-center py-0 sm:my-auto sm:items-center sm:py-2">
              {/* Center Stage: Adaptif terhadap lebar & tinggi layar (pas di HP, laptop, maupun monitor besar) */}
              <div className="relative flex w-full items-center justify-start pt-12 pb-2 sm:justify-center sm:pt-14 sm:pb-4">
              {/* Giant Full-Width Poster Wordmark: Laba + U(with 3D Rooster inside) + MKM */}
              <h1
                aria-label="LabaUMKM"
                className="hero-parallax-text relative z-10 flex w-full select-none items-baseline justify-start leading-[0.82] sm:justify-center"
              >
                {/* Kiri: L a b a */}
                <span className="pointer-events-none flex shrink-0 items-baseline overflow-visible">
                  {leftLetters.map((item, idx) => (
                    <span
                      key={`l-${item.char}-${idx}`}
                      className={`hero-char inline-block origin-center scale-y-[1.18] text-[15vw] font-black tracking-[-0.03em] sm:scale-y-[1.22] sm:text-[min(13.5vw,23vh)] sm:tracking-[-0.055em] ${
                        item.shift
                      } ${isLight ? "text-[#1E3A5F]" : "text-teal-300"}`}
                      style={{
                        textShadow: isLight
                          ? "4px 6px 0px rgba(13, 148, 136, 0.9)"
                          : "4px 6px 0px rgba(15, 23, 42, 0.95), 0 18px 36px rgba(13, 148, 136, 0.3)",
                      }}
                    >
                      {item.char}
                    </span>
                  ))}
                </span>

                {/* Tengah: Ayam 3D mengintip di sisi kiri belakang huruf U */}
                <span className="relative mx-[0.6vw] inline-flex shrink-0 items-end justify-center overflow-visible">
                  {/* Callout + Panah Mobile (di kanan atas ayam, panah melengkung ke kiri bawah menunjuk ayam) */}
                  <div className="hero-meta pointer-events-none absolute -top-[58%] left-[18%] z-30 flex items-center gap-1.5 whitespace-nowrap sm:hidden">
                    <svg
                      viewBox="0 0 64 28"
                      fill="none"
                      className="h-5 w-11 shrink-0 -scale-x-100 text-[#1E3A5F]"
                      aria-hidden="true"
                    >
                      <path
                        d="M2 16 C14 4, 28 24, 24 14 C20 4, 44 4, 58 22"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                      />
                      <path
                        d="M52 22 L59 23 L58 15"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                    <span className="text-xs font-semibold tracking-tight text-[#1E3A5F]">
                      Asisten Keuangan Kuliner
                    </span>
                  </div>

                  {/* Callout + Panah Desktop/Tablet terkunci langsung ke posisi ayam 3D */}
                  <div className="hero-meta pointer-events-none absolute -top-[34%] right-[112%] z-30 hidden items-center gap-2.5 whitespace-nowrap sm:flex">
                    <span className="text-base font-semibold tracking-tight text-[#1E3A5F] lg:text-lg">
                      Asisten Keuangan Kuliner
                    </span>
                    <svg
                      viewBox="0 0 64 28"
                      fill="none"
                      className="h-6 w-14 shrink-0 text-[#1E3A5F] lg:h-7 lg:w-16"
                      aria-hidden="true"
                    >
                      <path
                        d="M2 16 C14 4, 28 24, 24 14 C20 4, 44 4, 58 22"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                      />
                      <path
                        d="M52 22 L59 23 L58 15"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </div>

                  {/* Layer 1 (z-10): Ayam 3D kecil di sisi kiri belakang huruf U — muka tampak jelas, hanya kepala ikut mouse & sayap melambai saat diklik */}
                  <div
                    title="Klik maskot 3D untuk melambai!"
                    className="pointer-events-none absolute bottom-[6%] -left-[4%] z-10 -translate-x-1/2 -rotate-[6deg]"
                  >
                    <div className="hero-robot-stage pointer-events-auto h-[22vw] w-[22vw] max-h-[300px] max-w-[300px] min-h-[110px] min-w-[110px] sm:h-[min(19vw,31vh)] sm:w-[min(19vw,31vh)]">
                      <InteractiveClayRobot
                        size="xl"
                        peekPose
                        interactivePoke
                        className="!h-full !w-full"
                      />
                    </div>
                  </div>

                  {/* Layer 2 (z-20): Huruf U utuh di depan */}
                  <span
                    className={`hero-char pointer-events-none relative z-20 inline-block origin-center scale-y-[1.18] text-[16.8vw] font-black tracking-[-0.05em] sm:scale-y-[1.22] sm:text-[min(14.8vw,25vh)] ${
                      isLight ? "text-[#1E3A5F]" : "text-teal-300"
                    }`}
                    style={{
                      textShadow: isLight
                        ? "4px 6px 0px rgba(13, 148, 136, 0.9)"
                        : "4px 6px 0px rgba(15, 23, 42, 0.95), 0 18px 36px rgba(13, 148, 136, 0.3)",
                    }}
                  >
                    U
                  </span>
                </span>

                {/* Kanan: M K M + Starburst Sticker */}
                <span className="pointer-events-none relative flex shrink-0 items-baseline overflow-visible">
                  {rightLetters.map((item, idx) => (
                    <span
                      key={`r-${item.char}-${idx}`}
                      className={`hero-char inline-block origin-center scale-y-[1.18] text-[15vw] font-black tracking-[-0.055em] sm:scale-y-[1.22] sm:text-[min(13vw,22.5vh)] ${
                        item.shift
                      } ${isLight ? "text-[#1E3A5F]" : "text-teal-300"}`}
                      style={{
                        textShadow: isLight
                          ? "4px 6px 0px rgba(13, 148, 136, 0.9)"
                          : "4px 6px 0px rgba(15, 23, 42, 0.95), 0 18px 36px rgba(13, 148, 136, 0.3)",
                      }}
                    >
                      {item.char}
                    </span>
                  ))}
                </span>
              </h1>
              </div>
            </div>

            {/* Bottom Row: Left Editorial Credit/Copy + Right CTA Buttons */}
            <div className="hero-copy relative z-30 mt-0 flex w-full flex-col items-start justify-between gap-5 sm:mt-1 md:flex-row md:items-end">
              <div className="max-w-lg">
                <p
                  className={`text-lg font-bold tracking-tight sm:text-xl lg:text-2xl ${
                    isLight ? "text-[#1E3A5F]" : "text-stone-50"
                  }`}
                >
                  Asisten Keuangan Harian Untuk
                </p>
                <p
                  className={`mt-1 text-lg font-bold tracking-tight sm:text-xl lg:text-2xl ${
                    isLight ? "text-[#1E3A5F]" : "text-stone-50"
                  }`}
                >
                  Warung, Kedai &amp; Katering UMKM
                </p>
                <p className="mt-1 text-sm leading-relaxed text-stone-400 lg:text-base">
                  Catat penjualan pakai bahasa sehari-hari, pantau komisi aplikasi GoFood,
                  GrabFood &amp; ShopeeFood, serta jaga saldo kas 30 hari tetap aman.
                </p>
              </div>

              <div className="flex w-full flex-wrap items-center gap-2.5 sm:w-auto sm:gap-3">
                <ClickSpark sparkColor="#EFF6FF">
                  <Magnet padding={24} magnetStrength={4}>
                    <Link
                      href="/dashboard"
                      className="clay-button-primary rounded-full px-6 py-3 text-xs font-bold uppercase tracking-wider sm:px-7 sm:py-3.5 sm:text-sm"
                    >
                      <span>Mulai Sekarang</span>
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </Magnet>
                </ClickSpark>

                <a
                  href="#alur"
                  className="clay-button-secondary inline-flex items-center gap-2 rounded-full px-5 py-3 text-xs font-bold uppercase tracking-wider sm:px-6 sm:py-3.5 sm:text-sm"
                >
                  <span>Lihat Alur Kerja</span>
                  <ArrowDownRight className="h-4 w-4" />
                </a>
              </div>
            </div>
          </div>

          {/* Full-Bleed Kinetic Marquee Ribbon (Gaya Sobekan Kertas) */}
          <div className="-mx-4 mt-4 w-screen py-2 sm:-mx-8 sm:mt-3 sm:py-3 lg:-mx-14">
            <div ref={marqueeWrapRef} className="torn-marquee py-3 text-white">
              <div className="overflow-hidden">
                <div
                  ref={marqueeTrackRef}
                  className="animate-marquee items-center whitespace-nowrap font-mono text-xs font-bold uppercase tracking-[0.2em]"
                >
                  {[0, 1].map((dup) => (
                    <div key={dup} className="flex shrink-0 items-center">
                      {marqueeItems.map((item, idx) => (
                        <span
                          key={`${dup}-${item}-${idx}`}
                          className="inline-flex items-center gap-8 pr-8"
                        >
                          <span>{item}</span>
                          <span className="h-2 w-2 rounded-full bg-[#0D9488]" />
                        </span>
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ==================== 2. PINNED HORIZONTAL SHOWCASE (MOBILE, TABLET & DESKTOP) ==================== */}
        <section
          id="alur"
          ref={horizontalPinRef}
          className="relative flex min-h-[78svh] flex-col justify-center py-10 sm:py-14 lg:py-12"
        >
          {/* Header + Progress Bar */}
          <div className="mb-8 flex flex-col justify-between gap-5 md:flex-row md:items-end">
            <div>
              <h2 className="max-w-xl text-3xl font-bold tracking-tight text-stone-50 sm:text-4xl lg:text-[44px] lg:leading-[1.1]">
                Dari rekap kasir ke keputusan kas dalam detik
              </h2>
            </div>

            <div className="w-full max-w-xs space-y-2">
              <div className="flex items-center justify-between font-mono text-xs uppercase tracking-wider text-stone-400">
                <span>GESER / SCROLL HORIZONTAL</span>
                <span>01 → 05</span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
                <div
                  ref={horizontalProgressRef}
                  className="h-full w-full origin-left scale-x-[0.12] rounded-full bg-[#0D9488] will-change-transform"
                />
              </div>
            </div>
          </div>

          {/* Horizontal Track (GSAP Pinned Scrub di Mobile, Tablet & Desktop) */}
          <div className="overflow-hidden py-2">
            <div
              ref={horizontalTrackRef}
              className="flex w-max gap-4 pr-6 will-change-transform sm:gap-5 lg:gap-6 lg:pr-12"
            >
              {workflowCards.map((card) => (
                <article
                  key={card.step}
                  className="editorial-card group flex w-[84vw] shrink-0 snap-center flex-col justify-between overflow-hidden rounded-3xl p-6 sm:w-[420px] lg:w-[460px] lg:p-7"
                >
                  <div className="relative z-10">
                    <span className="font-mono text-4xl font-bold tracking-tighter text-slate-900/25 sm:text-5xl">
                      {card.step}
                    </span>

                    <h3 className="mt-5 text-xl font-bold leading-snug text-stone-50 sm:text-2xl">
                      {card.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-stone-300 sm:text-base">
                      {card.desc}
                    </p>
                  </div>

                  <div className="relative z-10 mt-8 flex items-center justify-end border-t border-white/10 pt-4">
                    <Link
                      href={card.href}
                      className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-xs font-bold text-stone-100 transition hover:bg-[#1E3A5F] hover:text-white"
                    >
                      <span>Buka</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ==================== 3. BENTO GRID 4 PILAR ("EKOSISTEM CERDAS") ==================== */}
        <section id="ekosistem" className="space-y-10 py-16 sm:py-24">
          <div className="reveal-heading mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight text-stone-50 sm:text-4xl lg:text-[44px]">
              Empat pilar anti-bocor margin
            </h2>
            <p className="mt-3 text-xs leading-relaxed text-stone-400 sm:text-sm">
              Dirancang khusus untuk ritme cepat warung, kedai kopi, dan katering—rapi,
              transparan, dan langsung memberi rekomendasi nyata.
            </p>
          </div>

          <div className="bento-grid grid grid-cols-1 gap-5 lg:grid-cols-12">
            {/* KARTU 1 (4 Kolom): Catat Cepat */}
            <div className="bento-card editorial-card flex min-h-[320px] flex-col justify-between rounded-3xl p-6 lg:col-span-4">
              <div className="relative space-y-2.5 overflow-hidden pb-4">
                {liveLogs.map((log, idx) => (
                  <div
                    key={log.title}
                    className={`rounded-xl border border-white/10 bg-black/35 px-3.5 py-2.5 ${
                      idx === 2 ? "opacity-50" : idx === 1 ? "opacity-80" : "opacity-100"
                    }`}
                  >
                    <p className="font-mono text-[11px] font-bold text-stone-100">
                      {log.title}
                    </p>
                    <p className="mt-0.5 text-[10px] leading-snug text-stone-400">
                      {log.desc}
                    </p>
                  </div>
                ))}
              </div>

              <div>
                <FileText className="h-6 w-6 text-blue-300" />
                <h3 className="mt-2.5 text-base font-bold text-stone-50">
                  Catat Cepat Harian
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-stone-400">
                  Tulis rekap bahasa sehari-hari, potongan komisi aplikasi dan sisa
                  DP otomatis terpilah rapi.
                </p>
              </div>
            </div>

            {/* KARTU 2 (8 Kolom): Persetujuan AI & Alert Feed */}
            <div className="bento-card editorial-card flex min-h-[320px] flex-col justify-between rounded-3xl p-6 lg:col-span-8">
              <div className="relative mx-auto w-full max-w-lg space-y-2.5 overflow-hidden pb-4">
                {hitlAlerts.map((al, idx) => {
                  const Icon = al.icon;
                  return (
                    <div
                      key={al.title}
                      className={`flex items-center gap-3 rounded-xl border border-white/10 bg-black/35 px-3.5 py-2.5 ${
                        idx === 2 ? "opacity-55" : idx === 1 ? "opacity-85" : "opacity-100"
                      }`}
                    >
                      <span
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${al.tone}`}
                      >
                        <Icon className="h-4 w-4" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <p className="truncate text-xs font-bold text-stone-100">
                            {al.title}
                          </p>
                          <span className="shrink-0 font-mono text-[10px] text-stone-400">
                            {al.time}
                          </span>
                        </div>
                        <p className="truncate text-[11px] text-stone-400">{al.desc}</p>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div>
                <Bell className="h-6 w-6 text-blue-300" />
                <h3 className="mt-2.5 text-base font-bold text-stone-50">
                  Persetujuan AI &amp; Deteksi Risiko
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-stone-400">
                  Peringatan kenaikan harga bahan baku, margin aplikasi tipis, dan
                  prediksi kas minus lengkap dengan tombol Setujui / Edit / Tolak.
                </p>
              </div>
            </div>

            {/* KARTU 3 (8 Kolom): Hub Multi-Kanal SVG Draw */}
            <div className="bento-card editorial-card flex min-h-[330px] flex-col justify-between rounded-3xl p-6 lg:col-span-8">
              <div className="relative flex flex-1 items-center justify-center py-3">
                <svg
                  viewBox="0 0 560 190"
                  fill="none"
                  className="kanal-svg h-44 w-full max-w-xl"
                  aria-hidden="true"
                >
                  <path
                    d="M92 95 H265"
                    stroke={isLight ? "rgba(37, 99, 235,0.22)" : "rgba(191,219,254,0.18)"}
                    strokeWidth="2"
                  />
                  <path
                    d="M265 95 C330 95, 365 28, 455 28"
                    stroke={isLight ? "rgba(37, 99, 235,0.18)" : "rgba(191,219,254,0.16)"}
                    strokeWidth="2"
                  />
                  <path
                    d="M265 95 C330 95, 365 72, 455 72"
                    stroke={isLight ? "rgba(37, 99, 235,0.18)" : "rgba(191,219,254,0.16)"}
                    strokeWidth="2"
                  />
                  <path
                    d="M265 95 C330 95, 365 118, 455 118"
                    stroke={isLight ? "rgba(37, 99, 235,0.18)" : "rgba(191,219,254,0.16)"}
                    strokeWidth="2"
                  />
                  <path
                    d="M265 95 C330 95, 365 162, 455 162"
                    stroke={isLight ? "rgba(37, 99, 235,0.18)" : "rgba(191,219,254,0.16)"}
                    strokeWidth="2"
                  />

                  {/* Animated GSAP Stroke Draw Paths */}
                  <path
                    className="kanal-path"
                    d="M92 95 H265"
                    stroke={isLight ? "#2563EB" : "#60A5FA"}
                    strokeWidth="2.6"
                  />
                  <path
                    className="kanal-path"
                    d="M265 95 C330 95, 365 28, 455 28"
                    stroke={isLight ? "#10B981" : "#34D399"}
                    strokeWidth="2.4"
                  />
                  <path
                    className="kanal-path"
                    d="M265 95 C330 95, 365 72, 455 72"
                    stroke={isLight ? "#2563EB" : "#60A5FA"}
                    strokeWidth="2.4"
                  />
                  <path
                    className="kanal-path"
                    d="M265 95 C330 95, 365 118, 455 118"
                    stroke={isLight ? "#D97706" : "#FBBF24"}
                    strokeWidth="2.4"
                  />
                  <path
                    className="kanal-path"
                    d="M265 95 C330 95, 365 162, 455 162"
                    stroke={isLight ? "#2563EB" : "#93C5FD"}
                    strokeWidth="2.4"
                  />

                  <circle
                    cx="78"
                    cy="95"
                    r="24"
                    fill="rgba(59, 130, 246,0.16)"
                    stroke={isLight ? "#2563EB" : "rgba(96, 165, 250,0.75)"}
                    strokeWidth="1.8"
                  />
                  <text
                    x="78"
                    y="99"
                    textAnchor="middle"
                    fill={isLight ? "#1E3A8A" : "#F8F7FC"}
                    fontSize="11"
                    fontWeight="700"
                  >
                    Kasir
                  </text>

                  <circle
                    cx="265"
                    cy="95"
                    r="30"
                    fill={isLight ? "#2563EB" : "rgba(59, 130, 246,0.32)"}
                    stroke={isLight ? "#1D4ED8" : "#60A5FA"}
                    strokeWidth="2"
                  />
                  <text
                    x="265"
                    y="99"
                    textAnchor="middle"
                    fill="#FFFFFF"
                    fontSize="10"
                    fontWeight="700"
                  >
                    LabaUMKM
                  </text>

                  {[
                    { y: 28, label: "GoFood", stroke: "#10B981" },
                    { y: 72, label: "GrabFood", stroke: "#3B82F6" },
                    { y: 118, label: "Shopee", stroke: "#F59E0B" },
                    { y: 162, label: "WA DP", stroke: "#60A5FA" },
                  ].map((node) => (
                    <g key={node.label}>
                      <rect
                        x="452"
                        y={node.y - 16}
                        width="88"
                        height="32"
                        rx="16"
                        fill={isLight ? "rgba(255,255,255,0.9)" : "rgba(18,18,24,0.85)"}
                        stroke={node.stroke}
                        strokeOpacity="0.8"
                        strokeWidth="1.5"
                      />
                      <text
                        x="496"
                        y={node.y + 4}
                        textAnchor="middle"
                        fill={isLight ? "#0F172A" : "#F8F7FC"}
                        fontSize="11"
                        fontWeight="600"
                      >
                        {node.label}
                      </text>
                    </g>
                  ))}
                </svg>
              </div>

              <div>
                <Share2 className="h-6 w-6 text-blue-300" />
                <h3 className="mt-2.5 text-base font-bold text-stone-50">
                  Integrasi Multi-Kanal Pesan-Antar
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-stone-400">
                  Bandingkan untung bersih per porsi di makan langsung, GoFood,
                  GrabFood, dan ShopeeFood dengan saran harga khusus aplikasi.
                </p>
              </div>
            </div>

            {/* KARTU 4 (4 Kolom): Kesehatan Warung + Progress Fill */}
            <div className="bento-card editorial-card flex min-h-[330px] flex-col justify-between rounded-3xl p-6 lg:col-span-4">
              <div className="rounded-2xl border border-white/10 bg-black/35 p-4 tabular-nums">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-stone-100">
                    Kesehatan Warung
                  </span>
                  <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
                    +46,7% Margin
                  </span>
                </div>

                <div className="mt-4 space-y-3.5">
                  <div>
                    <div className="flex justify-between text-[11px] text-stone-300">
                      <span>Margin Untung Bersih</span>
                      <span className="font-bold text-stone-50">88%</span>
                    </div>
                    <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                      <div className="bento-progress-fill h-full w-[88%] rounded-full bg-blue-500" />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-[11px] text-stone-300">
                      <span>Kesiapan Kas 30 Hari</span>
                      <span className="font-bold text-stone-50">76%</span>
                    </div>
                    <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                      <div className="bento-progress-fill h-full w-[76%] rounded-full bg-emerald-400" />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-[11px] text-stone-400">
                      <span>Rekap Siap Cetak PDF</span>
                      <span>100%</span>
                    </div>
                    <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                      <div className="bento-progress-fill h-full w-full rounded-full bg-sky-300" />
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-4">
                <BarChart3 className="h-6 w-6 text-blue-300" />
                <h3 className="mt-2.5 text-base font-bold text-stone-50">
                  Rekap 3 Bulan &amp; PDF
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-stone-400">
                  Laporan Laba Rugi rapi lengkap dengan estimasi cicilan aman 30%
                  siap cetak untuk pengajuan modal usaha.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ==================== 4. CINEMATIC COMMAND CENTER SHOWCASE ==================== */}
        <section
          id="kendali"
          ref={commandPinRef}
          className="relative py-16 sm:py-24"
        >
          <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <h2 className="text-3xl font-bold tracking-tight text-stone-50 sm:text-4xl lg:text-[44px]">
                Cegah kas bocor dalam satu layar
              </h2>
            </div>
            <p className="max-w-md text-xs leading-relaxed text-stone-400 sm:text-sm">
              Scroll untuk melihat bagaimana data kas, kurva laba bersih, dan usulan AI
              menyatu dalam pusat kendali real-time Warung Nusantara Berkah.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
            {/* Panel Kiri Editorial */}
            <div className="space-y-5 lg:col-span-5">
              <div className="flex items-center gap-1.5" aria-hidden="true">
                {Array.from({ length: 7 }).map((_, i) => (
                  <span
                    key={i}
                    className={`h-1.5 w-1.5 rounded-full ${
                      i < 4 ? "bg-blue-500" : "bg-blue-500/35"
                    }`}
                  />
                ))}
              </div>

              <h3 className="text-2xl font-bold leading-tight text-stone-50 sm:text-3xl">
                Pantau seluruh siklus kas warung tanpa istilah rumit
              </h3>

              <p className="text-xs leading-relaxed text-stone-300 sm:text-sm">
                Bangun kebiasaan pencatatan yang ringan setiap tutup warung. LabaUMKM
                merangkum riwayat transaksi, menandai bahan yang naik harga, dan
                mengingatkan tagihan pelanggan sebelum sewa jatuh tempo.
              </p>

              <div className="grid grid-cols-2 gap-4 pt-1">
                <div className="editorial-card rounded-2xl p-3.5">
                  <span className="flex h-8 w-8 items-center justify-center rounded-xl border border-blue-400/30 bg-blue-500/20 text-blue-300">
                    <Clock className="h-4 w-4" />
                  </span>
                  <h4 className="mt-2.5 text-xs font-bold text-stone-100">
                    Riwayat 3 Bulan
                  </h4>
                  <p className="mt-1 text-[11px] leading-relaxed text-stone-400">
                    Laba rugi terpisah antara omzet kotor, komisi, dan belanja.
                  </p>
                </div>

                <div className="editorial-card rounded-2xl p-3.5">
                  <span className="flex h-8 w-8 items-center justify-center rounded-xl border border-emerald-400/30 bg-emerald-500/15 text-emerald-300">
                    <TrendingUp className="h-4 w-4" />
                  </span>
                  <h4 className="mt-2.5 text-xs font-bold text-stone-100">
                    Prediksi 30 Hari
                  </h4>
                  <p className="mt-1 text-[11px] leading-relaxed text-stone-400">
                    Saran tagihan DP otomatis sebelum tanggal sewa tiba.
                  </p>
                </div>
              </div>

              <div className="pt-2">
                <Link
                  href="/dashboard"
                  className="clay-button-secondary inline-flex items-center gap-3 rounded-full py-2 pl-2 pr-5 text-xs font-bold text-stone-100"
                >
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-500 text-white">
                    <Sparkles className="h-4 w-4" />
                  </span>
                  <span>Buka Dasbor Warung</span>
                </Link>
              </div>
            </div>

            {/* Panel Kanan: Pratinjau Live Command Center */}
            <div className="lg:col-span-7">
              <div className="cmd-panel-frame editorial-card rounded-3xl p-4 sm:p-6">
                {/* Header Mini Dashboard */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-4">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-500/20 text-blue-300">
                      <Store className="h-4 w-4" />
                    </span>
                    <div>
                      <p className="text-xs font-bold text-stone-100">
                        Pusat Kendali LabaUMKM
                      </p>
                      <p className="flex items-center gap-1.5 text-[11px] text-emerald-300">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                        Pemantauan Langsung Warung Nusantara Berkah
                      </p>
                    </div>
                  </div>
                  <span className="rounded-full border border-emerald-400/30 bg-emerald-500/15 px-2.5 py-1 font-mono text-[10px] font-bold uppercase text-emerald-300">
                    SISTEM AKTIF
                  </span>
                </div>

                {/* 2 Kartu Metrik Mini (SRS 5.1: 24-28px bold tabular-nums + ikon & teks status semantik) */}
                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 tabular-nums">
                  <div className="cmd-kpi-card rounded-2xl border border-white/10 bg-white/[0.04] p-4">
                    <span className="font-mono text-xs font-semibold uppercase tracking-wider text-stone-400">
                      MENUNGGU PERSETUJUAN
                    </span>
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <span className="text-2xl font-bold text-stone-50 sm:text-[26px]">
                        {displayPendingCount} Usulan
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/20 px-2.5 py-0.5 text-xs font-semibold text-amber-400">
                        <AlertTriangle className="h-3.5 w-3.5" />
                        <span>Perlu Dicek</span>
                      </span>
                    </div>
                  </div>

                  <div className="cmd-kpi-card rounded-2xl border border-white/10 bg-white/[0.04] p-4">
                    <span className="font-mono text-xs font-semibold uppercase tracking-wider text-stone-400">
                      TAGIHAN BELUM LUNAS
                    </span>
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <span className="text-2xl font-bold text-stone-50 sm:text-[26px]">
                        {formatRupiah(displayUnpaidTotal)}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-xs font-semibold text-emerald-400">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span>Siap Ditagih</span>
                      </span>
                    </div>
                  </div>
                </div>

                {/* Kurva Performa Halus (GSAP Self-Drawing) */}
                <div className="mt-5 tabular-nums">
                  <span className="font-mono text-xs uppercase tracking-wider text-stone-400">
                    Untung Bersih Bulan Berjalan
                  </span>
                  <div className="mt-1 flex flex-wrap items-center gap-2.5">
                    <span className="text-2xl font-bold text-stone-50 sm:text-[28px]">
                      {formatRupiah(displayNetProfit)}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-2.5 py-1 text-xs font-bold text-emerald-400">
                      <TrendingUp className="h-3.5 w-3.5" />
                      <span>+46,7% Untung Aman</span>
                    </span>
                  </div>

                  <svg
                    viewBox="0 0 420 74"
                    fill="none"
                    className="mt-3 h-20 w-full"
                    aria-hidden="true"
                  >
                    <defs>
                      <linearGradient id="cmdCurveGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#0D9488" stopOpacity="0.34" />
                        <stop offset="100%" stopColor="#0D9488" stopOpacity="0.01" />
                      </linearGradient>
                    </defs>
                    <path
                      d="M0 54 C55 58, 95 26, 155 34 C215 42, 245 58, 295 36 C345 14, 380 12, 420 26 L420 74 L0 74 Z"
                      fill="url(#cmdCurveGrad)"
                    />
                    <path
                      className="cmd-profit-curve"
                      d="M0 54 C55 58, 95 26, 155 34 C215 42, 245 58, 295 36 C345 14, 380 12, 420 26"
                      stroke="#0D9488"
                      strokeWidth="2.8"
                      strokeLinecap="round"
                    />
                  </svg>
                  <p className="font-mono text-xs text-stone-500">DESEMBER 2026</p>
                </div>

                {/* Baris Aksi Cepat */}
                <div className="mt-4 space-y-2 border-t border-white/10 pt-3.5 text-sm">
                  <div className="cmd-action-row flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-stone-200">
                        Usulan Modal Bahan (Telur Naik +21,4%)
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-md bg-amber-500/20 px-2 py-0.5 text-xs font-semibold text-amber-400">
                        <AlertTriangle className="h-3 w-3" />
                        <span>3 Opsi Solusi</span>
                      </span>
                    </div>
                    <Link
                      href="/persetujuan"
                      className="text-xs font-semibold text-[#0D9488] hover:underline"
                    >
                      Tinjau →
                    </Link>
                  </div>

                  <div className="cmd-action-row flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-white/[0.02] px-3.5 py-2.5 text-stone-300">
                    <span>
                      Tagihan Belum Lunas (Nasi Kotak Bu Sari • Sisa Rp500.000)
                    </span>
                    <Link
                      href="/tagihan"
                      className="text-xs font-semibold text-emerald-400 hover:underline"
                    >
                      Pengingat WA →
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ==================== 5. FOOTER EDITORIAL + GIANT RISING WORDMARK ==================== */}
        <footer className="border-t border-white/10 pt-14 sm:pt-16">
          <div className="grid grid-cols-1 gap-10 md:grid-cols-12 md:gap-8">
            <div className="flex items-start gap-3.5 md:col-span-5">
              <div className="flex flex-col items-center pt-0.5">
                <span className="flex h-6 w-6 items-center justify-center rounded-md bg-blue-500 text-white shadow-sm">
                  <Sparkles className="h-3.5 w-3.5" />
                </span>
                <span
                  aria-hidden="true"
                  className="mt-2 h-16 w-px bg-gradient-to-b from-blue-400/80 to-transparent"
                />
              </div>

              <div className="max-w-xs space-y-2">
                <p className="text-base font-bold tracking-tight text-stone-50">
                  LabaUMKM
                </p>
                <p className="text-xs leading-relaxed text-stone-400">
                  Asisten keuangan harian untuk UMKM kuliner. Pantau omzet,
                  potongan aplikasi pesan-antar, dan arus kas 30 hari dengan lebih tenang.
                </p>
              </div>
            </div>

            <div className="space-y-3 md:col-span-2">
              <h3 className="font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-stone-100">
                Jelajahi
              </h3>
              <ul className="space-y-2 text-xs text-stone-400">
                <li>
                  <a href="#beranda" className="transition hover:text-blue-300">
                    Beranda
                  </a>
                </li>
                <li>
                  <a href="#alur" className="transition hover:text-blue-300">
                    Alur Kerja
                  </a>
                </li>
                <li>
                  <a href="#ekosistem" className="transition hover:text-blue-300">
                    Fitur
                  </a>
                </li>
                <li>
                  <Link href="/dashboard" className="transition hover:text-blue-300">
                    Dasbor
                  </Link>
                </li>
              </ul>
            </div>

            <div className="space-y-3 md:col-span-2">
              <h3 className="font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-stone-100">
                Layanan
              </h3>
              <ul className="space-y-2 text-xs text-stone-400">
                <li>
                  <Link href="/catat" className="transition hover:text-blue-300">
                    Catat Cepat
                  </Link>
                </li>
                <li>
                  <Link href="/persetujuan" className="transition hover:text-blue-300">
                    Persetujuan AI
                  </Link>
                </li>
                <li>
                  <Link href="/prediksi" className="transition hover:text-blue-300">
                    Prediksi Kas
                  </Link>
                </li>
              </ul>
            </div>

            <div className="space-y-3 md:col-span-3">
              <h3 className="font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-stone-100">
                Hubungi Kami
              </h3>
              <ul className="space-y-2 text-xs text-stone-400">
                <li>
                  <a
                    href="mailto:halo@labaumkm.id"
                    className="transition hover:text-blue-300"
                  >
                    Email
                  </a>
                </li>
                <li>
                  <Link href="/tagihan" className="transition hover:text-blue-300">
                    WhatsApp
                  </Link>
                </li>
                <li className="font-mono text-[11px] text-stone-400">
                  Indonesia • Tech League 2026
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-12 flex flex-wrap items-center gap-4">
            <p className="shrink-0 font-mono text-xs text-stone-400">© 2026 LabaUMKM</p>

            <div
              aria-hidden="true"
              className={`h-px flex-1 ${isLight ? "bg-blue-950/15" : "bg-white/15"}`}
            />

            <div className="flex items-center gap-3 text-stone-300">
              <a
                href="#beranda"
                aria-label="Website LabaUMKM"
                className="transition hover:text-blue-300"
              >
                <Globe className="h-4 w-4" />
              </a>
              <a
                href="mailto:halo@labaumkm.id"
                aria-label="Email LabaUMKM"
                className="transition hover:text-blue-300"
              >
                <Mail className="h-4 w-4" />
              </a>
              <Link
                href="/tagihan"
                aria-label="WhatsApp LabaUMKM"
                className="transition hover:text-blue-300"
              >
                <MessageCircle className="h-4 w-4" />
              </Link>
              <a
                href="#ekosistem"
                aria-label="LinkedIn LabaUMKM"
                className="transition hover:text-blue-300"
              >
                <Linkedin className="h-4 w-4" />
              </a>
              <a
                href="#kendali"
                aria-label="Instagram LabaUMKM"
                className="transition hover:text-blue-300"
              >
                <Instagram className="h-4 w-4" />
              </a>
            </div>
          </div>

          {/* Giant Wordmark Rising on Scroll */}
          <div className="footer-wordmark-wrap mt-10 overflow-hidden select-none">
            <p
              aria-hidden="true"
              className={`footer-wordmark -mb-[0.14em] text-center text-[15vw] font-extrabold leading-[0.82] tracking-[-0.04em] lg:text-[160px] ${
                isLight ? "text-slate-950" : "text-white"
              }`}
            >
              LabaUMKM
            </p>
          </div>
        </footer>
      </div>
    </div>
  );
});

export default function LandingPage() {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const { isLight } = useTheme();
  const { kpis, pendingApprovalsCount, receivables } = useFinance();

  const unpaidTotalRaw = receivables
    .filter((r) => r.status !== "LUNAS")
    .reduce((sum, r) => sum + r.remainingAmount, 0);

  const displayNetProfit = kpis.netProfit > 0 ? kpis.netProfit : 14850000;
  const displayPendingCount = pendingApprovalsCount > 0 ? pendingApprovalsCount : 3;
  const displayUnpaidTotal = unpaidTotalRaw > 0 ? unpaidTotalRaw : 1250000;

  return (
    <LandingPageContent
      isLight={isLight}
      prefersReducedMotion={prefersReducedMotion}
      displayNetProfit={displayNetProfit}
      displayPendingCount={displayPendingCount}
      displayUnpaidTotal={displayUnpaidTotal}
    />
  );
}
