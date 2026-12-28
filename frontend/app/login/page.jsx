"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  Mail,
  Store,
  User,
} from "lucide-react";
import { useFinance } from "@/context/FinanceContext";
import InteractiveClayRobot from "@/components/InteractiveClayRobot";
import Magnet from "@/components/reactbits/Magnet";
import ClickSpark from "@/components/reactbits/ClickSpark";

const MARQUEE_ITEMS = [
  "REKAP UNTUNG RUGI PDF",
  "ASISTEN KEUANGAN UMKM KULINER",
  "CATAT CEPAT HARIAN",
  "KOMISI APLIKASI GOFOOD • GRABFOOD • SHOPEEFOOD",
  "PERSETUJUAN OTOMATIS",
  "RADAR KAS 30 HARI",
];

const LEFT_LETTERS = [
  { char: "f", shift: "-translate-y-1" },
  { char: "i", shift: "translate-y-2 scale-90" },
  { char: "n", shift: "-translate-y-0.5" },
];

const RIGHT_LETTERS = [
  { char: "M", shift: "translate-y-1.5 scale-95" },
  { char: "K", shift: "-translate-y-1" },
  { char: "M", shift: "translate-y-0.5" },
];

export default function LoginPage() {
  const router = useRouter();
  const { authStatus, authError, login } = useFinance();

  const [mode, setMode] = useState("MASUK");
  const [email, setEmail] = useState("demo@finumkm.local");
  const [password, setPassword] = useState("FinUMKM-demo-2026");
  const [ownerName, setOwnerName] = useState("");
  const [newWarungName, setNewWarungName] = useState("");
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (authStatus === "authenticated") router.replace("/dashboard");
  }, [authStatus, router]);

  const handleEnterApp = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const authenticated = await login(
        mode === "DAFTAR"
          ? {
              email,
              password,
              ownerName,
              businessName: newWarungName,
            }
          : { email, password },
        mode === "DAFTAR"
      );
      if (authenticated) router.replace("/dashboard");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="editorial-grid-bg relative flex min-h-screen flex-col justify-between overflow-x-clip text-[#0F172A]">
      {/* Ambient Editorial Glow Orbs (sama dengan Landing Page) */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
      >
        <div className="absolute -top-40 left-1/4 h-[520px] w-[520px] rounded-full bg-blue-400/15 blur-[130px]" />
        <div className="absolute top-1/2 -right-32 h-[440px] w-[440px] rounded-full bg-emerald-400/10 blur-[130px]" />
      </div>

      {/* Top Navigation */}
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 pt-5 sm:px-8 sm:pt-7">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-sm font-semibold text-[#1E3A5F] transition hover:bg-[#1E3A5F]/5"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Kembali ke Beranda</span>
        </Link>
      </header>

      {/* Main 2-Column Content */}
      <main className="mx-auto grid w-full max-w-6xl flex-1 grid-cols-1 items-center gap-5 px-4 py-6 sm:px-8 lg:grid-cols-12 lg:gap-12 lg:py-10">
        {/* Kiri: Brand Poster finUMKM + 3D Rooster + Feature Pills */}
        <div className="flex flex-col items-center lg:col-span-7 lg:items-start">
          {/* Giant finUMKM Wordmark + 3D Rooster Peeking Left of U */}
          <div className="relative pt-8 pb-2 sm:pt-10 lg:pt-12 lg:pb-4">
            <h1
              aria-label="finUMKM"
              className="relative z-10 flex select-none items-baseline leading-[0.82]"
            >
              {/* f i n */}
              <span className="pointer-events-none flex shrink-0 items-baseline overflow-visible">
                {LEFT_LETTERS.map((item, idx) => (
                  <span
                    key={`login-l-${item.char}-${idx}`}
                    className={`inline-block origin-center scale-y-[1.18] text-[15.5vw] font-black tracking-[-0.055em] text-[#1E3A5F] sm:text-[11vw] lg:text-[96px] xl:text-[114px] ${item.shift}`}
                    style={{
                      textShadow: "3px 5px 0px rgba(13, 148, 136, 0.9)",
                    }}
                  >
                    {item.char}
                  </span>
                ))}
              </span>

              {/* U + 3D Rooster Peeking Left */}
              <span className="relative mx-[0.4vw] inline-flex shrink-0 items-end justify-center overflow-visible">
                <div
                  title="Klik maskot 3D untuk melambai!"
                  className="pointer-events-auto absolute bottom-[6%] -left-[4%] z-10 -translate-x-1/2 -rotate-[6deg]"
                >
                  <InteractiveClayRobot
                    size="xl"
                    peekPose
                    interactivePoke
                    className="!h-[18vw] !w-[18vw] max-h-[185px] max-w-[185px] min-h-[96px] min-w-[96px] sm:!h-[13.5vw] sm:!w-[13.5vw] lg:!h-[150px] lg:!w-[150px] xl:!h-[175px] xl:!w-[175px]"
                  />
                </div>
                <span
                  className="pointer-events-none relative z-20 inline-block origin-center scale-y-[1.18] text-[17vw] font-black tracking-[-0.05em] text-[#1E3A5F] sm:text-[12vw] lg:text-[106px] xl:text-[126px]"
                  style={{
                    textShadow: "3px 5px 0px rgba(13, 148, 136, 0.9)",
                  }}
                >
                  U
                </span>
              </span>

              {/* M K M + Starburst */}
              <span className="pointer-events-none relative flex shrink-0 items-baseline overflow-visible">
                {RIGHT_LETTERS.map((item, idx) => (
                  <span
                    key={`login-r-${item.char}-${idx}`}
                    className={`inline-block origin-center scale-y-[1.18] text-[15vw] font-black tracking-[-0.055em] text-[#1E3A5F] sm:text-[10.8vw] lg:text-[94px] xl:text-[112px] ${item.shift}`}
                    style={{
                      textShadow: "3px 5px 0px rgba(13, 148, 136, 0.9)",
                    }}
                  >
                    {item.char}
                  </span>
                ))}

                <svg
                  viewBox="0 0 80 80"
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-2 -right-2 z-30 h-9 w-9 sm:h-11 sm:w-11 lg:h-12 lg:w-12"
                >
                  <polygon
                    points="40,4 48,24 68,14 58,34 78,40 58,46 68,66 48,56 40,76 32,56 12,66 22,46 2,40 22,34 12,14 32,24"
                    fill="#FFFFFF"
                    stroke="#0F172A"
                    strokeWidth="3.5"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
            </h1>
          </div>

          {/* Subtitle & Value Prop (hanya tampil di desktop agar mobile tetap ringkas) */}
          <div className="hidden lg:block">
            <p className="mt-4 font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[#0D9488]">
              ASISTEN KEUANGAN HARIAN UNTUK
            </p>
            <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-[#1E3A5F] sm:text-3xl">
              Warung, Kedai &amp; Katering UMKM
            </h2>
            <p className="mt-2.5 max-w-lg text-base leading-relaxed text-slate-600">
              Catat penjualan pakai bahasa sehari-hari, pantau komisi aplikasi GoFood,
              GrabFood &amp; ShopeeFood, serta jaga saldo kas tetap aman.
            </p>
          </div>
        </div>

        {/* Kanan: Kartu Form Masuk / Daftar */}
        <div className="w-full lg:col-span-5">
          <div className="mx-auto w-full max-w-md rounded-3xl border border-slate-200/90 bg-white p-6 shadow-[0_24px_60px_-20px_rgba(30,58,95,0.16)] sm:p-8">
            <div className="text-center">
              <h2 className="text-2xl font-bold tracking-tight text-[#1E3A5F]">
                {mode === "DAFTAR" ? "Buat Akun Usaha" : "Selamat Datang Kembali"}
              </h2>
              <p className="mt-1.5 text-sm text-slate-500">
                {mode === "DAFTAR"
                  ? "Daftar untuk mulai mengelola keuangan usahamu"
                  : "Masuk untuk mengelola keuangan usahamu"}
              </p>
            </div>

            <form onSubmit={handleEnterApp} className="mt-6 space-y-4">
              {mode === "DAFTAR" && (
                <>
                  <div>
                    <label
                      htmlFor="login-owner"
                      className="mb-1.5 block text-xs font-semibold text-slate-700"
                    >
                      Nama Pemilik Usaha
                    </label>
                    <div className="relative">
                      <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input
                        id="login-owner"
                        type="text"
                        required
                        placeholder="Contoh: Ibu Sari"
                        value={ownerName}
                        onChange={(e) => setOwnerName(e.target.value)}
                        className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-4 text-base text-slate-900 placeholder:text-slate-400 transition focus:border-[#0D9488] focus:outline-none focus:ring-2 focus:ring-[#0D9488]/20"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="login-business"
                      className="mb-1.5 block text-xs font-semibold text-slate-700"
                    >
                      Nama Warung / Usaha
                    </label>
                    <div className="relative">
                      <Store className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input
                        id="login-business"
                        type="text"
                        required
                        placeholder="Contoh: Warung Nusantara Berkah"
                        value={newWarungName}
                        onChange={(e) => setNewWarungName(e.target.value)}
                        className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-4 text-base text-slate-900 placeholder:text-slate-400 transition focus:border-[#0D9488] focus:outline-none focus:ring-2 focus:ring-[#0D9488]/20"
                      />
                    </div>
                  </div>
                </>
              )}

              <div>
                <label
                  htmlFor="login-email"
                  className="mb-1.5 block text-xs font-semibold text-slate-700"
                >
                  Email
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="login-email"
                    type="email"
                    required
                    autoComplete="email"
                    placeholder="contoh@email.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-4 text-base text-slate-900 placeholder:text-slate-400 transition focus:border-[#0D9488] focus:outline-none focus:ring-2 focus:ring-[#0D9488]/20"
                  />
                </div>
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between gap-2">
                  <label
                    htmlFor="login-password"
                    className="text-xs font-semibold text-slate-700"
                  >
                    Kata Sandi
                  </label>
                  {mode === "MASUK" && (
                    <span className="text-xs font-semibold text-[#0D9488]">
                      Min. 8 karakter saat daftar
                    </span>
                  )}
                </div>
                <div className="relative">
                  <input
                    id="login-password"
                    type={showPassword ? "text" : "password"}
                    required
                    minLength={mode === "DAFTAR" ? 8 : 1}
                    autoComplete={
                      mode === "DAFTAR" ? "new-password" : "current-password"
                    }
                    placeholder="Masukkan kata sandi"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-4 pr-11 text-base text-slate-900 placeholder:text-slate-400 transition focus:border-[#0D9488] focus:outline-none focus:ring-2 focus:ring-[#0D9488]/20"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={
                      showPassword ? "Sembunyikan kata sandi" : "Lihat kata sandi"
                    }
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-400 transition hover:text-[#1E3A5F]"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              {mode === "MASUK" && (
                <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-600 select-none">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 accent-[#1E3A5F]"
                  />
                  <span>Ingat saya</span>
                </label>
              )}

              {authError && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-700"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                  <span>{authError}</span>
                </div>
              )}

              <div className="pt-1">
                <ClickSpark sparkColor="#FFFFFF">
                  <Magnet padding={20} magnetStrength={4} className="w-full">
                    <button
                      type="submit"
                      disabled={isSubmitting || authStatus === "loading"}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#1E3A5F] px-6 py-3.5 text-sm font-bold uppercase tracking-wider text-white shadow-[0_10px_24px_-10px_rgba(30,58,95,0.55)] transition hover:bg-[#152B47] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <span>
                        {isSubmitting
                          ? "Menghubungkan..."
                          : mode === "DAFTAR"
                          ? "Daftar Sekarang"
                          : "Masuk Sekarang"}
                      </span>
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </Magnet>
                </ClickSpark>
              </div>
            </form>

            {/* Switch Login <-> Register */}
            <p className="mt-6 text-center text-sm text-slate-600">
              {mode === "MASUK" ? (
                <>
                  Belum punya akun?{" "}
                  <button
                    type="button"
                    onClick={() => setMode("DAFTAR")}
                    className="font-bold text-[#0D9488] hover:underline"
                  >
                    Daftar di sini
                  </button>
                </>
              ) : (
                <>
                  Sudah punya akun?{" "}
                  <button
                    type="button"
                    onClick={() => setMode("MASUK")}
                    className="font-bold text-[#0D9488] hover:underline"
                  >
                    Masuk di sini
                  </button>
                </>
              )}
            </p>

            {/* Demo Account Info */}
            <div className="mt-5 rounded-xl border border-slate-200/80 bg-[#F8FAFC] px-3.5 py-2.5 text-center text-xs text-slate-600">
              <p>
                Akun demo:{" "}
                <strong className="text-[#1E3A5F]">demo@finumkm.local</strong>
              </p>
              <p className="mt-0.5 text-slate-500">
                Kata sandi: <span className="font-mono">FinUMKM-demo-2026</span>
              </p>
            </div>
          </div>
        </div>
      </main>

      {/* Bottom Full-Bleed Kinetic Marquee Ribbon */}
      <div className="w-screen overflow-hidden border-t border-[#1E3A5F] bg-[#1E3A5F] py-3.5 text-white">
        <div className="animate-marquee items-center whitespace-nowrap font-mono text-xs font-bold uppercase tracking-[0.2em]">
          {[0, 1].map((dup) => (
            <div key={dup} className="flex shrink-0 items-center">
              {MARQUEE_ITEMS.map((item, idx) => (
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
  );
}
