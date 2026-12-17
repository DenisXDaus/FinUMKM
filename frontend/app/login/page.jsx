"use client";

import { useState } from "react";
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
  const { profile, updateProfile, showToast } = useFinance();

  const [mode, setMode] = useState("MASUK");
  const [phone, setPhone] = useState("0812-9988-2026");
  const [pin, setPin] = useState("123456");
  const [newWarungName, setNewWarungName] = useState(profile.businessName);

  const handleEnterApp = (e) => {
    e.preventDefault();
    if (mode === "DAFTAR" && newWarungName.trim()) {
      updateProfile({ businessName: newWarungName.trim() });
    } else {
      showToast(`Selamat datang, ${profile.ownerName}!`);
    }
    router.push("/dashboard");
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
            )}

            <div>
              <label className="mb-1 block text-xs font-semibold text-[#3A4258]">
                Nomor WhatsApp
              </label>
              <input
                type="text"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="clay-inset w-full px-3.5 py-2.5 text-xs font-semibold tabular-nums text-[#1E2438] sm:text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-[#3A4258]">
                PIN 6 Angka
              </label>
              <input
                type="password"
                required
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                className="clay-inset w-full px-3.5 py-2.5 text-xs font-semibold tracking-widest text-[#1E2438] sm:text-sm"
              />
            </div>

            <div className="pt-1">
              <ClickSpark sparkColor="#FFFFFF">
                <Magnet padding={20} magnetStrength={4} className="w-full">
                  <button
                    type="submit"
                    className="clay-button-primary w-full py-3 text-sm"
                  >
                    <span>Masuk ke Aplikasi</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </Magnet>
              </ClickSpark>
            </div>
          </form>

          <div className="mt-4 flex items-center justify-between text-[11px] font-medium text-stone-400">
            <span>
              Simulasi: <strong className="text-stone-200">{profile.businessName}</strong>
            </span>
            <a href="/" className="font-semibold text-blue-300 hover:underline">
              ← Landing Page
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
