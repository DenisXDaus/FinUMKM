"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { useFinance } from "@/context/FinanceContext";
import Magnet from "@/components/reactbits/Magnet";
import ClickSpark from "@/components/reactbits/ClickSpark";
import ThemeToggle from "@/components/ThemeToggle";
import MagicBentoEffects from "@/components/MagicBentoEffects";
import { ClayBowlLogo } from "@/components/ClayIllustrations";

export default function LoginPage() {
  const router = useRouter();
  const { authStatus, authError, login } = useFinance();

  const [mode, setMode] = useState("MASUK");
  const [email, setEmail] = useState("demo@finumkm.local");
  const [password, setPassword] = useState("FinUMKM-demo-2026");
  const [ownerName, setOwnerName] = useState("");
  const [newWarungName, setNewWarungName] = useState("");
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
        mode === "DAFTAR",
      );
      if (authenticated) router.replace("/dashboard");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="relative flex min-h-screen flex-col items-center justify-center px-4 py-8"
      data-magic-bento-scope
    >
      <MagicBentoEffects />
      <div className="fixed right-4 top-4 z-20">
        <ThemeToggle />
      </div>
      <div className="w-full max-w-[400px]">
        <div className="mb-6 flex flex-col items-center text-center">
          <ClayBowlLogo className="mb-3 h-16 w-16 drop-shadow-md" />
          <h1 className="text-2xl font-bold tracking-tight text-[#1E2438]">
            FinUMKM
          </h1>
          <p className="mt-1 text-xs font-medium text-[#6E7791]">
            Pengelola keuangan harian UMKM kuliner • Tech League 2026
          </p>
        </div>

        <div className="clay-card p-6">
          <div className="grid grid-cols-2 gap-1.5 rounded-2xl border border-white/10 bg-black/40 p-1">
            <button
              type="button"
              onClick={() => setMode("MASUK")}
              className={`rounded-xl py-2 text-xs font-semibold transition ${
                mode === "MASUK"
                  ? "bg-blue-500/25 text-white ring-1 ring-blue-400/45"
                  : "text-stone-400 hover:text-stone-200"
              }`}
            >
              Masuk
            </button>
            <button
              type="button"
              onClick={() => setMode("DAFTAR")}
              className={`rounded-xl py-2 text-xs font-semibold transition ${
                mode === "DAFTAR"
                  ? "bg-blue-500/25 text-white ring-1 ring-blue-400/45"
                  : "text-stone-400 hover:text-stone-200"
              }`}
            >
              Daftar Usaha
            </button>
          </div>

          <form onSubmit={handleEnterApp} className="mt-5 space-y-3.5">
            {mode === "DAFTAR" && (
              <>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#3A4258]">
                    Nama Pemilik Usaha
                  </label>
                  <input
                    type="text"
                    required
                    value={ownerName}
                    onChange={(e) => setOwnerName(e.target.value)}
                    className="clay-inset w-full px-3.5 py-2.5 text-xs font-semibold text-[#1E2438] sm:text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#3A4258]">
                    Nama Warung / Usaha
                  </label>
                  <input
                    type="text"
                    required
                    value={newWarungName}
                    onChange={(e) => setNewWarungName(e.target.value)}
                    className="clay-inset w-full px-3.5 py-2.5 text-xs font-semibold text-[#1E2438] sm:text-sm"
                  />
                </div>
              </>
            )}

            <div>
              <label className="mb-1 block text-xs font-semibold text-[#3A4258]">
                Email
              </label>
              <input
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="clay-inset w-full px-3.5 py-2.5 text-xs font-semibold text-[#1E2438] sm:text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-[#3A4258]">
                Kata Sandi
              </label>
              <input
                type="password"
                required
                minLength={mode === "DAFTAR" ? 8 : 1}
                autoComplete={mode === "DAFTAR" ? "new-password" : "current-password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="clay-inset w-full px-3.5 py-2.5 text-xs font-semibold tracking-widest text-[#1E2438] sm:text-sm"
              />
            </div>

            <div className="pt-1">
              <ClickSpark sparkColor="#FFFFFF">
                <Magnet padding={20} magnetStrength={4} className="w-full">
                  <button
                    type="submit"
                    disabled={isSubmitting || authStatus === "loading"}
                    className="clay-button-primary w-full py-3 text-sm"
                  >
                    <span>
                      {isSubmitting
                        ? "Menghubungkan..."
                        : mode === "DAFTAR"
                          ? "Daftar Usaha"
                          : "Masuk ke Aplikasi"}
                    </span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </Magnet>
              </ClickSpark>
            </div>
          </form>

          {authError && (
            <p role="alert" className="mt-3 text-xs font-semibold text-rose-300">
              {authError}
            </p>
          )}

          <div className="mt-4 flex items-center justify-between text-[11px] font-medium text-stone-400">
            <span>
              Demo: <strong className="text-stone-200">demo@finumkm.local</strong>
            </span>
            <a href="/" className="font-semibold text-blue-300 hover:underline">
              ← Landing Page
            </a>
          </div>
          <p className="mt-2 text-center text-[10px] font-medium text-stone-400">
            Kata sandi demo: FinUMKM-demo-2026
          </p>
        </div>
      </div>
    </div>
  );
}
