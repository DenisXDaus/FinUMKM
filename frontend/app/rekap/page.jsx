"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import {
  CheckCircle2,
  Download,
  FileSpreadsheet,
  Pencil,
  Printer,
  ShieldCheck,
  TrendingUp,
  X,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useFinance } from "@/context/FinanceContext";
import BlurText from "@/components/reactbits/BlurText";
import SpotlightCard from "@/components/reactbits/SpotlightCard";
import ClickSpark from "@/components/reactbits/ClickSpark";
import {
  formatRupiah,
  formatTanggalIndo,
  formatWaktuCetakWIB,
} from "@/utils/format";

const PrediksiKasSection = dynamic(() => import("@/app/prediksi/page"), {
  ssr: false,
});

export default function RekapKeuanganPdfPage() {
  const {
    profile,
    threeMonthSummary,
    recurringExpenses,
    updateMonthlyReportRow,
    exportReport,
    showToast,
  } = useFinance();

  const [activeTab, setActiveTab] = useState("REKAP");
  const [chartMounted, setChartMounted] = useState(false);
  const [printedAt, setPrintedAt] = useState("");
  const [editMode, setEditMode] = useState(false);
  const [draftEdits, setDraftEdits] = useState({});
  const [isSavingEdits, setIsSavingEdits] = useState(false);
  const [pdfPreviewModal, setPdfPreviewModal] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  useEffect(() => {
    setChartMounted(true);
    setPrintedAt(formatWaktuCetakWIB(new Date()));
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      if (params.get("tab") === "kas") {
        setActiveTab("KAS");
      }
    }
  }, []);

  const { rows, totals, avgMonthlyNet, safeInstallmentLimit, ratio } =
    threeMonthSummary;

  const displayRows = editMode
    ? rows.map((r) => {
        const draft = draftEdits[r.id];
        if (!draft) return r;
        const gross = Math.max(0, Math.round(Number(draft.grossRevenue) || 0));
        const cut = Math.max(0, Math.round(Number(draft.appCommissionCut) || 0));
        const exp = Math.max(0, Math.round(Number(draft.operationalExpenses) || 0));
        return {
          ...r,
          grossRevenue: draft.grossRevenue,
          appCommissionCut: draft.appCommissionCut,
          operationalExpenses: draft.operationalExpenses,
          netProfit: gross - cut - exp,
        };
      })
    : rows;

  const displayTotals = editMode
    ? displayRows.reduce(
        (acc, r) => ({
          grossRevenue: acc.grossRevenue + Math.max(0, Math.round(Number(r.grossRevenue) || 0)),
          appCommissionCut:
            acc.appCommissionCut + Math.max(0, Math.round(Number(r.appCommissionCut) || 0)),
          operationalExpenses:
            acc.operationalExpenses + Math.max(0, Math.round(Number(r.operationalExpenses) || 0)),
          netProfit: acc.netProfit + (Number(r.netProfit) || 0),
        }),
        { grossRevenue: 0, appCommissionCut: 0, operationalExpenses: 0, netProfit: 0 },
      )
    : totals;

  const handleStartEditMode = () => {
    const initial = {};
    rows.forEach((r) => {
      initial[r.id] = {
        grossRevenue: r.grossRevenue,
        appCommissionCut: r.appCommissionCut,
        operationalExpenses: r.operationalExpenses,
      };
    });
    setDraftEdits(initial);
    setEditMode(true);
  };

  const handleSaveCorrections = async () => {
    setIsSavingEdits(true);
    try {
      let changedCount = 0;
      for (const r of rows) {
        const d = draftEdits[r.id];
        if (!d) continue;
        const gross = Math.max(0, Math.round(Number(d.grossRevenue) || 0));
        const cut = Math.max(0, Math.round(Number(d.appCommissionCut) || 0));
        const exp = Math.max(0, Math.round(Number(d.operationalExpenses) || 0));
        if (
          gross !== r.grossRevenue ||
          cut !== r.appCommissionCut ||
          exp !== r.operationalExpenses
        ) {
          changedCount += 1;
          await updateMonthlyReportRow(r.id, {
            grossRevenue: gross,
            appCommissionCut: cut,
            operationalExpenses: exp,
          });
        }
      }
      setEditMode(false);
      setDraftEdits({});
      if (changedCount === 0) {
        showToast("Tidak ada angka yang diubah.", "info");
      }
    } finally {
      setIsSavingEdits(false);
    }
  };

  const activeInstallmentTotal = recurringExpenses
    .filter((r) => r.category.toLowerCase().includes("cicilan"))
    .reduce((sum, r) => sum + (Number(r.amount) || 0), 0);

  const remainingInstallmentRoom = Math.max(
    0,
    safeInstallmentLimit - activeInstallmentTotal
  );

  const handleSimulateDownloadPdf = () => {
    setPrintedAt(formatWaktuCetakWIB(new Date()));
    setPdfPreviewModal(true);
    showToast("Pratinjau PDF Laba Rugi 3 Bulan siap diunduh / dicetak!");
  };

  const handleDownloadPdf = async () => {
    if (!rows.length) {
      showToast("Data rekap belum tersedia untuk diekspor.", "info");
      return;
    }
    const firstMonth = new Date(`${rows[0].month}-01T12:00:00`);
    const lastMonth = new Date(`${rows[rows.length - 1].month}-01T12:00:00`);
    const end = new Date(lastMonth.getFullYear(), lastMonth.getMonth() + 1, 0);
    setIsExporting(true);
    try {
      const snapshot = await exportReport(
        `${firstMonth.getFullYear()}-${String(firstMonth.getMonth() + 1).padStart(2, "0")}-01`,
        `${end.getFullYear()}-${String(end.getMonth() + 1).padStart(2, "0")}-${String(end.getDate()).padStart(2, "0")}`,
      );
      if (!snapshot) return;
      const { jsPDF } = await import("jspdf");
      const pdf = new jsPDF();
      const printed = formatWaktuCetakWIB(new Date());
      let y = 18;
      pdf.setFontSize(18);
      pdf.text("LabaUMKM - Rekap Keuangan", 14, y);
      y += 9;
      pdf.setFontSize(11);
      pdf.text(snapshot.profile.businessName, 14, y);
      y += 7;
      pdf.text(`Periode: ${snapshot.periodStart} s.d. ${snapshot.periodEnd}`, 14, y);
      y += 7;
      pdf.text(`Dicetak: ${printed}`, 14, y);
      y += 12;
      pdf.setFontSize(10);
      pdf.text("Bulan", 14, y);
      pdf.text("Penjualan", 74, y);
      pdf.text("Potongan", 111, y);
      pdf.text("Belanja", 145, y);
      pdf.text("Untung Bersih", 184, y, { align: "right" });
      y += 6;
      pdf.line(14, y - 3, 196, y - 3);
      for (const row of snapshot.summary.rows) {
        if (y > 270) {
          pdf.addPage();
          y = 18;
        }
        pdf.text(row.monthLabel, 14, y);
        pdf.text(formatRupiah(row.grossRevenue), 74, y);
        pdf.text(formatRupiah(row.appCommissionCut), 111, y);
        pdf.text(formatRupiah(row.operationalExpenses), 145, y);
        pdf.text(formatRupiah(row.netProfit), 196, y, { align: "right" });
        y += 7;
      }
      y += 5;
      pdf.setFontSize(11);
      pdf.text(`Rata-rata untung bersih/bulan: ${formatRupiah(snapshot.summary.avgMonthlyNet)}`, 14, y);
      y += 7;
      pdf.text(`Estimasi cicilan aman (${snapshot.summary.ratio}%): ${formatRupiah(snapshot.summary.safeInstallmentLimit)}/bulan`, 14, y);
      y += 10;
      pdf.setFontSize(9);
      pdf.text("Data laporan berasal dari pencatatan mandiri pemilik usaha.", 14, y);
      pdf.save(`Laporan-Untung-Rugi-${snapshot.profile.businessName.replace(/\s+/g, "-")}.pdf`);
      setPdfPreviewModal(false);
      setPrintedAt(printed);
      showToast("File PDF laporan berhasil diunduh.");
    } catch (error) {
      showToast(error.message || "PDF gagal dibuat.", "info");
    } finally {
      setIsExporting(false);
    }
  };

  const periodLabel =
    rows.length > 0
      ? `${rows[0].monthLabel} – ${rows[rows.length - 1].monthLabel}`
      : "Belum ada data periode";

  return (
    <div className="space-y-5">
      {/* Tab Laporan: Rekap Untung-Rugi & PDF | Perkiraan Kas 30 Hari */}
      <div className="no-print flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setActiveTab("REKAP")}
          className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold transition ${
            activeTab === "REKAP"
              ? "bg-[#1E3A5F] text-white shadow-sm"
              : "clay-button-secondary text-clay-ink"
          }`}
        >
          <FileSpreadsheet className="h-3.5 w-3.5" />
          <span>Rekap Untung-Rugi &amp; PDF</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("KAS")}
          className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold transition ${
            activeTab === "KAS"
              ? "bg-[#1E3A5F] text-white shadow-sm"
              : "clay-button-secondary text-clay-ink"
          }`}
        >
          <TrendingUp className="h-3.5 w-3.5" />
          <span>Perkiraan Kas 30 Hari</span>
        </button>
      </div>

      {activeTab === "KAS" ? (
        <PrediksiKasSection />
      ) : (
      <>
      {/* Header & Tombol Aksi */}
      <section className="no-print clay-card flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-lg font-bold text-[#1E2438] sm:text-xl">
            Laporan Keuangan &amp; Unduh PDF
          </h2>
          <p className="mt-1 text-sm font-medium text-[#6E7791]">
            Ringkasan untung-rugi 3 bulan terakhir dan perkiraan cicilan aman usaha.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {editMode ? (
            <>
              <button
                type="button"
                onClick={() => {
                  setEditMode(false);
                  setDraftEdits({});
                }}
                className="clay-button-secondary min-h-[42px] px-4 py-2.5 text-xs sm:text-sm"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={isSavingEdits}
                onClick={handleSaveCorrections}
                className="clay-button-mint min-h-[42px] px-4 py-2.5 text-xs sm:text-sm"
              >
                <CheckCircle2 className="h-4 w-4" />
                {isSavingEdits ? "Menyimpan..." : "Simpan Koreksi"}
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={handleStartEditMode}
              className="clay-button-secondary min-h-[42px] px-4 py-2.5 text-xs text-clay-ink sm:text-sm"
            >
              <Pencil className="h-4 w-4" />
              Koreksi Angka
            </button>
          )}

          <ClickSpark sparkColor="#6C63FF">
            <button
              type="button"
              onClick={handleSimulateDownloadPdf}
              className="clay-button-primary min-h-[42px] px-5 py-2.5 text-xs sm:text-sm"
            >
              <Download className="h-4 w-4" />
              Unduh PDF
            </button>
          </ClickSpark>
        </div>
      </section>

      {/* Kartu Estimasi Cicilan Aman (30% Arus Kas Bersih) + Grafik Batang 3 Bulan */}
      <section className="no-print grid grid-cols-1 gap-5 lg:grid-cols-12">
        <SpotlightCard
          spotlightColor="rgba(34, 197, 94, 0.16)"
          className="flex flex-col justify-between p-5 lg:col-span-5"
        >
          <div>
            <div className="flex items-center justify-between">
              <span className="clay-pill bg-clay-mintSoft py-0.5 text-[10px] text-clay-mintDark">
                <ShieldCheck className="h-3.5 w-3.5" />
                Batas Rasio Aman {ratio}%
              </span>
              <span className="text-[11px] font-bold text-clay-muted">
                Rata-rata 3 Bulan
              </span>
            </div>

            <h2 className="mt-3 text-base font-extrabold text-clay-ink">
              Estimasi Cicilan Aman per Bulan
            </h2>
            <div className="mt-1 text-2xl font-extrabold text-clay-mintDark sm:text-3xl">
              {formatRupiah(safeInstallmentLimit)}
            </div>
            <p className="mt-1.5 text-xs font-medium leading-relaxed text-clay-muted tabular-nums">
              Dihitung {ratio}% dari rata-rata Untung Bersih bulanan (
              <strong>{formatRupiah(avgMonthlyNet)}/bulan</strong>) agar dapur warung tetap bernapas lega.
            </p>
          </div>

          <div className="mt-4 space-y-2 rounded-2xl bg-[#F6F8FD] p-3.5 text-xs tabular-nums">
            <div className="flex justify-between">
              <span className="font-semibold text-clay-muted">
                Cicilan Aktif Saat Ini:
              </span>
              <span className="font-extrabold text-clay-ink">
                {formatRupiah(activeInstallmentTotal)}/bln
              </span>
            </div>
            <div className="flex justify-between border-t border-slate-200/70 pt-1.5">
              <span className="font-bold text-clay-mintDark">
                Sisa Ruang Cicilan Aman:
              </span>
              <span className="font-extrabold text-clay-mintDark">
                {formatRupiah(remainingInstallmentRoom)}/bln
              </span>
            </div>
          </div>
        </SpotlightCard>

        {/* Grafik Batang Recharts 3 Bulan Terakhir */}
        <div className="clay-card p-5 lg:col-span-7">
          <h2 className="text-base font-extrabold text-clay-ink sm:text-lg">
            Grafik Perbandingan 3 Bulan Terakhir
          </h2>
          <p className="text-xs font-medium text-clay-muted sm:text-sm">
            Total Penjualan vs Potongan Aplikasi vs Belanja &amp; Biaya vs Untung Bersih
          </p>

          <div className="mt-3 h-64 w-full">
            {chartMounted ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={rows}
                  margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 5" stroke="rgba(30,58,95,0.1)" vertical={false} />
                  <XAxis
                    dataKey="shortLabel"
                    tick={{ fontSize: 13, fill: "#1E293B", fontWeight: 700 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tickFormatter={(v) => `${(v / 1000000).toFixed(0)}jt`}
                    tick={{ fontSize: 12, fill: "#475569", fontWeight: 600 }}
                    axisLine={false}
                    tickLine={false}
                    width={46}
                  />
                  <Tooltip
                    cursor={{ fill: "rgba(30, 58, 95, 0.06)" }}
                    formatter={(val) => formatRupiah(val)}
                    contentStyle={{
                      backgroundColor: "rgba(15, 23, 42, 0.96)",
                      borderRadius: "14px",
                      border: "1px solid rgba(191,219,254,0.2)",
                      color: "#F8F7FC",
                      fontSize: "13px",
                      fontWeight: 600,
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: "12px", fontWeight: 700, color: "#1E293B" }} />
                  <Bar
                    dataKey="grossRevenue"
                    name="Total Penjualan"
                    fill="#2563EB"
                    radius={[7, 7, 0, 0]}
                  />
                  <Bar
                    dataKey="appCommissionCut"
                    name="Potongan Aplikasi"
                    fill="#F59E0B"
                    radius={[7, 7, 0, 0]}
                  />
                  <Bar
                    dataKey="operationalExpenses"
                    name="Belanja & Biaya"
                    fill="#EF4444"
                    radius={[7, 7, 0, 0]}
                  />
                  <Bar
                    dataKey="netProfit"
                    name="Untung Bersih"
                    fill="#10B981"
                    radius={[7, 7, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="clay-inset flex h-full items-center justify-center text-sm font-bold text-clay-muted">
                Memuat grafik rekap 3 bulan...
              </div>
            )}
          </div>
        </div>
      </section>

      {/* TAMPILAN PRATINJAU DOKUMEN SIAP CETAK */}
      <section className="print-sheet clay-card p-5 sm:p-8">
        {/* Kop Dokumen Profil Usaha */}
        <div className="flex flex-col justify-between gap-4 border-b border-white/15 pb-5 sm:flex-row sm:items-start">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-clay-indigoSoft px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-clay-indigo">
              Laporan Resmi Usaha Kuliner • LabaUMKM
            </div>
            <h2 className="mt-2 text-xl font-extrabold text-clay-ink sm:text-2xl">
              {profile.businessName}
            </h2>
            <p className="text-sm font-bold text-clay-muted">
              {profile.culinaryType} • Pemilik: {profile.ownerName}
            </p>
            <p className="text-xs font-medium text-clay-muted sm:text-sm">
              Lokasi: {profile.location} • Mulai Usaha:{" "}
              {formatTanggalIndo(profile.startDate)}
            </p>
          </div>

          <div className="rounded-2xl bg-[#F6F8FD] p-3.5 text-xs tabular-nums sm:text-right sm:text-sm">
            <p className="font-extrabold text-clay-ink">
              LAPORAN UNTUNG RUGI 3 BULAN TERAKHIR
            </p>
            <p className="mt-0.5 font-semibold text-clay-muted">
              Periode: {periodLabel}
            </p>
            <p className="mt-1 text-xs font-bold text-clay-indigo">
              Waktu Cetak: {printedAt}
            </p>
          </div>
        </div>

        {editMode && (
          <div className="no-print mt-4 rounded-2xl border border-clay-amber/40 bg-clay-amberSoft/50 px-4 py-3 text-sm font-bold text-clay-amberDark">
            Mode Koreksi Aktif: Ubah angka pada kolom di bawah sesuai nota fisik, lalu tekan tombol &ldquo;Simpan Koreksi&rdquo; di atas.
          </div>
        )}

        {/* Tabel Untung Rugi 3 Bulan Terakhir */}
        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[540px] border-collapse text-left text-xs tabular-nums sm:text-sm">
            <thead>
              <tr className="border-b-2 border-slate-200 bg-[#F5F7FD] text-xs font-extrabold uppercase tracking-wider text-clay-muted">
                <th className="rounded-tl-xl px-3.5 py-3.5">Bulan</th>
                <th className="px-3.5 py-3.5 text-right">Total Penjualan</th>
                <th className="px-3.5 py-3.5 text-right">Potongan Aplikasi</th>
                <th className="px-3.5 py-3.5 text-right">Belanja &amp; Biaya</th>
                <th className="rounded-tr-xl px-3.5 py-3.5 text-right">
                  Untung Bersih
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {displayRows.map((r) => (
                <tr key={r.id} className="hover:bg-slate-50/70">
                  <td className="px-3.5 py-3.5 font-extrabold text-clay-ink">
                    {r.monthLabel}
                    <span className="block text-xs font-medium text-clay-muted">
                      {r.notes}
                    </span>
                  </td>

                  <td className="px-3.5 py-3.5 text-right font-bold text-clay-ink">
                    {editMode ? (
                      <input
                        type="number"
                        step="10000"
                        value={r.grossRevenue}
                        onChange={(e) =>
                          setDraftEdits((prev) => ({
                            ...prev,
                            [r.id]: {
                              ...prev[r.id],
                              grossRevenue: e.target.value,
                            },
                          }))
                        }
                        className="clay-inset w-36 px-2.5 py-1.5 text-right text-sm font-extrabold"
                      />
                    ) : (
                      formatRupiah(r.grossRevenue)
                    )}
                  </td>

                  <td className="px-3.5 py-3.5 text-right font-bold text-clay-amberDark">
                    {editMode ? (
                      <input
                        type="number"
                        step="10000"
                        value={r.appCommissionCut}
                        onChange={(e) =>
                          setDraftEdits((prev) => ({
                            ...prev,
                            [r.id]: {
                              ...prev[r.id],
                              appCommissionCut: e.target.value,
                            },
                          }))
                        }
                        className="clay-inset w-32 px-2.5 py-1.5 text-right text-sm font-extrabold"
                      />
                    ) : (
                      `-${formatRupiah(r.appCommissionCut)}`
                    )}
                  </td>

                  <td className="px-3.5 py-3.5 text-right font-bold text-clay-coralDark">
                    {editMode ? (
                      <input
                        type="number"
                        step="10000"
                        value={r.operationalExpenses}
                        onChange={(e) =>
                          setDraftEdits((prev) => ({
                            ...prev,
                            [r.id]: {
                              ...prev[r.id],
                              operationalExpenses: e.target.value,
                            },
                          }))
                        }
                        className="clay-inset w-36 px-2.5 py-1.5 text-right text-sm font-extrabold"
                      />
                    ) : (
                      `-${formatRupiah(r.operationalExpenses)}`
                    )}
                  </td>

                  <td className="px-3.5 py-3.5 text-right font-extrabold text-clay-mintDark">
                    {formatRupiah(r.netProfit)}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-slate-200 bg-[#F7F9FE] font-extrabold">
                <td className="rounded-bl-xl px-3.5 py-3.5 text-clay-ink">
                  TOTAL 3 BULAN
                </td>
                <td className="px-3.5 py-3.5 text-right text-clay-ink">
                  {formatRupiah(displayTotals.grossRevenue)}
                </td>
                <td className="px-3.5 py-3.5 text-right text-clay-amberDark">
                  -{formatRupiah(displayTotals.appCommissionCut)}
                </td>
                <td className="px-3.5 py-3.5 text-right text-clay-coralDark">
                  -{formatRupiah(displayTotals.operationalExpenses)}
                </td>
                <td className="rounded-br-xl px-3.5 py-3.5 text-right text-clay-mintDark">
                  {formatRupiah(displayTotals.netProfit)}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>

        {/* Ringkasan Kapasitas Cicilan & Keterangan Sumber Pencatatan Pemilik Usaha */}
        <div className="mt-6 grid grid-cols-1 gap-4 border-t border-slate-200 pt-5 sm:grid-cols-2">
          <div className="rounded-2xl bg-[#F6F8FD] p-4 text-sm tabular-nums">
            <p className="font-extrabold text-clay-ink">
              Ringkasan Kemampuan Kas Bulanan
            </p>
            <div className="mt-2 space-y-1.5">
              <div className="flex justify-between">
                <span className="text-clay-muted">Rata-rata Untung Bersih / Bulan:</span>
                <span className="font-extrabold text-clay-ink">
                  {formatRupiah(avgMonthlyNet)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-clay-muted">
                  Batas Cicilan Aman ({ratio}%):
                </span>
                <span className="font-extrabold text-clay-mintDark">
                  {formatRupiah(safeInstallmentLimit)} / bulan
                </span>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4 text-xs leading-relaxed text-slate-300">
            <p className="font-extrabold text-clay-ink">
              Keterangan Sumber Pencatatan:
            </p>
            <p className="mt-1">
              Laporan keuangan ini disusun berdasarkan{" "}
              <strong>pencatatan mandiri pemilik usaha ({profile.ownerName})</strong>{" "}
              di LabaUMKM dengan perhitungan potongan aplikasi pesan-antar (GoFood, GrabFood, ShopeeFood) yang telah diperiksa langsung oleh pemilik usaha. Dicetak pada{" "}
              <strong>{printedAt}</strong>.
            </p>
          </div>
        </div>
      </section>

      {/* Modal Unduh / Cetak PDF */}
      {pdfPreviewModal && (
        <div className="no-print fixed inset-0 z-50 flex items-center justify-center bg-clay-ink/35 p-4 backdrop-blur-[2px]">
          <div className="clay-card w-full max-w-md p-5">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-clay-ink">
                Laporan PDF Siap Diunduh
              </h3>
              <button
                type="button"
                onClick={() => setPdfPreviewModal(false)}
                className="clay-button-secondary h-8 w-8 rounded-xl p-0"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-3 rounded-2xl bg-[#F6F8FD] p-3.5 text-sm tabular-nums">
              <p className="font-extrabold text-clay-ink">
                Laporan-Untung-Rugi-{profile.businessName.replace(/\s+/g, "-")}.pdf
              </p>
              <p className="mt-1 text-xs text-clay-muted">
                Waktu Cetak: <strong>{printedAt}</strong>
              </p>
              <p className="mt-1 text-clay-mintDark font-bold">
                Total Untung Bersih 3 Bulan: {formatRupiah(totals.netProfit)}
              </p>
            </div>

            <p className="mt-3 text-xs font-medium text-clay-muted sm:text-sm">
              Bapak/Ibu bisa langsung mencetak laporan ini atau mengunduh file PDF langsung ke perangkat Bapak/Ibu.
            </p>

            <div className="mt-4 flex flex-wrap justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setPdfPreviewModal(false);
                  if (typeof window !== "undefined") {
                    window.print();
                  }
                }}
                className="clay-button-secondary min-h-[42px] px-4 py-2 text-xs sm:text-sm"
              >
                <Printer className="h-4 w-4" />
                Cetak Laporan
              </button>
              <button
                type="button"
                onClick={handleDownloadPdf}
                disabled={isExporting}
                className="clay-button-primary min-h-[42px] px-4 py-2 text-xs sm:text-sm"
              >
                <Download className="h-4 w-4" />
                {isExporting ? "Menyiapkan PDF..." : "Unduh File PDF"}
              </button>
            </div>
          </div>
        </div>
      )}
      </>
      )}
    </div>
  );
}
