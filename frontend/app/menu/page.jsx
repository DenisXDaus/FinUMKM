"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  Award,
  Calculator,
  ChefHat,
  ChevronDown,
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
} from "@/utils/format";

const TABS = [
  { id: "RESEP", label: "1. Daftar Menu & Resep", icon: ChefHat },
  { id: "BAHAN", label: "2. Harga Bahan Pokok", icon: Package },
  { id: "APLIKASI", label: "3. Untung di GoFood / Grab / Shopee", icon: Store },
];

export default function MenuAplikasiPage() {
  const {
    profile,
    menus,
    ingredients,
    quoteMenu,
    showToast,
    saveMenu,
    deleteMenu,
    addIngredient,
    updateIngredient,
    deleteIngredient,
    updateIngredientPrice,
    triggerIngredientImpactApproval,
    createAppPriceProposal,
  } = useFinance();

  const [activeTab, setActiveTab] = useState("RESEP");
  const [expandedMenuIds, setExpandedMenuIds] = useState({});

  const toggleMenuDetail = (id) => {
    setExpandedMenuIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  // State Form Resep & Konversi Satuan Otomatis (Tab 1)
  const [editingMenu, setEditingMenu] = useState(null);
  const [menuQuote, setMenuQuote] = useState(null);
  const [selectedIngId, setSelectedIngId] = useState(ingredients[0]?.id || "");
  const [inputQty, setInputQty] = useState("0");
  const [inputUnit, setInputUnit] = useState("gram");

  // State Update Harga Bahan & Tambah Bahan (Tab 2)
  const [priceModalIng, setPriceModalIng] = useState(null);
  const [editIngForm, setEditIngForm] = useState({
    name: "",
    unit: "gram",
    packPrice: "",
    supplier: "",
    note: "Pembaruan data bahan",
  });

  const [showAddIng, setShowAddIng] = useState(false);
  const [newIngForm, setNewIngForm] = useState({
    name: "",
    unit: "gram",
    packPrice: "0",
    supplier: "",
  });

  const ingMap = useMemo(
    () => new Map(ingredients.map((i) => [i.id, i])),
    [ingredients]
  );

  useEffect(() => {
    if (!editingMenu) {
      setMenuQuote(null);
      return;
    }
    let active = true;
    quoteMenu(editingMenu)
      .then((quote) => {
        if (active) setMenuQuote(quote);
      })
      .catch((error) => {
        if (active) showToast(error.message || "Modal bahan gagal dihitung.", "info");
      });
    return () => {
      active = false;
    };
  }, [editingMenu?.basePrice, editingMenu?.recipe, quoteMenu, showToast]);

  const openMenuEditor = (menu = null) => {
    if (menu) {
      setEditingMenu(JSON.parse(JSON.stringify(menu)));
    } else {
      setEditingMenu({
        id: "",
        name: "",
        category: "Makanan Utama",
        basePrice: 0,
        appPrices: { GOFOOD: 0, GRABFOOD: 0, SHOPEEFOOD: 0 },
        recipe: [],
      });
      setInputQty("0");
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
          Daftar Menu, Bahan Pokok &amp; Untung Aplikasi
        </h2>
        <p className="mt-1 text-sm font-medium text-[#6E7791]">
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
                className={`flex min-h-[44px] items-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-extrabold transition active:scale-95 sm:text-sm ${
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

      {/* ==================== TAB 1: MENU & RESEP (MODAL BAHAN) ==================== */}
      {activeTab === "RESEP" && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-extrabold text-clay-ink sm:text-lg">
                Daftar Menu &amp; Modal Bahan per Porsi ({menus.length})
              </h2>
              <p className="text-xs font-medium text-clay-muted sm:text-sm">
                Modal bahan dihitung otomatis dari takaran resep dikali harga bahan pokok terbaru.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Link
                href="/profil"
                className="clay-button-secondary min-h-[42px] px-4 py-2.5 text-xs sm:text-sm"
              >
                Atur Potongan Aplikasi →
              </Link>
              <button
                type="button"
                onClick={() => openMenuEditor(null)}
                className="clay-button-primary min-h-[42px] px-4 py-2.5 text-xs sm:text-sm"
              >
                <Plus className="h-4 w-4" />
                Tambah Menu &amp; Resep
              </button>
            </div>
          </div>

          {(() => {
            const renderMenuCard = (menu) => {
              const hpp = menu.hpp;
              const profit = menu.directProfit;
              const marginPct = menu.marginPct;
              const isExpanded = Boolean(expandedMenuIds[menu.id]);
              const gofoodPrice = menu.appPrices?.GOFOOD ?? menu.basePrice;
              const grabfoodPrice = menu.appPrices?.GRABFOOD ?? menu.basePrice;
              const shopeefoodPrice = menu.appPrices?.SHOPEEFOOD ?? menu.basePrice;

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

                  {/* Harga Jual Semua Kanal: Warung, GoFood, GrabFood, ShopeeFood */}
                  <div className="mt-3.5 grid grid-cols-2 gap-2.5 text-xs tabular-nums sm:grid-cols-4">
                    <div className="clay-inset p-3">
                      <span className="block text-xs font-bold text-clay-muted">
                        Harga Warung
                      </span>
                      <span className="text-sm font-extrabold text-clay-ink sm:text-base">
                        {formatRupiah(menu.basePrice)}
                      </span>
                    </div>
                    <div className="clay-inset p-3">
                      <span className="block text-xs font-bold text-clay-muted">
                        GoFood
                      </span>
                      <span className="text-sm font-extrabold text-clay-ink sm:text-base">
                        {formatRupiah(gofoodPrice)}
                      </span>
                    </div>
                    <div className="clay-inset p-3">
                      <span className="block text-xs font-bold text-clay-muted">
                        GrabFood
                      </span>
                      <span className="text-sm font-extrabold text-clay-ink sm:text-base">
                        {formatRupiah(grabfoodPrice)}
                      </span>
                    </div>
                    <div className="clay-inset p-3">
                      <span className="block text-xs font-bold text-clay-muted">
                        ShopeeFood
                      </span>
                      <span className="text-sm font-extrabold text-clay-ink sm:text-base">
                        {formatRupiah(shopeefoodPrice)}
                      </span>
                    </div>
                  </div>

                  {/* Tombol Toggle Detail */}
                  <div className="mt-3 flex justify-end">
                    <button
                      type="button"
                      onClick={() => toggleMenuDetail(menu.id)}
                      className="clay-button-secondary inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-[#1E3A5F]"
                    >
                      <span>{isExpanded ? "Tutup Detail" : "Lihat Detail"}</span>
                      <ChevronDown
                        className={`h-3.5 w-3.5 transition-transform ${
                          isExpanded ? "rotate-180" : ""
                        }`}
                      />
                    </button>
                  </div>

                  {/* Isi Detail: Modal Bahan, Untung, dan Rincian Takaran */}
                  {isExpanded && (
                    <div className="mt-3.5 space-y-3.5 border-t border-slate-100 pt-3.5">
                      <div className="grid grid-cols-2 gap-2.5 text-xs tabular-nums">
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

                      <div>
                        <p className="text-[11px] font-extrabold text-clay-muted">
                          Rincian Takaran Bahan per Porsi:
                        </p>
                        <div className="mt-1.5 space-y-1">
                          {menu.recipe.length > 0 ? (
                            menu.recipe.map((r) => {
                              const ing = ingMap.get(r.ingredientId);
                              if (!ing) return null;
                              const cost = r.cost;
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
                            })
                          ) : (
                            <p className="rounded-xl bg-[#F6F8FD] px-3 py-2 text-xs text-clay-muted">
                              Belum ada takaran bahan. Klik tombol Resep untuk menambahkan.
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </SpotlightCard>
              );
            };

            return (
              <>
                <div className="space-y-4 md:hidden">
                  {menus.map(renderMenuCard)}
                </div>
                <div className="hidden grid-cols-2 items-start gap-4 md:grid">
                  <div className="space-y-4">
                    {menus.filter((_, idx) => idx % 2 === 0).map(renderMenuCard)}
                  </div>
                  <div className="space-y-4">
                    {menus.filter((_, idx) => idx % 2 === 1).map(renderMenuCard)}
                  </div>
                </div>
              </>
            );
          })()}
        </section>
      )}

      {/* ==================== TAB 2: BAHAN BAKU & RIWAYAT HARGA ==================== */}
      {activeTab === "BAHAN" && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-extrabold text-clay-ink sm:text-lg">
                Harga Bahan Pokok &amp; Pantauan Kenaikan
              </h2>
              <p className="text-xs font-medium text-clay-muted sm:text-sm">
                Batas peringatan aktif:{" "}
                <strong className="text-clay-indigo">
                  +{profile.ingredientAlertThreshold}%
                </strong>
                . Klik &ldquo;Hitung Dampak Kenaikan Harga&rdquo; untuk menyiapkan pilihan penyesuaian harga menu.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setNewIngForm({
                    name: "",
                    unit: "gram",
                    packPrice: "0",
                    supplier: "",
                  });
                  setShowAddIng(true);
                }}
                className="clay-button-primary px-4 py-2 text-xs"
              >
                <Plus className="h-4 w-4" />
                Tambah Bahan
              </button>
            </div>
          </div>

          {showAddIng && (
            <div
              role="dialog"
              aria-modal="true"
              aria-label="Tambah Bahan Baku Baru"
              className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-[2px]"
              onClick={() => setShowAddIng(false)}
            >
              <div
                onClick={(e) => e.stopPropagation()}
                className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-slate-200 bg-white p-5 shadow-[0_28px_70px_-14px_rgba(15,23,42,0.32)] sm:p-6"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-lg font-extrabold text-clay-ink">
                      Tambah Bahan Baku Baru
                    </h3>
                    <p className="mt-0.5 text-xs font-medium text-clay-muted">
                      Masukkan nama bahan, satuan resep, dan harga beli pasarnya.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowAddIng(false)}
                    aria-label="Tutup pop-up"
                    className="clay-button-secondary h-8 w-8 rounded-full p-0"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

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
                      packPrice: "0",
                      supplier: "",
                    });
                  }}
                  className="mt-5 space-y-4"
                >
                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-clay-ink">
                      Nama Bahan Baku
                    </label>
                    <input
                      type="text"
                      required
                      autoFocus
                      placeholder="Contoh: Keju Parut / Tepung Bumbu"
                      value={newIngForm.name}
                      onChange={(e) =>
                        setNewIngForm({ ...newIngForm, name: e.target.value })
                      }
                      className="clay-inset w-full px-3.5 py-2.5 text-sm font-bold text-clay-ink"
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1.5 block text-xs font-bold text-clay-ink">
                        Satuan Dasar Resep
                      </label>
                      <select
                        value={newIngForm.unit}
                        onChange={(e) =>
                          setNewIngForm({ ...newIngForm, unit: e.target.value })
                        }
                        className="clay-inset w-full px-3.5 py-2.5 text-sm font-bold text-clay-ink"
                      >
                        <option value="gram">gram (beli per kg)</option>
                        <option value="ml">ml (beli per liter)</option>
                        <option value="pcs">pcs (satuan)</option>
                      </select>
                    </div>

                    <div>
                      <label className="mb-1.5 block text-xs font-bold text-clay-ink">
                        Harga per{" "}
                        {newIngForm.unit === "pcs"
                          ? "pcs"
                          : newIngForm.unit === "ml"
                          ? "1 Liter"
                          : "1 Kg"}{" "}
                        (Rp)
                      </label>
                      <input
                        type="number"
                        required
                        min="1"
                        value={newIngForm.packPrice}
                        onChange={(e) =>
                          setNewIngForm({
                            ...newIngForm,
                            packPrice: e.target.value,
                          })
                        }
                        className="clay-inset w-full px-3.5 py-2.5 text-sm font-extrabold tabular-nums text-clay-ink"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-clay-ink">
                      Langganan / Pemasok (Opsional)
                    </label>
                    <input
                      type="text"
                      placeholder="Contoh: Pasar Pagi"
                      value={newIngForm.supplier}
                      onChange={(e) =>
                        setNewIngForm({
                          ...newIngForm,
                          supplier: e.target.value,
                        })
                      }
                      className="clay-inset w-full px-3.5 py-2.5 text-sm font-medium text-clay-ink"
                    />
                  </div>

                  <div className="flex justify-end gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setShowAddIng(false)}
                      className="clay-button-secondary px-4 py-2.5 text-xs font-bold sm:text-sm"
                    >
                      Batal
                    </button>
                    <button
                      type="submit"
                      className="clay-button-primary px-5 py-2.5 text-xs font-bold sm:text-sm"
                    >
                      Simpan Bahan
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 items-start gap-4 md:grid-cols-2">
            {ingredients.map((ing) => {
              const packMult = ing.unit === "pcs" ? 1 : 1000;
              const packUnitName =
                ing.unit === "pcs" ? "pcs" : ing.unit === "ml" ? "liter" : "kg";

              return (
                <div key={ing.id} className="clay-card p-5">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <h3 className="text-base font-extrabold text-clay-ink">
                        {ing.name}
                      </h3>
                      <p className="mt-0.5 text-xs font-medium text-clay-muted">
                        Langganan: {ing.supplier || "-"} • Satuan dasar:{" "}
                        <strong>{ing.unit}</strong>
                      </p>
                    </div>

                    <div className="flex shrink-0 items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setPriceModalIng(ing);
                          setEditIngForm({
                            name: ing.name || "",
                            unit: ing.unit || "gram",
                            packPrice: String(Math.round(ing.pricePerUnit * packMult)),
                            supplier: ing.supplier || "",
                            note: "Pembaruan data bahan",
                          });
                        }}
                        className="clay-button-secondary px-3 py-1.5 text-xs"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        Ubah
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteIngredient(ing.id)}
                        aria-label={`Hapus ${ing.name}`}
                        className="clay-button-secondary px-2.5 py-1.5 text-xs text-clay-coralDark"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Harga per Kemasan & Satuan Dasar */}
                  <div className="mt-3 grid grid-cols-2 gap-2.5 text-xs tabular-nums">
                    <div className="clay-inset p-3">
                      <span className="block text-xs font-bold text-clay-muted">
                        Harga Beli Pasar (/{packUnitName})
                      </span>
                      <span className="text-sm font-extrabold text-clay-ink">
                        {formatRupiah(ing.pricePerUnit * packMult)}/{packUnitName}
                      </span>
                    </div>
                    <div className="clay-inset p-3">
                      <span className="block text-xs font-bold text-clay-muted">
                        Harga Satuan Resep (/{ing.unit})
                      </span>
                      <span className="text-sm font-extrabold text-clay-indigo">
                        {formatRupiah(ing.pricePerUnit)}/{ing.unit}
                      </span>
                      <span className="mt-0.5 block text-xs font-medium text-clay-muted">
                        Update {formatTanggalIndo(ing.lastUpdated)}
                      </span>
                    </div>
                  </div>

                  {/* Tombol Hitung Dampak Kenaikan Harga */}
                  <div className="mt-4 flex items-center justify-end border-t border-slate-100 pt-3">
                    <ClickSpark sparkColor="#6C63FF">
                      <button
                        type="button"
                        onClick={() => triggerIngredientImpactApproval(ing.id)}
                        className="clay-button-secondary min-h-[40px] px-4 py-2 text-xs text-clay-indigoDark sm:text-sm"
                      >
                        <Flame className="h-4 w-4" />
                        Hitung Dampak Kenaikan Harga
                      </button>
                    </ClickSpark>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* ==================== TAB 3: UNTUNG DI GOFOOD / GRAB / SHOPEE ==================== */}
      {activeTab === "APLIKASI" && (
        <section className="space-y-4">
          <div className="clay-card p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-extrabold text-clay-ink sm:text-lg">
                  Perbandingan Untung Bersih per Porsi di Warung vs Aplikasi
                </h2>
                <p className="mt-0.5 text-xs font-medium text-clay-muted sm:text-sm">
                  Cara hitung: <strong>Harga Jual dikurangi Potongan Aplikasi dikurangi Modal Bahan</strong>. Menu dengan untung tipis langsung ditandai agar tidak rugi.
                </p>
              </div>
              <Link
                href="/persetujuan"
                className="clay-button-secondary min-h-[40px] px-4 py-2 text-xs text-clay-indigoDark sm:text-sm"
              >
                Lihat Saran Harga →
              </Link>
            </div>
          </div>

          <div className="space-y-4">
            {menus.map((menu) => {
              const hpp = menu.hpp;
              const directProfit = menu.directProfit;
              const channelsData = menu.platformAnalysis;
              const bestApp = menu.bestApp;
              const weakestApp = menu.weakestApp;
              const suggestedAppPrice = weakestApp.suggestedPrice;
              const isThinOrLoss = menu.isThinOrLoss;

              return (
                <div key={menu.id} className="clay-card p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-base font-extrabold text-clay-ink sm:text-lg">
                          {menu.name}
                        </h3>
                        <span className="clay-pill bg-clay-mintSoft py-1 text-xs text-clay-mintDark">
                          <Award className="h-3.5 w-3.5" />
                          Paling Untung: {bestApp.label} (
                          {formatRupiah(bestApp.profit)}/porsi)
                        </span>
                        {isThinOrLoss && (
                          <span className="clay-pill bg-clay-coralSoft py-1 text-xs text-clay-coralDark">
                            <AlertTriangle className="h-3.5 w-3.5" />
                            {weakestApp.profit <= 0
                              ? `Rugi di ${weakestApp.label}!`
                              : `Untung Tipis di ${weakestApp.label}`}
                          </span>
                        )}
                      </div>
                      <p className="mt-1.5 text-xs font-semibold text-clay-muted tabular-nums sm:text-sm">
                        Modal Bahan: <strong>{formatRupiah(hpp)}</strong>/porsi • Patokan Untung di Warung:{" "}
                        <strong className="text-clay-mintDark">
                          {formatRupiah(directProfit)}
                        </strong>
                      </p>
                    </div>
                  </div>

                  {/* Grid 4 Sumber Penjualan */}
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
                          className={`rounded-2xl border p-4 tabular-nums ${
                            isThin
                              ? "border-clay-coral/35 bg-clay-coralSoft/35"
                              : isBestOnline
                              ? "border-clay-mint/40 bg-clay-mintSoft/40"
                              : "border-slate-200/80 bg-[#F7F9FE]"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-sm font-extrabold text-clay-ink">
                              {ch.label}
                            </span>
                            {isBestOnline && (
                              <span className="rounded-full bg-emerald-600 px-2.5 py-0.5 text-xs font-bold text-white">
                                Terbaik
                              </span>
                            )}
                            {isThin && (
                              <span className="rounded-full bg-rose-600 px-2.5 py-0.5 text-xs font-bold text-white">
                                Tipis
                              </span>
                            )}
                          </div>

                          <div className="mt-3 space-y-1.5 text-xs sm:text-sm">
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
                            <div className="flex justify-between border-t border-slate-200/70 pt-2 text-sm font-extrabold sm:text-base">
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

                  {/* Baris Saran Harga Khusus Aplikasi */}
                  {suggestedAppPrice > weakestApp.price && (
                    <div className="mt-4 flex flex-col justify-between gap-3 rounded-2xl border border-clay-indigo/20 bg-[#F6F7FF] p-4 sm:flex-row sm:items-center">
                      <div className="flex items-start gap-2.5 text-xs sm:text-sm">
                        <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-clay-indigo" />
                        <p className="font-semibold text-clay-ink tabular-nums">
                          <strong>Saran Harga {weakestApp.label}:</strong>{" "}
                          Naikkan dari {formatRupiah(weakestApp.price)} ke{" "}
                          <strong className="text-clay-indigo">
                            {formatRupiah(suggestedAppPrice)}
                          </strong>{" "}
                          supaya untung bersihnya setara makan di warung ({formatRupiah(
                            directProfit
                          )}/porsi).
                        </p>
                      </div>

                      <ClickSpark sparkColor="#6C63FF">
                        <button
                          type="button"
                          onClick={() =>
                            createAppPriceProposal(menu.id, weakestApp.key)
                          }
                          className="clay-button-primary min-h-[42px] shrink-0 px-4 py-2.5 text-xs sm:text-sm"
                        >
                          <Send className="h-4 w-4" />
                          Siapkan Perubahan Harga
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
                      menuQuote?.recipeCosts?.[selectedIngId] ??
                        Math.round(
                          convertToBaseUnit(
                            inputQty,
                            inputUnit,
                            ingMap.get(selectedIngId)?.unit || "gram",
                          ) * (ingMap.get(selectedIngId)?.pricePerUnit || 0),
                        ),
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
                          {formatRupiah(
                            menuQuote?.recipeCosts?.[r.ingredientId] ?? r.cost ?? 0,
                          )}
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

              <div className="flex items-center justify-between rounded-2xl bg-clay-mintSoft/70 p-3.5 text-sm font-extrabold tabular-nums">
                <span>Total Modal Bahan per Porsi:</span>
                <span className="text-base text-clay-mintDark">
                  {formatRupiah(menuQuote?.hpp ?? editingMenu.hpp ?? 0)}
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

      {/* Modal Ubah Bahan Baku (Selaras dengan Form Tambah Bahan) */}
      {priceModalIng && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-[2px]"
          onClick={() => setPriceModalIng(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-5 shadow-[0_28px_70px_-14px_rgba(15,23,42,0.32)] sm:p-6"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-[#1E3A5F]">
                Ubah Bahan Baku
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
              onSubmit={async (e) => {
                e.preventDefault();
                const mult = editIngForm.unit === "pcs" ? 1 : 1000;
                const perUnit = Number(editIngForm.packPrice) / mult;
                const updated = await updateIngredient(priceModalIng.id, {
                  name: editIngForm.name.trim(),
                  unit: editIngForm.unit,
                  pricePerUnit: perUnit,
                  supplier: editIngForm.supplier.trim(),
                  note: editIngForm.note.trim() || "Pembaruan data bahan",
                });
                if (updated) setPriceModalIng(null);
              }}
              className="mt-4 space-y-3.5"
            >
              <div>
                <label className="mb-1 block text-xs font-bold text-clay-ink">
                  Nama Bahan Baku
                </label>
                <input
                  type="text"
                  required
                  value={editIngForm.name}
                  onChange={(e) =>
                    setEditIngForm({ ...editIngForm, name: e.target.value })
                  }
                  placeholder="Contoh: Daging Ayam Fillet"
                  className="clay-inset w-full px-3.5 py-2.5 text-sm font-semibold"
                />
              </div>

              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-bold text-clay-ink">
                    Satuan Dasar Resep
                  </label>
                  <select
                    value={editIngForm.unit}
                    onChange={(e) =>
                      setEditIngForm({ ...editIngForm, unit: e.target.value })
                    }
                    className="clay-inset w-full px-3.5 py-2.5 text-sm font-semibold"
                  >
                    <option value="gram">gram (beli per kg)</option>
                    <option value="ml">ml (beli per liter)</option>
                    <option value="pcs">pcs (satuan)</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold text-clay-ink">
                    Harga per{" "}
                    {editIngForm.unit === "pcs"
                      ? "1 pcs"
                      : editIngForm.unit === "ml"
                      ? "1 Liter"
                      : "1 Kg"}{" "}
                    (Rp)
                  </label>
                  <input
                    type="number"
                    required
                    min="100"
                    value={editIngForm.packPrice}
                    onChange={(e) =>
                      setEditIngForm({
                        ...editIngForm,
                        packPrice: e.target.value,
                      })
                    }
                    className="clay-inset w-full px-3.5 py-2.5 text-sm font-bold tabular-nums"
                  />
                </div>
              </div>

              <p className="text-xs font-semibold text-[#0D9488] tabular-nums">
                Setara{" "}
                {formatRupiah(
                  Number(editIngForm.packPrice || 0) /
                    (editIngForm.unit === "pcs" ? 1 : 1000)
                )}
                /{editIngForm.unit}
              </p>

              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-bold text-clay-ink">
                    Langganan / Pemasok
                  </label>
                  <input
                    type="text"
                    value={editIngForm.supplier}
                    onChange={(e) =>
                      setEditIngForm({
                        ...editIngForm,
                        supplier: e.target.value,
                      })
                    }
                    placeholder="Contoh: Pasar Pagi"
                    className="clay-inset w-full px-3.5 py-2.5 text-sm font-medium"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold text-clay-ink">
                    Catatan Perubahan (Opsional)
                  </label>
                  <input
                    type="text"
                    value={editIngForm.note}
                    onChange={(e) =>
                      setEditIngForm({ ...editIngForm, note: e.target.value })
                    }
                    placeholder="Contoh: Harga pasar terbaru"
                    className="clay-inset w-full px-3.5 py-2.5 text-sm font-medium"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setPriceModalIng(null)}
                  className="clay-button-secondary px-4 py-2 text-xs font-bold"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="clay-button-primary px-5 py-2 text-xs font-bold"
                >
                  Simpan Perubahan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
