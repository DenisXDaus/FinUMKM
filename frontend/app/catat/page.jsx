"use client";

import { useMemo, useState } from "react";
import {
  ArrowDownRight,
  ArrowUpRight,
  Check,
  Filter,
  Pencil,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { useFinance } from "@/context/FinanceContext";
import BlurText from "@/components/reactbits/BlurText";
import AnimatedList from "@/components/reactbits/AnimatedList";
import ClickSpark from "@/components/reactbits/ClickSpark";
import {
  formatRupiah,
  formatTanggalIndo,
  hitungPotonganKanal,
} from "@/utils/format";

const CHANNELS = ["LANGSUNG", "GOFOOD", "GRABFOOD", "SHOPEEFOOD"];

const QUICK_EXAMPLES = [
  "GoFood hari ini laku 15 nasi goreng, GrabFood 10, terus pesanan nasi kotak Bu Sari total 1 juta baru DP 500rb",
  "Beli telur 5 kg 170rb",
  "ShopeeFood sore laku 10 ayam geprek 270rb",
];

export default function CatatCepatPage() {
  const {
    profile,
    transactions,
    parseQuickNoteToDrafts,
    addTransaction,
    updateTransaction,
    deleteTransaction,
  } = useFinance();

  const [rawNote, setRawNote] = useState("");
  const [isParsing, setIsParsing] = useState(false);
  const [drafts, setDrafts] = useState([]);

  const [filterChannel, setFilterChannel] = useState("SEMUA");
  const [filterType, setFilterType] = useState("SEMUA");

  const [editingTrx, setEditingTrx] = useState(null);

  const handleAnalyzeNote = (customText) => {
    const textToUse = (customText ?? rawNote).trim();
    if (!textToUse) return;
    setIsParsing(true);
    setTimeout(() => {
      const parsed = parseQuickNoteToDrafts(textToUse);
      setDrafts(parsed);
      setIsParsing(false);
    }, 450);
  };

  const handleDraftChange = (draftId, field, value) => {
    setDrafts((prev) =>
      prev.map((d) => {
        if (d.draftId !== draftId) return d;
        const next = { ...d, [field]: value };

        const gross = Math.round(Number(next.grossAmount) || 0);
        if (field === "type") {
          if (value === "PENGELUARAN") {
            next.channel = "LANGSUNG";
            next.commissionCut = 0;
            next.netAmount = gross;
          } else {
            const cut = hitungPotonganKanal(
              gross,
              next.channel,
              profile.commissionPresets
            );
            next.commissionCut = cut;
            next.netAmount = Math.max(0, gross - cut);
          }
        } else if (field === "channel" || field === "grossAmount") {
          const cut =
            next.type === "PENGELUARAN"
              ? 0
              : hitungPotonganKanal(
                  gross,
                  next.channel,
                  profile.commissionPresets
                );
          next.grossAmount = gross;
          next.commissionCut = cut;
          next.netAmount =
            next.type === "PENGELUARAN" ? gross : Math.max(0, gross - cut);
        } else if (field === "commissionCut") {
          const cut = Math.min(gross, Math.max(0, Math.round(Number(value) || 0)));
          next.commissionCut = cut;
          next.netAmount =
            next.type === "PENGELUARAN" ? gross : Math.max(0, gross - cut);
        }

        return next;
      })
    );
  };

  const handleApproveDraft = (draft) => {
    addTransaction(draft);
    setDrafts((prev) => prev.filter((d) => d.draftId !== draft.draftId));
    if (drafts.length <= 1) {
      setRawNote("");
    }
  };

  const handleApproveAllDrafts = () => {
    drafts.forEach((d) => addTransaction(d));
    setDrafts([]);
    setRawNote("");
  };

  const filteredTransactions = useMemo(() => {
    return transactions.filter((t) => {
      const matchChannel =
        filterChannel === "SEMUA" || t.channel === filterChannel;
      const matchType = filterType === "SEMUA" || t.type === filterType;
      return matchChannel && matchType;
    });
  }, [transactions, filterChannel, filterType]);

  return (
    <div className="space-y-5">
      {/* Judul Halaman & Input Catat Cepat */}
      <section className="clay-card p-5">
        <h2 className="text-lg font-bold text-[#1E2438] sm:text-xl">
          Catat Cepat & Rekap Harian
        </h2>
        <p className="mt-0.5 text-xs font-medium text-[#6E7791]">
          Tempel catatan penjualan GoFood, GrabFood, ShopeeFood, uang DP pesanan, atau belanja bahan. Potongan komisi dihitung otomatis sebelum disimpan.
        </p>

        {/* Kotak Input Teks Bebas Clay Inset */}
        <div className="mt-4">
          <label
            htmlFor="quick-note-box"
            className="mb-1.5 block text-xs font-extrabold text-clay-ink"
          >
            Tulis / Tempel Rekap Harian Ibu di Sini
          </label>
          <textarea
            id="quick-note-box"
            rows={3}
            value={rawNote}
            onChange={(e) => setRawNote(e.target.value)}
            placeholder='Contoh: "GoFood hari ini laku 15 nasi goreng, GrabFood 10, terus pesanan nasi kotak Bu Sari total 1 juta baru DP 500rb"'
            className="clay-inset w-full p-3.5 text-xs font-semibold leading-relaxed text-clay-ink placeholder:text-clay-muted/70 sm:text-sm"
          />
        </div>

        {/* Chip Contoh Cepat */}
        <div className="mt-3">
          <span className="text-[11px] font-bold text-clay-muted">
            Klik contoh cepat untuk mencoba:
          </span>
          <div className="mt-1.5 flex flex-wrap gap-2">
            {QUICK_EXAMPLES.map((ex) => (
              <button
                key={ex}
                type="button"
                onClick={() => {
                  setRawNote(ex);
                  handleAnalyzeNote(ex);
                }}
                className="clay-pill bg-[#F2F4FC] py-1.5 text-left text-[11px] font-bold text-clay-indigoDark hover:bg-clay-indigoSoft"
              >
                “{ex}”
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
          <p className="text-[11px] font-semibold text-clay-muted">
            Preset komisi aktif: GoFood {profile.commissionPresets.GOFOOD.percent}% +{" "}
            {formatRupiah(profile.commissionPresets.GOFOOD.fixedFee)} • GrabFood{" "}
            {profile.commissionPresets.GRABFOOD.percent}% • ShopeeFood{" "}
            {profile.commissionPresets.SHOPEEFOOD.percent}%
          </p>
          <button
            type="button"
            disabled={!rawNote.trim() || isParsing}
            onClick={() => handleAnalyzeNote()}
            className="clay-button-primary px-5 py-2.5 text-xs sm:text-sm"
          >
            <Sparkles className="h-4 w-4" />
            {isParsing ? "Memecah Catatan..." : "Proses Catatan (HITL)"}
          </button>
        </div>
      </section>

      {/* Indikator Simulasi Parsing AI */}
      {isParsing && (
        <div className="clay-card flex items-center gap-3 p-4">
          <div className="flex gap-1.5">
            <span className="h-2.5 w-2.5 animate-bounce rounded-full bg-clay-indigo [animation-delay:-0.25s]" />
            <span className="h-2.5 w-2.5 animate-bounce rounded-full bg-clay-indigo [animation-delay:-0.12s]" />
            <span className="h-2.5 w-2.5 animate-bounce rounded-full bg-clay-indigo" />
          </div>
          <span className="text-xs font-extrabold text-clay-ink">
            AI sedang memilah kanal penjualan, menghitung komisi aplikasi, dan mengecek sisa DP...
          </span>
        </div>
      )}

      {/* Kartu Konfirmasi HITL sebelum Setujui & Simpan */}
      {drafts.length > 0 && (
        <section className="clay-card border-2 border-clay-indigo/20 p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="rounded-full bg-clay-amberSoft px-2.5 py-0.5 text-[10px] font-extrabold text-clay-amberDark">
                PERLU DICEK PEMILIK USAHA (HITL)
              </span>
              <h2 className="mt-1 text-base font-extrabold text-clay-ink">
                Konfirmasi {drafts.length} Draf Transaksi Sebelum Disimpan
              </h2>
            </div>

            {drafts.length > 1 && (
              <ClickSpark sparkColor="#22C55E">
                <button
                  type="button"
                  onClick={handleApproveAllDrafts}
                  className="clay-button-mint px-4 py-2 text-xs"
                >
                  <Check className="h-4 w-4" />
                  Setujui & Simpan Semua ({drafts.length})
                </button>
              </ClickSpark>
            )}
          </div>

          <div className="mt-4 space-y-3.5">
            {drafts.map((draft) => (
              <div
                key={draft.draftId}
                className="clay-card-sm bg-[#F8F9FF] p-4"
              >
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-[11px] font-bold text-clay-muted">
                      Keterangan Transaksi
                    </label>
                    <input
                      type="text"
                      value={draft.title}
                      onChange={(e) =>
                        handleDraftChange(draft.draftId, "title", e.target.value)
                      }
                      className="clay-inset w-full px-3 py-2 text-xs font-bold text-clay-ink"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-[11px] font-bold text-clay-muted">
                      Jenis Transaksi
                    </label>
                    <select
                      value={draft.type}
                      onChange={(e) =>
                        handleDraftChange(draft.draftId, "type", e.target.value)
                      }
                      className="clay-inset w-full px-3 py-2 text-xs font-bold text-clay-ink"
                    >
                      <option value="PEMASUKAN">PEMASUKAN</option>
                      <option value="PENGELUARAN">PENGELUARAN</option>
                    </select>
                  </div>

                  <div>
                    <label className="mb-1 block text-[11px] font-bold text-clay-muted">
                      Kanal Penjualan
                    </label>
                    <select
                      value={draft.channel}
                      disabled={draft.type === "PENGELUARAN"}
                      onChange={(e) =>
                        handleDraftChange(
                          draft.draftId,
                          "channel",
                          e.target.value
                        )
                      }
                      className="clay-inset w-full px-3 py-2 text-xs font-bold text-clay-ink disabled:opacity-60"
                    >
                      {CHANNELS.map((ch) => (
                        <option key={ch} value={ch}>
                          {ch}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1 block text-[11px] font-bold text-clay-muted">
                      Nominal Kotor (Rp)
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="500"
                      value={draft.grossAmount}
                      onChange={(e) =>
                        handleDraftChange(
                          draft.draftId,
                          "grossAmount",
                          e.target.value
                        )
                      }
                      className="clay-inset w-full px-3 py-2 text-xs font-extrabold tabular-nums text-clay-ink"
                    />
                  </div>
                </div>

                {/* Ringkasan Potongan Komisi Otomatis & Uang Bersih */}
                <div className="mt-3 flex flex-col justify-between gap-3 rounded-2xl border border-white/10 bg-slate-900/55 p-3 sm:flex-row sm:items-center">
                  <div className="flex flex-wrap items-center gap-4 text-xs tabular-nums">
                    <div>
                      <span className="block text-[10px] font-bold text-clay-muted">
                        Potongan Komisi (Bisa Diedit)
                      </span>
                      <input
                        type="number"
                        min="0"
                        disabled={draft.type === "PENGELUARAN"}
                        value={draft.commissionCut}
                        onChange={(e) =>
                          handleDraftChange(
                            draft.draftId,
                            "commissionCut",
                            e.target.value
                          )
                        }
                        className="clay-inset mt-0.5 w-32 px-2.5 py-1 text-xs font-extrabold text-clay-amberDark disabled:opacity-50"
                      />
                    </div>

                    <div>
                      <span className="block text-[10px] font-bold text-clay-muted">
                        {draft.type === "PENGELUARAN"
                          ? "Uang Keluar"
                          : "Uang Bersih Diterima"}
                      </span>
                      <span
                        className={`text-base font-extrabold ${
                          draft.type === "PENGELUARAN"
                            ? "text-clay-coralDark"
                            : "text-clay-mintDark"
                        }`}
                      >
                        {formatRupiah(draft.netAmount)}
                      </span>
                    </div>

                    {draft.newReceivable && (
                      <span className="rounded-xl bg-clay-amberSoft px-2.5 py-1 text-[11px] font-bold text-clay-amberDark">
                        + Otomatis catat sisa Belum Lunas{" "}
                        {formatRupiah(draft.newReceivable.remainingAmount)} ke Tagihan
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2 self-end sm:self-center">
                    <button
                      type="button"
                      onClick={() =>
                        setDrafts((prev) =>
                          prev.filter((x) => x.draftId !== draft.draftId)
                        )
                      }
                      className="clay-button-secondary px-3 py-2 text-xs text-clay-coralDark"
                    >
                      Buang
                    </button>
                    <ClickSpark sparkColor="#22C55E">
                      <button
                        type="button"
                        onClick={() => handleApproveDraft(draft)}
                        className="clay-button-mint px-4 py-2 text-xs"
                      >
                        <Check className="h-4 w-4" />
                        Setujui & Simpan
                      </button>
                    </ClickSpark>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Daftar Riwayat Transaksi + Filter Kanal & Jenis */}
      <section className="clay-card p-5">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-base font-extrabold text-clay-ink">
              Riwayat Transaksi ({filteredTransactions.length})
            </h2>
            <p className="text-xs font-medium text-clay-muted">
              Saring catatan berdasarkan kanal aplikasi atau jenis uang masuk/keluar
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1.5">
              <Filter className="h-3.5 w-3.5 text-clay-muted" />
              <select
                aria-label="Filter Kanal"
                value={filterChannel}
                onChange={(e) => setFilterChannel(e.target.value)}
                className="clay-inset px-3 py-1.5 text-xs font-bold text-clay-ink"
              >
                <option value="SEMUA">Semua Kanal</option>
                {CHANNELS.map((ch) => (
                  <option key={ch} value={ch}>
                    {ch}
                  </option>
                ))}
              </select>
            </div>

            <select
              aria-label="Filter Jenis Transaksi"
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="clay-inset px-3 py-1.5 text-xs font-bold text-clay-ink"
            >
              <option value="SEMUA">Semua Jenis</option>
              <option value="PEMASUKAN">Pemasukan</option>
              <option value="PENGELUARAN">Pengeluaran</option>
            </select>
          </div>
        </div>

        <div className="mt-4">
          <AnimatedList
            items={filteredTransactions}
            keyExtractor={(item) => item.id}
            emptyState={
              <div className="clay-inset p-6 text-center text-xs font-bold text-clay-muted">
                Tidak ada transaksi yang cocok dengan filter ini.
              </div>
            }
            renderItem={(trx) => (
              <div className="clay-card-sm flex flex-col justify-between gap-3 p-3.5 sm:flex-row sm:items-center">
                <div className="flex min-w-0 items-start gap-3">
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl ${
                      trx.type === "PEMASUKAN"
                        ? "bg-clay-mintSoft text-clay-mintDark"
                        : "bg-clay-coralSoft text-clay-coral"
                    }`}
                  >
                    {trx.type === "PEMASUKAN" ? (
                      <ArrowUpRight className="h-5 w-5" />
                    ) : (
                      <ArrowDownRight className="h-5 w-5" />
                    )}
                  </div>

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <h3 className="text-xs font-extrabold text-clay-ink sm:text-sm">
                        {trx.title}
                      </h3>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                          trx.channel === "LANGSUNG"
                            ? "bg-slate-100 text-clay-muted"
                            : "bg-clay-indigoSoft text-clay-indigo"
                        }`}
                      >
                        {trx.channel}
                      </span>
                    </div>
                    <p className="mt-0.5 text-[11px] font-medium text-clay-muted">
                      {formatTanggalIndo(trx.date)}
                      {trx.notes ? ` • ${trx.notes}` : ""}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 sm:justify-end">
                  <div className="text-left tabular-nums sm:text-right">
                    <p
                      className={`text-sm font-extrabold ${
                        trx.type === "PEMASUKAN"
                          ? "text-clay-mintDark"
                          : "text-clay-coralDark"
                      }`}
                    >
                      {trx.type === "PEMASUKAN" ? "+" : "-"}
                      {formatRupiah(trx.netAmount)}
                    </p>
                    {trx.commissionCut > 0 && (
                      <p className="text-[10px] font-bold text-clay-amberDark">
                        Kotor {formatRupiah(trx.grossAmount)} • Potongan{" "}
                        {formatRupiah(trx.commissionCut)}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setEditingTrx({ ...trx })}
                      aria-label={`Ubah ${trx.title}`}
                      className="clay-button-secondary px-2.5 py-1.5 text-xs"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      Ubah
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteTransaction(trx.id)}
                      aria-label={`Hapus ${trx.title}`}
                      className="clay-button-secondary px-2.5 py-1.5 text-xs text-clay-coralDark"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Hapus
                    </button>
                  </div>
                </div>
              </div>
            )}
          />
        </div>
      </section>

      {/* Modal Ubah Transaksi */}
      {editingTrx && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-clay-ink/30 p-4 backdrop-blur-[2px]">
          <div className="clay-card w-full max-w-md p-5">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-clay-ink">
                Ubah Catatan Transaksi
              </h3>
              <button
                type="button"
                onClick={() => setEditingTrx(null)}
                className="clay-button-secondary h-8 w-8 rounded-xl p-0"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                updateTransaction(editingTrx.id, editingTrx);
                setEditingTrx(null);
              }}
              className="mt-4 space-y-3"
            >
              <div>
                <label className="mb-1 block text-xs font-bold text-clay-muted">
                  Keterangan
                </label>
                <input
                  type="text"
                  required
                  value={editingTrx.title}
                  onChange={(e) =>
                    setEditingTrx({ ...editingTrx, title: e.target.value })
                  }
                  className="clay-inset w-full px-3 py-2 text-xs font-bold text-clay-ink"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-bold text-clay-muted">
                    Jenis
                  </label>
                  <select
                    value={editingTrx.type}
                    onChange={(e) => {
                      const nextType = e.target.value;
                      setEditingTrx({
                        ...editingTrx,
                        type: nextType,
                        channel:
                          nextType === "PENGELUARAN"
                            ? "LANGSUNG"
                            : editingTrx.channel,
                        commissionCut:
                          nextType === "PENGELUARAN"
                            ? 0
                            : editingTrx.commissionCut,
                      });
                    }}
                    className="clay-inset w-full px-3 py-2 text-xs font-bold text-clay-ink"
                  >
                    <option value="PEMASUKAN">PEMASUKAN</option>
                    <option value="PENGELUARAN">PENGELUARAN</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold text-clay-muted">
                    Kanal
                  </label>
                  <select
                    value={editingTrx.channel}
                    disabled={editingTrx.type === "PENGELUARAN"}
                    onChange={(e) => {
                      const ch = e.target.value;
                      const cut = hitungPotonganKanal(
                        editingTrx.grossAmount,
                        ch,
                        profile.commissionPresets
                      );
                      setEditingTrx({
                        ...editingTrx,
                        channel: ch,
                        commissionCut: cut,
                      });
                    }}
                    className="clay-inset w-full px-3 py-2 text-xs font-bold text-clay-ink"
                  >
                    {CHANNELS.map((ch) => (
                      <option key={ch} value={ch}>
                        {ch}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-bold text-clay-muted">
                    Nominal Kotor (Rp)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={editingTrx.grossAmount}
                    onChange={(e) => {
                      const gross = Number(e.target.value) || 0;
                      const cut =
                        editingTrx.type === "PENGELUARAN"
                          ? 0
                          : hitungPotonganKanal(
                              gross,
                              editingTrx.channel,
                              profile.commissionPresets
                            );
                      setEditingTrx({
                        ...editingTrx,
                        grossAmount: gross,
                        commissionCut: cut,
                      });
                    }}
                    className="clay-inset w-full px-3 py-2 text-xs font-extrabold tabular-nums text-clay-ink"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold text-clay-muted">
                    Potongan Komisi (Rp)
                  </label>
                  <input
                    type="number"
                    min="0"
                    disabled={editingTrx.type === "PENGELUARAN"}
                    value={editingTrx.commissionCut}
                    onChange={(e) =>
                      setEditingTrx({
                        ...editingTrx,
                        commissionCut: Number(e.target.value) || 0,
                      })
                    }
                    className="clay-inset w-full px-3 py-2 text-xs font-extrabold tabular-nums text-clay-amberDark"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingTrx(null)}
                  className="clay-button-secondary px-4 py-2 text-xs"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="clay-button-primary px-4 py-2 text-xs"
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
