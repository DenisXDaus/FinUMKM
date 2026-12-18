import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export type Store = {
  menus: any[];
  transactions: any[];
  ingredients: any[];
  proposals: any[];
};

const here = path.dirname(fileURLToPath(import.meta.url));
export const storePath = path.resolve(here, "../data/store.json");

const seed: Store = {
  menus: [
    { id: "menu-nasgor", name: "Nasi Goreng Spesial", category: "Makanan Utama", basePrice: 22000, appPrices: { GOFOOD: 22000, GRABFOOD: 25000, SHOPEEFOOD: 25000 }, recipe: [] },
    { id: "menu-geprek", name: "Ayam Geprek Sambal Matah", category: "Makanan Utama", basePrice: 24000, appPrices: { GOFOOD: 28500, GRABFOOD: 27500, SHOPEEFOOD: 27500 }, recipe: [] },
    { id: "menu-esteh", name: "Es Teh Manis", category: "Minuman", basePrice: 6000, appPrices: { GOFOOD: 6000, GRABFOOD: 7500, SHOPEEFOOD: 7500 }, recipe: [] }
  ],
  transactions: [],
  ingredients: [
    { id: "ing-telur", name: "Telur Ayam Negeri", unit: "gram", pricePerUnit: 34, supplier: "Agen Telur Pasar Kemiri" },
    { id: "ing-beras", name: "Beras Pulen Setra Ramos", unit: "gram", pricePerUnit: 15, supplier: "Toko Beras Makmur" }
  ],
  proposals: []
};

export function readStore(): Store {
  if (!fs.existsSync(storePath)) {
    fs.mkdirSync(path.dirname(storePath), { recursive: true });
    fs.writeFileSync(storePath, JSON.stringify(seed, null, 2));
  }
  return JSON.parse(fs.readFileSync(storePath, "utf8"));
}

export function writeStore(store: Store) {
  fs.mkdirSync(path.dirname(storePath), { recursive: true });
  fs.writeFileSync(storePath, JSON.stringify(store, null, 2));
}

export function makeId(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}
