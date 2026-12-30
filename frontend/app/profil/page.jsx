"use client";

import { useEffect, useState } from "react";
import {
  Percent,
  RotateCcw,
  Save,
  Settings,
  Store,
} from "lucide-react";
import { useFinance } from "@/context/FinanceContext";
import BlurText from "@/components/reactbits/BlurText";
import ClickSpark from "@/components/reactbits/ClickSpark";
import { formatRupiah } from "@/utils/format";

export default function ProfilUsahaPage() {
  const {
    user,
    profile,
    updateProfile,
    resetAllDummyData,
  } = useFinance();
  const isDemoAccount = user?.email === "demo@finumkm.local";

  const [form, setForm] = useState({
    businessName: profile.businessName,
    culinaryType: profile.culinaryType,
    ownerName: profile.ownerName,
    location: profile.location,
    startDate: profile.startDate,
    initialCashBalance: profile.initialCashBalance,
    ingredientAlertThreshold: profile.ingredientAlertThreshold,
    safeInstallmentRatio: profile.safeInstallmentRatio,
  });

  const [presets, setPresets] = useState(profile.commissionPresets);

  useEffect(() => {
    setForm({
      businessName: profile.businessName,
      culinaryType: profile.culinaryType,
      ownerName: profile.ownerName,
      location: profile.location,
      startDate: profile.startDate,
      initialCashBalance: profile.initialCashBalance,
      ingredientAlertThreshold: profile.ingredientAlertThreshold,
      safeInstallmentRatio: profile.safeInstallmentRatio,
    });
    setPresets(profile.commissionPresets);
  }, [profile]);

  const handleSaveProfile = (e) => {
    e.preventDefault();
    updateProfile({
      ...form,
      initialCashBalance: Math.round(Number(form.initialCashBalance) || 0),
      ingredientAlertThreshold: Number(form.ingredientAlertThreshold) || 5,
      safeInstallmentRatio: Number(form.safeInstallmentRatio) || 30,
      commissionPresets: presets,
    });
  };

  return (
    <div className="space-y-5">
      {/* Header Pengaturan Warung */}
      <section className="clay-card flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-lg font-bold text-[#1E2438] sm:text-xl">
            Data Warung &amp; Potongan Aplikasi
          </h2>
          <p className="mt-1 text-sm font-medium text-[#6E7791]">
            Atur nama warung, uang kas awal, batas peringatan harga bahan, dan potongan GoFood/Grab/Shopee.
          </p>
        </div>

        {isDemoAccount && (
          <button
            type="button"
            onClick={() => {
              if (
                typeof window === "undefined" ||
                window.confirm("Kembalikan seluruh catatan contoh ke kondisi awal?")
              ) {
                resetAllDummyData();
              }
            }}
            className="clay-button-secondary min-h-[42px] shrink-0 px-4 py-2.5 text-xs text-clay-coralDark sm:text-sm"
          >
            <RotateCcw className="h-4 w-4" />
            Kembalikan ke Data Contoh Awal
          </button>
        )}
      </section>

      <form onSubmit={handleSaveProfile} className="space-y-5">
        {/* Form Data Warung */}
        <section className="clay-card p-5">
          <h2 className="flex items-center gap-2 text-base font-extrabold text-clay-ink sm:text-lg">
            <Store className="h-5 w-5 text-clay-indigo" />
            Identitas Warung &amp; Pengaturan Kas
          </h2>

          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-bold text-clay-muted">
                Nama Warung / Usaha Kuliner
              </label>
              <input
                type="text"
                required
                value={form.businessName}
                onChange={(e) =>
                  setForm({ ...form, businessName: e.target.value })
                }
                className="clay-inset w-full px-3.5 py-2.5 text-sm font-bold text-clay-ink"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-bold text-clay-muted">
                Jenis Kuliner
              </label>
              <input
                type="text"
                required
                value={form.culinaryType}
                onChange={(e) =>
                  setForm({ ...form, culinaryType: e.target.value })
                }
                className="clay-inset w-full px-3.5 py-2.5 text-sm font-bold text-clay-ink"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-bold text-clay-muted">
                Nama Pemilik Usaha
              </label>
              <input
                type="text"
                required
                value={form.ownerName}
                onChange={(e) =>
                  setForm({ ...form, ownerName: e.target.value })
                }
                className="clay-inset w-full px-3.5 py-2.5 text-sm font-bold text-clay-ink"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-bold text-clay-muted">
                Lokasi / Alamat Warung
              </label>
              <input
                type="text"
                required
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                className="clay-inset w-full px-3.5 py-2.5 text-sm font-bold text-clay-ink"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-bold text-clay-muted">
                Tanggal Mulai Usaha
              </label>
              <input
                type="date"
                required
                value={form.startDate}
                onChange={(e) =>
                  setForm({ ...form, startDate: e.target.value })
                }
                className="clay-inset w-full px-3.5 py-2.5 text-sm font-bold text-clay-ink"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-bold text-clay-muted">
                Modal / Uang Kas Awal di Tangan (Rp)
              </label>
              <input
                type="number"
                step="10000"
                value={form.initialCashBalance}
                onChange={(e) =>
                  setForm({ ...form, initialCashBalance: e.target.value })
                }
                className="clay-inset w-full px-3.5 py-2.5 text-sm font-extrabold tabular-nums text-clay-ink"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-bold text-clay-muted">
                Batas Peringatan Jika Harga Bahan Naik (%)
              </label>
              <input
                type="number"
                min="1"
                max="50"
                value={form.ingredientAlertThreshold}
                onChange={(e) =>
                  setForm({
                    ...form,
                    ingredientAlertThreshold: e.target.value,
                  })
                }
                className="clay-inset w-full px-3.5 py-2.5 text-sm font-extrabold tabular-nums text-clay-ink"
              />
              <span className="mt-1 block text-xs font-medium text-clay-muted">
                Contoh: 5% — memberi tahu Bapak/Ibu jika harga bahan di pasar naik lebih dari angka ini.
              </span>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-bold text-clay-muted">
                Batas Aman Cicilan Bulanan dari Untung Bersih (%)
              </label>
              <input
                type="number"
                min="5"
                max="60"
                value={form.safeInstallmentRatio}
                onChange={(e) =>
                  setForm({ ...form, safeInstallmentRatio: e.target.value })
                }
                className="clay-inset w-full px-3.5 py-2.5 text-sm font-extrabold tabular-nums text-clay-ink"
              />
              <span className="mt-1 block text-xs font-medium text-clay-muted">
                Standar aman 30% dari rata-rata untung bersih per bulan di halaman Laporan.
              </span>
            </div>
          </div>
        </section>

        {/* Pengaturan Potongan Komisi Aplikasi */}
        <section className="clay-card p-5">
          <h2 className="flex items-center gap-2 text-base font-extrabold text-clay-ink sm:text-lg">
            <Percent className="h-5 w-5 text-clay-amberDark" />
            Potongan Komisi GoFood, GrabFood &amp; ShopeeFood
          </h2>
          <p className="mt-1 text-sm font-medium text-clay-muted">
            Dipakai otomatis saat menghitung potongan di Catat Harian dan perbandingan untung Menu.
          </p>

          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
            {["GOFOOD", "GRABFOOD", "SHOPEEFOOD"].map((key) => {
              const item = presets[key];
              return (
                <div
                  key={key}
                  className="clay-card-sm bg-[#F8F9FF] p-4 tabular-nums"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-base font-extrabold text-clay-ink">
                      {item.label}
                    </span>
                    <span className="rounded-full bg-clay-indigoSoft px-2.5 py-0.5 text-xs font-extrabold text-clay-indigo">
                      {item.percent}%
                      {item.fixedFee > 0
                        ? ` + ${formatRupiah(item.fixedFee)}`
                        : ""}
                    </span>
                  </div>

                  <div className="mt-3 space-y-3">
                    <div>
                      <label className="mb-1 block text-xs font-bold text-clay-muted">
                        Potongan Persentase (%)
                      </label>
                      <input
                        type="number"
                        min="0"
                        max="50"
                        value={item.percent}
                        onChange={(e) => {
                          const val = Math.max(0, Math.min(50, Math.round(Number(e.target.value) || 0)));
                          setPresets((prev) => ({
                            ...prev,
                            [key]: { ...prev[key], percent: val },
                          }));
                        }}
                        className="clay-inset w-full px-3 py-2 text-sm font-extrabold"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-bold text-clay-muted">
                        Biaya Tambahan per Pesanan (Rp)
                      </label>
                      <input
                        type="number"
                        min="0"
                        step="500"
                        value={item.fixedFee}
                        onChange={(e) => {
                          const val = Math.max(0, Math.round(Number(e.target.value) || 0));
                          setPresets((prev) => ({
                            ...prev,
                            [key]: { ...prev[key], fixedFee: val },
                          }));
                        }}
                        className="clay-inset w-full px-3 py-2 text-sm font-extrabold"
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-5 flex justify-end">
            <ClickSpark sparkColor="#FFFFFF">
              <button
                type="submit"
                className="clay-button-primary min-h-[46px] px-6 py-3 text-sm"
              >
                <Save className="h-4 w-4" />
                Simpan Pengaturan Warung
              </button>
            </ClickSpark>
          </div>
        </section>
      </form>
    </div>
  );
}
