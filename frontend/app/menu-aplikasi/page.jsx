"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  Award,
  Calculator,
  ChefHat,
  Flame,
  History,
  Package,
  Pencil,
  Plus,
  Send,
  Sparkles,
  Store,
  Trash2,
  X,
} from "lucide-react";
import { useFinance } from "@/context/FinanceContext";
import BlurText from "@/components/reactbits/BlurText";
import SpotlightCard from "@/components/reactbits/SpotlightCard";
import ClickSpark from "@/components/reactbits/ClickSpark";
import {
  convertToBaseUnit,
  formatRupiah,
  formatTanggalIndo,
  hitungHppMenu,
  hitungPotonganKanal,
} from "@/utils/format";

const TABS = [
  { id: "RESEP", label: "1. Menu & Resep (Modal Bahan)", icon: ChefHat },
  { id: "BAHAN", label: "2. Bahan Baku & Riwayat Harga", icon: Package },
  { id: "APLIKASI", label: "3. Analisis Potongan Aplikasi", icon: Store },
];

export default function MenuAplikasiPage() {
  const {
    profile,
    menus,
    ingredients,
    saveMenu,
    deleteMenu,
    addIngredient,
    updateIngredientPrice,
    triggerIngredientImpactApproval,
    createAppPriceProposal,
  } = useFinance();

  const [activeTab, setActiveTab] = useState("RESEP");

  // State Form Resep & Konversi Satuan Otomatis (Tab 1)
  const [editingMenu, setEditingMenu] = useState(null);
  const [selectedIngId, setSelectedIngId] = useState(ingredients[0]?.id || "");
  const [inputQty, setInputQty] = useState("100");
  const [inputUnit, setInputUnit] = useState("gram");

  // State Update Harga Bahan & Tambah Bahan (Tab 2)
  const [priceModalIng, setPriceModalIng] = useState(null);
  const [newPackPrice, setNewPackPrice] = useState("");
  const [priceNote, setPriceNote] = useState("");

  const [showAddIng, setShowAddIng] = useState(false);
  const [newIngForm, setNewIngForm] = useState({
    name: "",
    unit: "gram",
    packPrice: "25000",
    supplier: "",
  });

  const ingMap = useMemo(
    () => new Map(ingredients.map((i) => [i.id, i])),
    [ingredients]
  );

  const openMenuEditor = (menu = null) => {
    if (menu) {
      setEditingMenu(JSON.parse(JSON.stringify(menu)));
    } else {
      setEditingMenu({
        id: "",
        name: "",
        category: "Makanan Utama",
        basePrice: 20000,
        appPrices: { GOFOOD: 25000, GRABFOOD: 25000, SHOPEEFOOD: 25000 },
        recipe: [],
      });
    }
    if (ingredients[0]) {
      setSelectedIngId(ingredients[0].id);
      setInputUnit(ingredients[0].unit);
    }
  };

  const unitChoicesForIngredient = (baseUnit) => {
    if (baseUnit === "gram") return ["gram", "kg", "ons"];
    if (baseUnit === "ml") return ["ml", "liter"];
    return ["pcs", "lusin"];
  };

  const handleAddRecipeRow = () => {
    if (!editingMenu || !selectedIngId) return;
    const ing = ingMap.get(selectedIngId);
    if (!ing) return;
    const convertedBase = Math.round(
      convertToBaseUnit(inputQty, inputUnit, ing.unit)
    );
    if (convertedBase <= 0) return;

    setEditingMenu((prev) => {
      const exists = prev.recipe.some((r) => r.ingredientId === selectedIngId);
      const nextRecipe = exists
        ? prev.recipe.map((r) =>
            r.ingredientId === selectedIngId
              ? { ...r, qtyBase: convertedBase }
              : r
          )
        : [...prev.recipe, { ingredientId: selectedIngId, qtyBase: convertedBase }];
      return { ...prev, recipe: nextRecipe };
    });
  };

  return (
    <div className="space-y-5">
      {/* Header Halaman + Navigasi 3 Tab */}
      <section className="clay-card p-5">
        <h2 className="text-lg font-bold text-[#1E2438] sm:text-xl">
          Menu, Bahan Baku & Komisi Aplikasi
        </h2>
        <p className="mt-0.5 text-xs font-medium text-[#6E7791]">
          Hitung modal bahan per porsi dan bandingkan untung bersih di warung vs GoFood, GrabFood, dan ShopeeFood.
        </p>

        <div className="mt-4 flex flex-wrap gap-2">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-extrabold transition active:scale-95 ${
                  active
                    ? "clay-button-primary text-white"
                    : "clay-button-secondary text-clay-muted"
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* ==================== TAB 1: MENU & RESEP (MODAL BAHAN / HPP) ==================== */}
      {activeTab === "RESEP" && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-extrabold text-clay-ink">
                Daftar Menu & Modal Bahan per Porsi ({menus.length})
              </h2>
              <p className="text-xs font-medium text-clay-muted">
                Modal bahan dihitung otomatis dari takaran resep × harga bahan baku terbaruuu.
              </p>
            </div>
            <button
              type="button"
              onClick={() => openMenuEditor(null)}
              className="clay-button-primary px-4 py-2.5 text-xs"
            >
              <Plus className="h-4 w-4" />
              Tambah Menu & Resep
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {menus.map((menu) => {
              const hpp = hitungHppMenu(menu.recipe, ingredients);
              const profit = menu.basePrice - hpp;
              const marginPct =
                menu.basePrice > 0
                  ? Math.round((profit / menu.basePrice) * 100)
                  : 0;

              return (
                <SpotlightCard key={menu.id} className="p-5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="rounded-full bg-clay-indigoSoft px-2.5 py-0.5 text-[10px] font-extrabold text-clay-indigo">
                        {menu.category}
                      </span>
                      <h3 className="mt-1.5 text-base font-extrabold text-clay-ink">
                        {menu.name}
                      </h3>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openMenuEditor(menu)}
                        className="clay-button-secondary px-2.5 py-1.5 text-xs"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        Resep
                      </button>
                      {menus.length > 1 && (
                        <button
                          type="button"
                          onClick={() => deleteMenu(menu.id)}
                          aria-label={`Hapus ${menu.name}`}
                          className="clay-button-secondary px-2 py-1.5 text-xs text-clay-coralDark"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Ringkasan Harga Jual, Modal Bahan, Untung Bersih */}
                  <div className="mt-3.5 grid grid-cols-3 gap-2 text-xs tabular-nums">
                    <div className="clay-inset p-2.5">
                      <span className="block text-[10px] font-bold text-clay-muted">
                        Harga Warung
                      </span>
                      <span className="text-sm font-extrabold text-clay-ink">
                        {formatRupiah(menu.basePrice)}
                      </span>
                    </div>
                    <div className="clay-inset p-2.5">
                      <span className="block text-[10px] font-bold text-clay-muted">
                        Modal Bahan
                      </span>
                      <span className="text-sm font-extrabold text-clay-coralDark">
                        {formatRupiah(hpp)}
                      </span>
                    </div>
                    <div className="rounded-2xl bg-clay-mintSoft/70 p-2.5">
                      <span className="block text-[10px] font-bold text-clay-mintDark">
                        Untung ({marginPct}%)
                      </span>
                      <span className="text-sm font-extrabold text-clay-mintDark">
                        {formatRupiah(profit)}
                      </span>
                    </div>
                  </div>

                  {/* Rincian Resep */}
                  <div className="mt-3.5">
                    <p className="text-[11px] font-extrabold text-clay-muted">
                      Rincian Takaran Bahan per Porsi:
                    </p>
                    <div className="mt-1.5 space-y-1">
                      {menu.recipe.map((r) => {
                        const ing = ingMap.get(r.ingredientId);
                        if (!ing) return null;
                        const cost = Math.round(r.qtyBase * ing.pricePerUnit);
                        return (
                          <div
                            key={r.ingredientId}
                            className="flex items-center justify-between rounded-xl bg-[#F6F8FD] px-3 py-1.5 text-xs tabular-nums"
                          >
                            <span className="font-semibold text-clay-ink">
                              {ing.name}{" "}
                              <span className="text-clay-muted">
                                ({r.qtyBase} {ing.unit})
                              </span>
                            </span>
                            <span className="font-bold text-clay-ink">
                              {formatRupiah(cost)}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </SpotlightCard>
              );
            })}
          </div>
        </section>
      )}

      {/* ==================== TAB 2: BAHAN BAKU & RIWAYAT HARGA ==================== */}
      {activeTab === "BAHAN" && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-extrabold text-clay-ink">
                Bahan Baku & Pantauan Kenaikan Harga
              </h2>
              <p className="text-xs font-medium text-clay-muted">
                Ambang peringatan aktif:{" "}
                <strong className="text-clay-indigo">
                  +{profile.ingredientAlertThreshold}%
                </strong>
                . Klik &ldquo;Cek Dampak Harga&rdquo; untuk membuat 3 opsi solusi di halaman Persetujuan AI.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <Link
                href="/persetujuan"
                className="clay-button-secondary px-3.5 py-2 text-xs text-clay-indigoDark"
              >
                Lihat Usulan HITL →
              </Link>
              <button
                type="button"
                onClick={() => setShowAddIng((v) => !v)}
                className="clay-button-primary px-4 py-2 text-xs"
              >
                <Plus className="h-4 w-4" />
                Tambah Bahan
              </button>
            </div>
          </div>

          {showAddIng && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const mult = newIngForm.unit === "pcs" ? 1 : 1000;
                addIngredient({
                  name: newIngForm.name,
                  unit: newIngForm.unit,
                  pricePerUnit: Number(newIngForm.packPrice) / mult,
                  supplier: newIngForm.supplier,
                });
                setShowAddIng(false);
                setNewIngForm({
                  name: "",
                  unit: "gram",
                  packPrice: "25000",
                  supplier: "",
                });
              }}
              className="clay-card grid grid-cols-1 gap-3 p-4 sm:grid-cols-5"
            >
              <div className="sm:col-span-2">
                <label className="mb-1 block text-[11px] font-bold text-clay-muted">
                  Nama Bahan Baku
                </label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Keju Parut / Tepung Bumbu"
                  value={newIngForm.name}
                  onChange={(e) =>
                    setNewIngForm({ ...newIngForm, name: e.target.value })
                  }
                  className="clay-inset w-full px-3 py-2 text-xs font-bold"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-bold text-clay-muted">
                  Satuan Dasar Resep
                </label>
                <select
                  value={newIngForm.unit}
                  onChange={(e) =>
                    setNewIngForm({ ...newIngForm, unit: e.target.value })
                  }
                  className="clay-inset w-full px-3 py-2 text-xs font-bold"
                >
                  <option value="gram">gram (beli per kg)</option>
                  <option value="ml">ml (beli per liter)</option>
                  <option value="pcs">pcs (satuan)</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-bold text-clay-muted">
                  Harga per {newIngForm.unit === "pcs" ? "pcs" : newIngForm.unit === "ml" ? "1 Liter" : "1 Kg"} (Rp)
                </label>
                <input
                  type="number"
                  required
                  min="100"
                  value={newIngForm.packPrice}
                  onChange={(e) =>
                    setNewIngForm({ ...newIngForm, packPrice: e.target.value })
                  }
                  className="clay-inset w-full px-3 py-2 text-xs font-extrabold tabular-nums"
                />
              </div>
              <div className="flex items-end gap-2">
                <button
                  type="submit"
                  className="clay-button-mint w-full py-2 text-xs"
                >
                  Simpan Bahan
                </button>
              </div>
            </form>
          )}

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {ingredients.map((ing) => {
              const prev = Number(ing.previousPricePerUnit) || ing.pricePerUnit;
              const pct =
                prev > 0
                  ? Number((((ing.pricePerUnit - prev) / prev) * 100).toFixed(1))
                  : 0;
              const isAlert = pct >= profile.ingredientAlertThreshold;
              const packMult = ing.unit === "pcs" ? 1 : 1000;
              const packUnitName =
                ing.unit === "pcs" ? "pcs" : ing.unit === "ml" ? "liter" : "kg";

              return (
                <div key={ing.id} className="clay-card p-5">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-base font-extrabold text-clay-ink">
                          {ing.name}
                        </h3>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold tabular-nums ${
                            isAlert
                              ? "bg-clay-coralSoft text-clay-coralDark"
                              : pct > 0
                              ? "bg-clay-amberSoft text-clay-amberDark"
                              : "bg-clay-mintSoft text-clay-mintDark"
                          }`}
                        >
                          {pct > 0 ? `Naik +${pct}%` : "Stabil 0%"}
                        </span>
                      </div>
                      <p className="mt-0.5 text-[11px] font-medium text-clay-muted">
                        Langganan: {ing.supplier} • Satuan dasar:{" "}
                        <strong>{ing.unit}</strong>
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setPriceModalIng(ing);
                        setNewPackPrice(String(Math.round(ing.pricePerUnit * packMult)));
                        setPriceNote("Update harga belanja terbaru");
                      }}
                      className="clay-button-secondary px-3 py-1.5 text-xs"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      Ubah Harga
                    </button>
                  </div>

                  {/* Harga per Kemasan & Satuan Dasar */}
                  <div className="mt-3 grid grid-cols-2 gap-2.5 text-xs tabular-nums">
                    <div className="clay-inset p-3">
                      <span className="block text-[10px] font-bold text-clay-muted">
                        Harga Beli Pasar (/{packUnitName})
                      </span>
                      <span className="text-sm font-extrabold text-clay-ink">
                        {formatRupiah(ing.pricePerUnit * packMult)}/{packUnitName}
                      </span>
                      {prev !== ing.pricePerUnit && (
                        <span className="mt-0.5 block text-[10px] font-semibold text-clay-muted">
                          Sebelumnya {formatRupiah(prev * packMult)}/{packUnitName}
                        </span>
                      )}
                    </div>
                    <div className="clay-inset p-3">
                      <span className="block text-[10px] font-bold text-clay-muted">
                        Harga Satuan Resep (/{ing.unit})
                      </span>
                      <span className="text-sm font-extrabold text-clay-indigo">
                        {formatRupiah(ing.pricePerUnit)}/{ing.unit}
                      </span>
                      <span className="mt-0.5 block text-[10px] font-semibold text-clay-muted">
                        Update {formatTanggalIndo(ing.lastUpdated)}
                      </span>
                    </div>
                  </div>

                  {/* Riwayat Harga */}
                  <div className="mt-3">
                    <p className="flex items-center gap-1 text-[11px] font-extrabold text-clay-muted">
                      <History className="h-3.5 w-3.5" />
                      Riwayat Perubahan Harga:
                    </p>
                    <div className="mt-1.5 space-y-1">
                      {ing.priceHistory.slice(-3).map((h, idx) => (
                        <div
                          key={`${h.date}-${idx}`}
                          className="flex items-center justify-between rounded-xl bg-[#F6F8FD] px-3 py-1.5 text-[11px] tabular-nums"
                        >
                          <span className="font-semibold text-clay-muted">
                            {formatTanggalIndo(h.date)} • {h.note}
                          </span>
                          <span className="font-extrabold text-clay-ink">
                            {formatRupiah(h.packPrice)}/{packUnitName}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Tombol Cek Dampak Harga */}
                  <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
                    <span className="text-[11px] font-semibold text-clay-muted">
                      {isAlert
                        ? "Melewati ambang 5%! Cek pengaruh ke menu."
                        : "Simulasikan opsi harga & takaran menu."}
                    </span>
                    <ClickSpark sparkColor="#6C63FF">
                      <button
                        type="button"
                        onClick={() => triggerIngredientImpactApproval(ing.id)}
                        className={`px-3.5 py-2 text-xs ${
                          isAlert
                            ? "clay-button-primary"
                            : "clay-button-secondary text-clay-indigoDark"
                        }`}
                      >
                        <Flame className="h-3.5 w-3.5" />
                        Cek Dampak Harga
                      </button>
                    </ClickSpark>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* ==================== TAB 3: ANALISIS POTONGAN APLIKASI ==================== */}
      {activeTab === "APLIKASI" && (
        <section className="space-y-4">
          <div className="clay-card p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-extrabold text-clay-ink sm:text-base">
                  Perbandingan Untung Bersih per Porsi di Semua Kanal
                </h2>
                <p className="text-xs font-medium text-clay-muted">
                  Rumus: <strong>Harga Kanal − Potongan Komisi − Modal Bahan (HPP)</strong>. Menu dengan untung tipis ditandai merah/kuning beserta saran harga khusus aplikasi.
                </p>
              </div>
              <Link
                href="/profil"
                className="clay-button-secondary px-3 py-1.5 text-xs"
              >
                Atur Preset Komisi →
              </Link>
            </div>
          </div>

          <div className="space-y-4">
            {menus.map((menu) => {
              const hpp = hitungHppMenu(menu.recipe, ingredients);
              const directProfit = menu.basePrice - hpp;

              const channelsData = [
                {
                  key: "LANGSUNG",
                  label: "Makan / Beli Langsung",
                  price: menu.basePrice,
                  cut: 0,
                  netIn: menu.basePrice,
                  profit: directProfit,
                },
                ...["GOFOOD", "GRABFOOD", "SHOPEEFOOD"].map((ch) => {
                  const appPrice = menu.appPrices?.[ch] || menu.basePrice;
                  const cut = hitungPotonganKanal(
                    appPrice,
                    ch,
                    profile.commissionPresets,
                    1
                  );
                  const netIn = appPrice - cut;
                  const profit = netIn - hpp;
                  return {
                    key: ch,
                    label: profile.commissionPresets[ch]?.label || ch,
                    price: appPrice,
                    cut,
                    netIn,
                    profit,
                  };
                }),
              ];

              // Cari aplikasi online (selain LANGSUNG) dengan untung bersih tertinggi
              const appOnly = channelsData.slice(1);
              const bestApp = appOnly.reduce(
                (best, cur) => (cur.profit > best.profit ? cur : best),
                appOnly[0]
              );
              const weakestApp = appOnly.reduce(
                (worst, cur) => (cur.profit < worst.profit ? cur : worst),
                appOnly[0]
              );

              // Hitung saran harga ideal di aplikasi terlemah agar untung bersih setara LANGSUNG
              const presetWeak = profile.commissionPresets[weakestApp.key] || {
                percent: 20,
                fixedFee: 0,
              };
              const idealRaw =
                (menu.basePrice + (Number(presetWeak.fixedFee) || 0)) /
                Math.max(0.1, 1 - (Number(presetWeak.percent) || 20) / 100);
              const suggestedAppPrice = Math.ceil(idealRaw / 500) * 500;
              const isThinOrLoss =
                weakestApp.profit <= 0 ||
                weakestApp.profit < directProfit * 0.72;

              return (
                <div key={menu.id} className="clay-card p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-base font-extrabold text-clay-ink">
                          {menu.name}
                        </h3>
                        <span className="clay-pill bg-clay-mintSoft py-0.5 text-[10px] text-clay-mintDark">
                          <Award className="h-3.5 w-3.5" />
                          Aplikasi Paling Untung: {bestApp.label} (
                          {formatRupiah(bestApp.profit)}/porsi)
                        </span>
                        {isThinOrLoss && (
                          <span className="clay-pill bg-clay-coralSoft py-0.5 text-[10px] text-clay-coralDark">
                            <AlertTriangle className="h-3.5 w-3.5" />
                            {weakestApp.profit <= 0
                              ? `Rugi di ${weakestApp.label}!`
                              : `Untung Tipis di ${weakestApp.label}`}
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-xs font-semibold text-clay-muted tabular-nums">
                        Modal Bahan (HPP): <strong>{formatRupiah(hpp)}</strong>/porsi • Patokan Untung Beli Langsung:{" "}
                        <strong className="text-clay-mintDark">
                          {formatRupiah(directProfit)}
                        </strong>
                      </p>
                    </div>
                  </div>

                  {/* Grid 4 Kanal */}
                  <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    {channelsData.map((ch) => {
                      const isBestOnline =
                        ch.key !== "LANGSUNG" && ch.key === bestApp.key;
                      const isThin =
                        ch.key !== "LANGSUNG" &&
                        (ch.profit <= 0 || ch.profit < directProfit * 0.72);

                      return (
                        <div
                          key={ch.key}
                          className={`rounded-2xl border p-3.5 tabular-nums ${
                            isThin
                              ? "border-clay-coral/35 bg-clay-coralSoft/35"
                              : isBestOnline
                              ? "border-clay-mint/40 bg-clay-mintSoft/40"
                              : "border-slate-200/80 bg-[#F7F9FE]"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-xs font-extrabold text-clay-ink">
                              {ch.label}
                            </span>
                            {isBestOnline && (
                              <span className="rounded-full bg-clay-mint px-2 py-0.5 text-[9px] font-extrabold text-white">
                                Terbaik
                              </span>
                            )}
                            {isThin && (
                              <span className="rounded-full bg-clay-coral px-2 py-0.5 text-[9px] font-extrabold text-white">
                                Tipis
                              </span>
                            )}
                          </div>

                          <div className="mt-2.5 space-y-1 text-xs">
                            <div className="flex justify-between">
                              <span className="text-clay-muted">Harga Jual:</span>
                              <span className="font-bold text-clay-ink">
                                {formatRupiah(ch.price)}
                              </span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-clay-muted">Potongan:</span>
                              <span className="font-bold text-clay-amberDark">
                                -{formatRupiah(ch.cut)}
                              </span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-clay-muted">Modal Bahan:</span>
                              <span className="font-bold text-clay-muted">
                                -{formatRupiah(hpp)}
                              </span>
                            </div>
                            <div className="flex justify-between border-t border-slate-200/70 pt-1.5 text-sm font-extrabold">
                              <span>Untung Bersih:</span>
                              <span
                                className={
                                  ch.profit <= 0 || isThin
                                    ? "text-clay-coralDark"
                                    : "text-clay-mintDark"
                                }
                              >
                                {formatRupiah(ch.profit)}
                              </span>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Baris Saran Harga Khusus Aplikasi + Tombol Ajukan HITL */}
                  {suggestedAppPrice > weakestApp.price && (
                    <div className="mt-4 flex flex-col justify-between gap-3 rounded-2xl border border-clay-indigo/20 bg-[#F6F7FF] p-3.5 sm:flex-row sm:items-center">
                      <div className="flex items-start gap-2.5 text-xs">
                        <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-clay-indigo" />
                        <p className="font-semibold text-clay-ink tabular-nums">
                          <strong>Saran Harga Khusus {weakestApp.label}:</strong>{" "}
                          Naikkan dari {formatRupiah(weakestApp.price)} ke{" "}
                          <strong className="text-clay-indigo">
                            {formatRupiah(suggestedAppPrice)}
                          </strong>{" "}
                          agar untung bersih setelah potongan komisi setara beli langsung ({formatRupiah(
                            directProfit
                          )}/porsi).
                        </p>
                      </div>

                      <ClickSpark sparkColor="#6C63FF">
                        <button
                          type="button"
                          onClick={() =>
                            createAppPriceProposal(
                              menu.id,
                              weakestApp.key,
                              suggestedAppPrice
                            )
                          }
                          className="clay-button-primary shrink-0 px-4 py-2 text-xs"
                        >
                          <Send className="h-3.5 w-3.5" />
                          Ajukan ke HITL
                        </button>
                      </ClickSpark>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Modal Tambah / Edit Menu & Resep dengan Konversi Satuan Otomatis */}
      {editingMenu && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-clay-ink/30 p-3 backdrop-blur-[2px]">
          <div className="clay-card max-h-[90vh] w-full max-w-xl overflow-y-auto p-5">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-clay-ink">
                {editingMenu.id ? `Atur Resep: ${editingMenu.name}` : "Tambah Menu & Resep Baru"}
              </h3>
              <button
                type="button"
                onClick={() => setEditingMenu(null)}
                className="clay-button-secondary h-8 w-8 rounded-xl p-0"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-3.5">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-bold text-clay-muted">
                    Nama Menu
                  </label>
                  <input
                    type="text"
                    value={editingMenu.name}
                    onChange={(e) =>
                      setEditingMenu({ ...editingMenu, name: e.target.value })
                    }
                    placeholder="Contoh: Mie Goreng Jawa"
                    className="clay-inset w-full px-3 py-2 text-xs font-bold"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-clay-muted">
                    Harga Jual Dasar / Warung (Rp)
                  </label>
                  <input
                    type="number"
                    step="500"
                    value={editingMenu.basePrice}
                    onChange={(e) =>
                      setEditingMenu({
                        ...editingMenu,
                        basePrice: Number(e.target.value) || 0,
                      })
                    }
                    className="clay-inset w-full px-3 py-2 text-xs font-extrabold tabular-nums"
                  />
                </div>
              </div>

              {/* Harga Khusus Aplikasi */}
              <div className="grid grid-cols-3 gap-2.5">
                {["GOFOOD", "GRABFOOD", "SHOPEEFOOD"].map((ch) => (
                  <div key={ch}>
                    <label className="mb-1 block text-[11px] font-bold text-clay-muted">
                      Harga {ch}
                    </label>
                    <input
                      type="number"
                      step="500"
                      value={editingMenu.appPrices?.[ch] || editingMenu.basePrice}
                      onChange={(e) =>
                        setEditingMenu({
                          ...editingMenu,
                          appPrices: {
                            ...editingMenu.appPrices,
                            [ch]: Number(e.target.value) || 0,
                          },
                        })
                      }
                      className="clay-inset w-full px-2.5 py-1.5 text-xs font-extrabold tabular-nums"
                    />
                  </div>
                ))}
              </div>

              {/* Form Tambah Bahan ke Resep dengan Konversi Satuan Otomatis */}
              <div className="rounded-2xl border border-clay-indigo/20 bg-[#F7F8FF] p-3.5">
                <p className="text-xs font-extrabold text-clay-ink">
                  Tambah / Ubah Takaran Bahan (Konversi Otomatis kg/liter → gram/ml)
                </p>
                <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-12">
                  <div className="sm:col-span-5">
                    <select
                      value={selectedIngId}
                      onChange={(e) => {
                        const id = e.target.value;
                        setSelectedIngId(id);
                        const found = ingMap.get(id);
                        if (found) setInputUnit(found.unit);
                      }}
                      className="clay-inset w-full px-2.5 py-2 text-xs font-bold"
                    >
                      {ingredients.map((ing) => (
                        <option key={ing.id} value={ing.id}>
                          {ing.name} ({formatRupiah(ing.pricePerUnit)}/{ing.unit})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="sm:col-span-3">
                    <input
                      type="number"
                      step="any"
                      min="0"
                      value={inputQty}
                      onChange={(e) => setInputQty(e.target.value)}
                      placeholder="Jumlah"
                      className="clay-inset w-full px-2.5 py-2 text-xs font-extrabold tabular-nums"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <select
                      value={inputUnit}
                      onChange={(e) => setInputUnit(e.target.value)}
                      className="clay-inset w-full px-2 py-2 text-xs font-bold"
                    >
                      {unitChoicesForIngredient(
                        ingMap.get(selectedIngId)?.unit || "gram"
                      ).map((u) => (
                        <option key={u} value={u}>
                          {u}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="sm:col-span-2">
                    <button
                      type="button"
                      onClick={handleAddRecipeRow}
                      className="clay-button-primary w-full py-2 text-xs"
                    >
                      + Pakai
                    </button>
                  </div>
                </div>

                {selectedIngId && (
                  <p className="mt-1.5 text-[11px] font-semibold text-clay-indigo tabular-nums">
                    Hasil konversi:{" "}
                    <strong>
                      {Math.round(
                        convertToBaseUnit(
                          inputQty,
                          inputUnit,
                          ingMap.get(selectedIngId)?.unit || "gram"
                        )
                      )}{" "}
                      {ingMap.get(selectedIngId)?.unit}
                    </strong>{" "}
                    (Biaya:{" "}
                    {formatRupiah(
                      convertToBaseUnit(
                        inputQty,
                        inputUnit,
                        ingMap.get(selectedIngId)?.unit || "gram"
                      ) * (ingMap.get(selectedIngId)?.pricePerUnit || 0)
                    )}
                    )
                  </p>
                )}
              </div>

              {/* Daftar Komposisi Resep Saat Ini */}
              <div className="space-y-1.5">
                {editingMenu.recipe.map((r) => {
                  const ing = ingMap.get(r.ingredientId);
                  if (!ing) return null;
                  return (
                    <div
                      key={r.ingredientId}
                      className="flex items-center justify-between rounded-xl bg-[#F5F7FD] px-3 py-2 text-xs tabular-nums"
                    >
                      <span className="font-bold text-clay-ink">
                        {ing.name} • {r.qtyBase} {ing.unit}
                      </span>
                      <div className="flex items-center gap-2">
                        <span className="font-extrabold text-clay-ink">
                          {formatRupiah(r.qtyBase * ing.pricePerUnit)}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setEditingMenu({
                              ...editingMenu,
                              recipe: editingMenu.recipe.filter(
                                (x) => x.ingredientId !== r.ingredientId
                              ),
                            })
                          }
                          className="text-clay-coral hover:text-clay-coralDark"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="flex items-center justify-between rounded-2xl bg-clay-mintSoft/70 p-3 text-xs font-extrabold tabular-nums">
                <span>Total Modal Bahan (HPP):</span>
                <span className="text-sm text-clay-mintDark">
                  {formatRupiah(hitungHppMenu(editingMenu.recipe, ingredients))}
                </span>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingMenu(null)}
                  className="clay-button-secondary px-4 py-2 text-xs"
                >
                  Batal
                </button>
                <button
                  type="button"
                  disabled={!editingMenu.name.trim()}
                  onClick={() => {
                    saveMenu(editingMenu);
                    setEditingMenu(null);
                  }}
                  className="clay-button-primary px-5 py-2 text-xs"
                >
                  Simpan Menu & Resep
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal Ubah Harga Bahan Baku */}
      {priceModalIng && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-clay-ink/30 p-4 backdrop-blur-[2px]">
          <div className="clay-card w-full max-w-md p-5">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-clay-ink">
                Perbarui Harga: {priceModalIng.name}
              </h3>
              <button
                type="button"
                onClick={() => setPriceModalIng(null)}
                className="clay-button-secondary h-8 w-8 rounded-xl p-0"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                const mult = priceModalIng.unit === "pcs" ? 1 : 1000;
                const perUnit = Number(newPackPrice) / mult;
                updateIngredientPrice(priceModalIng.id, perUnit, priceNote);
                setPriceModalIng(null);
              }}
              className="mt-4 space-y-3"
            >
              <div>
                <label className="mb-1 block text-xs font-bold text-clay-muted">
                  Harga Beli Baru per{" "}
                  {priceModalIng.unit === "pcs"
                    ? "1 pcs"
                    : priceModalIng.unit === "ml"
                    ? "1 Liter (1.000 ml)"
                    : "1 Kg (1.000 gram)"}{" "}
                  (Rp)
                </label>
                <input
                  type="number"
                  required
                  min="100"
                  value={newPackPrice}
                  onChange={(e) => setNewPackPrice(e.target.value)}
                  className="clay-inset w-full px-3 py-2.5 text-sm font-extrabold tabular-nums"
                />
                <p className="mt-1 text-[11px] font-semibold text-clay-indigo tabular-nums">
                  Setara{" "}
                  {formatRupiah(
                    Number(newPackPrice) /
                      (priceModalIng.unit === "pcs" ? 1 : 1000)
                  )}
                  /{priceModalIng.unit}
                </p>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-clay-muted">
                  Catatan Pasar
                </label>
                <input
                  type="text"
                  value={priceNote}
                  onChange={(e) => setPriceNote(e.target.value)}
                  className="clay-inset w-full px-3 py-2 text-xs font-bold"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setPriceModalIng(null)}
                  className="clay-button-secondary px-4 py-2 text-xs"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="clay-button-primary px-4 py-2 text-xs"
                >
                  Simpan Harga Baru
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
