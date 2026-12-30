"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  Pencil,
  Plus,
  Receipt,
  Trash2,
  TrendingUp,
  X,
} from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useFinance } from "@/context/FinanceContext";
import BlurText from "@/components/reactbits/BlurText";
import SpotlightCard from "@/components/reactbits/SpotlightCard";
import { formatRupiah } from "@/utils/format";

export default function PrediksiKasPage() {
  const {
    kpis,
    cashProjection30Days,
    recurringExpenses,
    saveRecurringExpense,
    deleteRecurringExpense,
    receivables,
  } = useFinance();

  const [chartMounted, setChartMounted] = useState(false);
  const [editingExpense, setEditingExpense] = useState(null);

  useEffect(() => {
    setChartMounted(true);
  }, []);

  const { days, firstDeficit, worstDeficit, dailyOperatingNet } =
    cashProjection30Days;

  const unpaidReceivables = receivables.filter((r) => r.status !== "LUNAS");
  const unpaidTotal = unpaidReceivables.reduce(
    (sum, r) => sum + r.remainingAmount,
    0
  );

  const totalMonthlyRoutine = recurringExpenses.reduce(
    (sum, item) => sum + (Number(item.amount) || 0),
    0
  );

  const openExpenseModal = (item = null) => {
    if (item) {
      setEditingExpense({ ...item });
    } else {
      setEditingExpense({
        id: "",
        name: "",
        category: "Operasional Dapur",
        amount: 300000,
        dueDay: 18,
        notes: "",
      });
    }
  };

  return (
    <div className="space-y-5">
      {/* Header Halaman */}
      <div className="px-0.5">
        <h2 className="text-lg font-bold text-[#1E2438] sm:text-xl">
          Perkiraan Uang Kas 30 Hari ke Depan
        </h2>
        <p className="mt-1 text-sm font-medium text-[#6E7791]">
          Melihat apakah uang kas cukup untuk membayar sewa tempat, gaji, listrik, dan biaya bulanan lainnya.
        </p>
      </div>

      {/* Banner Peringatan bila Kas Diperkirakan Kurang */}
      {firstDeficit ? (
        <section className="clay-alert-warm p-5">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
            <div className="flex items-start gap-3">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#D97706]" />
              <div>
                <h3 className="text-sm font-bold text-amber-950 tabular-nums sm:text-base">
                  Pada {firstDeficit.dateLabel}, uang kas diperkirakan kurang{" "}
                  <span className="font-extrabold text-red-700">
                    {formatRupiah(Math.abs(firstDeficit.saldo))}
                  </span>{" "}
                  untuk bayar {(firstDeficit.dueNames.join(", ") || "biaya rutin").toLowerCase()}
                </h3>
                <p className="mt-1 text-xs font-semibold text-amber-900 tabular-nums sm:text-sm">
                  Titik terendah pada {worstDeficit.dateLabel}:{" "}
                  {formatRupiah(worstDeficit.saldo)}. Pesanan pelanggan yang belum lunas ({formatRupiah(unpaidTotal)}) bisa membantu menutup kekurangan ini.
                </p>
              </div>
            </div>

            <Link
              href="/catat?tab=tagihan"
              className="clay-button-secondary min-h-[44px] shrink-0 rounded-full px-4 py-2.5 text-xs font-bold text-[#1E3A5F] sm:text-sm"
            >
              <Receipt className="h-4 w-4 text-[#1E3A5F]" />
              <span>
                Tagih Pesanan Belum Lunas ({formatRupiah(unpaidTotal)})
              </span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>
      ) : (
        <section className="clay-card border-2 border-clay-mint/35 bg-gradient-to-r from-white to-clay-mintSoft/55 p-5">
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-clay-mint text-white">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-clay-ink">
                Alhamdulillah! Perkiraan Uang Kas 30 Hari Aman
              </h2>
              <p className="text-sm font-medium text-clay-muted tabular-nums">
                Uang kas saat ini ({formatRupiah(kpis.currentCash)}) ditambah pemasukan harian cukup untuk membayar seluruh biaya bulanan.
              </p>
            </div>
          </div>
        </section>
      )}

      {/* Grafik Proyeksi Saldo Kas Harian 30 Hari (Recharts) */}
      <section className="clay-card p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-extrabold text-clay-ink">
              Grafik Proyeksi Saldo Kas Harian (30 Hari)
            </h2>
            <p className="text-xs font-medium text-clay-muted tabular-nums">
              Saldo awal: <strong>{formatRupiah(kpis.currentCash)}</strong> • Estimasi arus kas bersih harian:{" "}
              <strong className={dailyOperatingNet >= 0 ? "text-clay-mintDark" : "text-clay-coralDark"}>
              {formatRupiah(dailyOperatingNet)}/hari
              </strong>{" "}
              • Garis putus merah = batas kas Rp0
            </p>
          </div>
        </div>

        <div className="mt-4 h-72 w-full sm:h-80">
          {chartMounted ? (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={days}
                margin={{ top: 12, right: 14, left: 4, bottom: 4 }}
              >
                <defs>
                  <linearGradient id="projGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.34} />
                    <stop offset="70%" stopColor="#3B82F6" stopOpacity={0.07} />
                    <stop offset="98%" stopColor="#EF4444" stopOpacity={0.22} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 5" stroke="rgba(255,245,235,0.08)" vertical={false} />
                <XAxis
                  dataKey="dateLabel"
                  interval={2}
                  tick={{ fontSize: 11, fill: "#94A3B8", fontWeight: 500 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tickFormatter={(v) =>
                    `${v < 0 ? "-" : ""}${Math.abs(Math.round(v / 1000))}rb`
                  }
                  tick={{ fontSize: 11, fill: "#94A3B8", fontWeight: 500 }}
                  axisLine={false}
                  tickLine={false}
                  width={58}
                />
                <ReferenceLine
                  y={0}
                  stroke="#EF4444"
                  strokeWidth={1.8}
                  strokeDasharray="5 4"
                />
                <Tooltip
                  content={({ active, payload }) => {
                    if (!active || !payload || !payload.length) return null;
                    const pt = payload[0].payload;
                    return (
                      <div className="clay-card-sm border border-white/15 bg-stone-950/95 p-3 text-xs tabular-nums">
                        <p className="font-bold text-white">
                          {pt.dateLabel} (Hari ke-{pt.index})
                        </p>
                        <p
                          className={`mt-1 text-sm font-bold ${
                            pt.saldo < 0 ? "text-rose-400" : "text-blue-300"
                          }`}
                        >
                          Proyeksi Saldo: {formatRupiah(pt.saldo)}
                        </p>
                        {pt.dueNames.length > 0 && (
                          <p className="mt-1 rounded-lg bg-red-500/20 px-2 py-1 text-[11px] font-semibold text-red-300">
                            Jatuh tempo: {pt.dueNames.join(", ")} (-
                            {formatRupiah(pt.routineOut)})
                          </p>
                        )}
                      </div>
                    );
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="saldo"
                  stroke="#3B82F6"
                  strokeWidth={2.6}
                  fill="url(#projGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="clay-inset flex h-full items-center justify-center text-xs font-bold text-clay-muted">
              Menyiapkan grafik proyeksi 30 hari...
            </div>
          )}
        </div>
      </section>

      {/* Panel Daftar Biaya Rutin Bulanan */}
      <section className="clay-card p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-extrabold text-clay-ink sm:text-lg">
              Jadwal Biaya Rutin Bulanan ({recurringExpenses.length})
            </h2>
            <p className="text-xs font-medium text-clay-muted tabular-nums sm:text-sm">
              Total biaya rutin tiap bulan:{" "}
              <strong className="text-clay-ink">
                {formatRupiah(totalMonthlyRoutine)}
              </strong>
              . Ubah nominal atau tanggal jatuh tempo untuk langsung melihat perubahan grafik di atas.
            </p>
          </div>

          <button
            type="button"
            onClick={() => openExpenseModal(null)}
            className="clay-button-primary min-h-[42px] px-4 py-2.5 text-xs sm:text-sm"
          >
            <Plus className="h-4 w-4" />
            Tambah Biaya Rutin
          </button>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3.5 md:grid-cols-2">
          {recurringExpenses
            .slice()
            .sort((a, b) => a.dueDay - b.dueDay)
            .map((item) => (
              <SpotlightCard
                key={item.id}
                spotlightColor={
                  item.dueDay === 25
                    ? "rgba(244, 63, 94, 0.14)"
                    : "rgba(108, 99, 255, 0.12)"
                }
                className="p-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div className="flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-2xl bg-clay-indigoSoft text-clay-indigo tabular-nums">
                      <span className="text-[10px] font-extrabold uppercase leading-none">
                        TGL
                      </span>
                      <span className="text-base font-extrabold leading-tight">
                        {item.dueDay}
                      </span>
                    </div>

                    <div>
                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-bold text-clay-muted">
                        {item.category}
                      </span>
                      <h3 className="mt-1 text-base font-extrabold text-clay-ink">
                        {item.name}
                      </h3>
                      <p className="text-xs font-medium text-clay-muted">
                        {item.notes || `Jatuh tempo setiap tanggal ${item.dueDay}`}
                      </p>
                    </div>
                  </div>

                  <div className="text-right tabular-nums">
                    <p className="text-base font-extrabold text-clay-coralDark">
                      {formatRupiah(item.amount)}
                    </p>
                    <div className="mt-2 flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => openExpenseModal(item)}
                        className="clay-button-secondary min-h-[36px] px-3 py-1.5 text-xs"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        Ubah
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteRecurringExpense(item.id)}
                        aria-label={`Hapus ${item.name}`}
                        className="clay-button-secondary min-h-[36px] px-2.5 py-1.5 text-xs text-clay-coralDark"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </SpotlightCard>
            ))}
        </div>
      </section>

      {/* Modal Tambah / Edit Pengeluaran Rutin */}
      {editingExpense && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-clay-ink/30 p-4 backdrop-blur-[2px]">
          <div className="clay-card w-full max-w-md p-5">
            <div className="flex items-center justify-between">
              <h3 className="flex items-center gap-2 text-base font-extrabold text-clay-ink">
                <CalendarClock className="h-5 w-5 text-clay-indigo" />
                {editingExpense.id
                  ? "Ubah Pengeluaran Rutin"
                  : "Tambah Pengeluaran Rutin"}
              </h3>
              <button
                type="button"
                onClick={() => setEditingExpense(null)}
                className="clay-button-secondary h-8 w-8 rounded-xl p-0"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                saveRecurringExpense(editingExpense);
                setEditingExpense(null);
              }}
              className="mt-4 space-y-3"
            >
              <div>
                <label className="mb-1 block text-xs font-bold text-clay-muted">
                  Nama Pengeluaran Rutin
                </label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Sewa Tempat / Gaji / Listrik / Cicilan"
                  value={editingExpense.name}
                  onChange={(e) =>
                    setEditingExpense({
                      ...editingExpense,
                      name: e.target.value,
                    })
                  }
                  className="clay-inset w-full px-3 py-2 text-xs font-bold"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-bold text-clay-muted">
                    Kategori
                  </label>
                  <select
                    value={editingExpense.category}
                    onChange={(e) =>
                      setEditingExpense({
                        ...editingExpense,
                        category: e.target.value,
                      })
                    }
                    className="clay-inset w-full px-3 py-2 text-xs font-bold"
                  >
                    <option value="Sewa & Tempat">Sewa & Tempat</option>
                    <option value="Tenaga Kerja">Tenaga Kerja</option>
                    <option value="Operasional Dapur">Operasional Dapur</option>
                    <option value="Cicilan Alat">Cicilan Alat</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold text-clay-muted">
                    Tanggal Jatuh Tempo (1–31)
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="31"
                    required
                    value={editingExpense.dueDay}
                    onChange={(e) =>
                      setEditingExpense({
                        ...editingExpense,
                        dueDay: Number(e.target.value) || 1,
                      })
                    }
                    className="clay-inset w-full px-3 py-2 text-xs font-extrabold tabular-nums"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-clay-muted">
                  Nominal Bulanan (Rp)
                </label>
                <input
                  type="number"
                  min="10000"
                  step="10000"
                  required
                  value={editingExpense.amount}
                  onChange={(e) =>
                    setEditingExpense({
                      ...editingExpense,
                      amount: Number(e.target.value) || 0,
                    })
                  }
                  className="clay-inset w-full px-3 py-2 text-xs font-extrabold tabular-nums"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-clay-muted">
                  Catatan Singkat
                </label>
                <input
                  type="text"
                  value={editingExpense.notes}
                  onChange={(e) =>
                    setEditingExpense({
                      ...editingExpense,
                      notes: e.target.value,
                    })
                  }
                  placeholder="Contoh: Bayar ke pemilik ruko"
                  className="clay-inset w-full px-3 py-2 text-xs font-semibold"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingExpense(null)}
                  className="clay-button-secondary px-4 py-2 text-xs"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="clay-button-primary px-5 py-2 text-xs"
                >
                  Simpan Jadwal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
