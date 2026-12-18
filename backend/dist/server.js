import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { makeId, readStore, writeStore } from "./store.js";
const backendDir = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(backendDir, "../../.env") });
dotenv.config();
const app = express();
const port = Number(process.env.PORT || 4000);
app.use(cors({ origin: process.env.CORS_ORIGIN?.split(",") || "http://localhost:3000" }));
app.use(express.json({ limit: "1mb" }));
const rupiah = (value) => new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(value);
function findByName(items, name) {
    const normalized = name.toLowerCase();
    return items.find((item) => item.name?.toLowerCase().includes(normalized));
}
function parseCrudIntent(message) {
    const text = message.trim();
    const lower = text.toLowerCase();
    if (/\b(hapus|delete|remove)\b/.test(lower)) {
        const menuName = text.replace(/.*?(hapus|delete|remove)\s+(menu\s*)?/i, "").replace(/[.!]$/, "").trim();
        if (menuName)
            return { action: "DELETE", entity: "menu", matchName: menuName };
    }
    const updatePrice = lower.match(/(?:harga|jual)\s+(?:menu\s+)?(.+?)\s+(?:jadi|menjadi|ke)\s+(\d[\d.]*)/);
    if (updatePrice) {
        return { action: "UPDATE", entity: "menu", matchName: updatePrice[1].replace(/menu\s*/, "").trim(), payload: { basePrice: Number(updatePrice[2].replace(/\D/g, "")) } };
    }
    const addMenu = lower.match(/(?:tambah|buat|tambahkan|add)\s+(?:menu\s+)?(.+?)\s+(?:harga|seharga)\s+(\d[\d.]*)/);
    if (addMenu) {
        return { action: "CREATE", entity: "menu", payload: { name: addMenu[1].trim(), basePrice: Number(addMenu[2].replace(/\D/g, "")), category: "Menu Baru", appPrices: { GOFOOD: 0, GRABFOOD: 0, SHOPEEFOOD: 0 }, recipe: [] } };
    }
    const amount = lower.match(/(\d[\d.]*)\s*(?:rb|ribu|rupiah)?/);
    if (/(tambah|catat|beli|add|record)/.test(lower) && (lower.includes("transaksi") || lower.includes("beli") || amount)) {
        const grossAmount = amount ? Number(amount[1].replace(/\D/g, "")) * (lower.includes("rb") || lower.includes("ribu") ? 1000 : 1) : 0;
        const expense = lower.includes("beli") || lower.includes("pengeluaran");
        return { action: "CREATE", entity: "transaction", payload: { title: text, type: expense ? "PENGELUARAN" : "PEMASUKAN", channel: "LANGSUNG", grossAmount, commissionCut: 0, netAmount: grossAmount, date: new Date().toISOString().slice(0, 10), notes: "Dibuat melalui AI Copilot" } };
    }
    return null;
}
async function generateGeminiReply(message) {
    const key = process.env.GEMINI_API_KEY;
    if (!key)
        return null;
    const model = process.env.GEMINI_MODEL || "gemini-2.0-flash";
    const store = readStore();
    const prompt = `Kamu adalah AI Copilot FinUMKM untuk warung kuliner Indonesia.
Jawab ringkas dalam Bahasa Indonesia yang ramah, jelas, dan aman.
Saat pengguna meminta tambah, ubah, atau hapus data UMKM, jangan menyatakan aksi sudah dilakukan.
Buat hanya usulan perubahan. Data saat ini: ${JSON.stringify({ menus: store.menus, transactions: store.transactions, ingredients: store.ingredients })}.
Balas dalam JSON dengan format {"reply":"..."} atau {"reply":"...","proposal":{"action":"CREATE|UPDATE|DELETE","entity":"menu|transaction|ingredient","matchName":"opsional","payload":{}}}.
Pesan pengguna: ${message}`;
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(key)}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: AbortSignal.timeout(12_000),
        body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }], generationConfig: { temperature: 0.2, responseMimeType: "application/json" } })
    });
    if (!response.ok) {
        const detail = await response.text();
        throw new Error(`Gemini API gagal (${response.status}): ${detail.slice(0, 300)}`);
    }
    const result = await response.json();
    const text = result.candidates?.[0]?.content?.parts?.map((part) => part.text).join("") || "{}";
    return JSON.parse(text.replace(/^```json\s*/i, "").replace(/\s*```$/, ""));
}
app.get("/api/health", (_req, res) => res.json({ ok: true }));
app.get("/api/menus", (_req, res) => res.json(readStore().menus));
app.get("/api/transactions", (_req, res) => res.json(readStore().transactions));
app.post("/api/chat", async (req, res) => {
    const message = String(req.body?.message || "").trim();
    if (!message)
        return res.status(400).json({ error: "Pesan chatbot wajib diisi." });
    try {
        let aiResult = null;
        try {
            aiResult = await generateGeminiReply(message);
        }
        catch (error) {
            aiResult = { reply: `Maaf, AI belum dapat terhubung: ${error.message}` };
        }
        const fallbackIntent = aiResult?.proposal ? aiResult.proposal : parseCrudIntent(message);
        if (!fallbackIntent) {
            return res.json({ reply: aiResult?.reply || "Silakan jelaskan data UMKM yang ingin Anda lihat atau ubah.", proposal: null });
        }
        const store = readStore();
        const action = fallbackIntent.action || "UPDATE";
        const entity = fallbackIntent.entity || "menu";
        const payload = fallbackIntent.payload || {};
        const matchName = fallbackIntent.matchName || payload.name;
        let targetName = payload.name || matchName;
        if (!targetName && action !== "CREATE")
            targetName = "data yang dipilih";
        const proposal = {
            id: makeId("proposal"),
            status: "MENUNGGU",
            action,
            entity,
            matchName,
            payload,
            title: `${action === "CREATE" ? "Tambah" : action === "UPDATE" ? "Ubah" : "Hapus"} ${entity === "menu" ? "Menu" : entity === "transaction" ? "Transaksi" : "Bahan Baku"}`,
            beforeText: action === "CREATE" ? "Belum ada" : targetName,
            afterText: action === "DELETE" ? `Hapus ${targetName}` : action === "CREATE" ? (payload.name || payload.title || "Data baru") : JSON.stringify(payload),
            createdAt: new Date().toISOString()
        };
        store.proposals.unshift(proposal);
        writeStore(store);
        return res.json({
            reply: aiResult?.reply || `Saya menyiapkan usulan ${proposal.title}. Setujui untuk menerapkan perubahan.`,
            proposal: { kind: "CRUD_MUTATION", proposalId: proposal.id, ...proposal, status: "MENUNGGU" }
        });
    }
    catch (error) {
        return res.status(500).json({ error: "Gagal memproses pesan chatbot.", detail: error.message });
    }
});
app.post("/api/chat/approval/:proposalId", (req, res) => {
    const decision = String(req.body?.decision || "").toUpperCase();
    if (!["DISETUJUI", "DITOLAK"].includes(decision))
        return res.status(400).json({ error: "Keputusan harus DISETUJUI atau DITOLAK." });
    const store = readStore();
    const proposal = store.proposals.find((item) => item.id === req.params.proposalId);
    if (!proposal)
        return res.status(404).json({ error: "Usulan tidak ditemukan." });
    if (proposal.status !== "MENUNGGU")
        return res.status(409).json({ error: "Usulan sudah diproses." });
    proposal.status = decision;
    if (decision === "DISETUJUI") {
        const collection = proposal.entity === "menu" ? "menus" : proposal.entity === "transaction" ? "transactions" : "ingredients";
        if (proposal.action === "CREATE") {
            store[collection].push({ id: makeId(proposal.entity), ...proposal.payload });
        }
        else if (proposal.action === "UPDATE") {
            const target = findByName(store[collection], proposal.matchName || "");
            if (target)
                Object.assign(target, proposal.payload);
        }
        else if (proposal.action === "DELETE") {
            const target = findByName(store[collection], proposal.matchName || "");
            if (target) {
                store[collection] = store[collection].filter((item) => item.id !== target.id);
            }
        }
    }
    writeStore(store);
    return res.json({ ok: true, proposal, store: { menus: store.menus, transactions: store.transactions, ingredients: store.ingredients } });
});
app.use((error, _req, res, _next) => {
    console.error(error);
    res.status(500).json({ error: "Terjadi kesalahan pada backend." });
});
app.listen(port, () => console.log(`FinUMKM backend berjalan di http://localhost:${port}`));
