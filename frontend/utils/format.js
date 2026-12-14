/**
 * Utilitas format Rupiah bulat (tanpa desimal), tanggal Indonesia, dan perhitungan HPP/komisi.
 */

export function formatRupiah(value, withPrefix = true) {
  const num = Math.round(Number(value) || 0);
  const isNegative = num < 0;
  const formatted = Math.abs(num)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  if (!withPrefix) {
    return isNegative ? `-${formatted}` : formatted;
  }
  return isNegative ? `-Rp${formatted}` : `Rp${formatted}`;
}

export function formatTanggalIndo(dateStr) {
  if (!dateStr) return "-";
  const months = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "Mei",
    "Jun",
    "Jul",
    "Agu",
    "Sep",
    "Okt",
    "Nov",
    "Des",
  ];
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  return `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
}

export function formatWaktuCetakWIB(date = new Date()) {
  const months = [
    "Januari",
    "Februari",
    "Maret",
    "April",
    "Mei",
    "Juni",
    "Juli",
    "Agustus",
    "September",
    "Oktober",
    "November",
    "Desember",
  ];
  const pad = (n) => String(n).padStart(2, "0");
  return `${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear()}, ${pad(
    date.getHours()
  )}:${pad(date.getMinutes())} WIB`;
}

/**
 * Konversi satuan beli/input resep ke satuan dasar bahan (gram / ml / pcs)
 */
export function convertToBaseUnit(qty, inputUnit, baseUnit) {
  const amount = Number(qty) || 0;
  if (inputUnit === baseUnit) return amount;
  if (inputUnit === "kg" && baseUnit === "gram") return amount * 1000;
  if (inputUnit === "ons" && baseUnit === "gram") return amount * 100;
  if (inputUnit === "liter" && baseUnit === "ml") return amount * 1000;
  if (inputUnit === "lusin" && baseUnit === "pcs") return amount * 12;
  return amount;
}

/**
 * Hitung Modal Bahan (HPP) satu porsi menu dari daftar bahan
 */
export function hitungHppMenu(recipeItems = [], ingredients = []) {
  const ingMap = new Map(ingredients.map((i) => [i.id, i]));
  return Math.round(
    recipeItems.reduce((acc, item) => {
      const ing = ingMap.get(item.ingredientId);
      if (!ing) return acc;
      return acc + (Number(item.qtyBase) || 0) * (Number(ing.pricePerUnit) || 0);
    }, 0)
  );
}

/**
 * Hitung potongan komisi aplikasi berdasarkan preset profil usaha
 * GoFood default: 20% + Rp1.000 per pesanan/porsi simulasi
 */
export function hitungPotonganKanal(grossAmount, channel, presets, orderCount = 1) {
  const gross = Math.round(Number(grossAmount) || 0);
  if (!channel || channel === "LANGSUNG" || gross <= 0) return 0;
  const key = channel.toUpperCase();
  const preset = presets?.[key];
  if (!preset) return 0;
  const pctCut = Math.round((gross * (Number(preset.percent) || 0)) / 100);
  const fixedCut = Math.round((Number(preset.fixedFee) || 0) * Math.max(1, orderCount));
  return Math.min(gross, pctCut + fixedCut);
}
