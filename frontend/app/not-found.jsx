import Link from "next/link";

export default function NotFoundPage() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center p-6 text-center">
      <div className="clay-card max-w-sm p-6">
        <h2 className="text-lg font-bold text-[#1E2438]">
          Halaman Tidak Ditemukan
        </h2>
        <p className="mt-1 text-xs font-medium text-[#6E7791]">
          Halaman yang Anda cari belum tersedia. Kembali ke Dasbor utama warung.
        </p>
        <Link
          href="/dashboard"
          className="clay-button-primary mt-4 inline-flex px-5 py-2.5 text-xs"
        >
          Kembali ke Dasbor
        </Link>
      </div>
    </div>
  );
}
