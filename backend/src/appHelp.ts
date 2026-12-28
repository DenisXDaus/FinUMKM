export const APP_HELP_GUIDE = [
  {
    path: "/dashboard",
    title: "Dasbor",
    summary: "Ringkasan saldo, transaksi, proyeksi kas, tagihan, dan usulan yang menunggu persetujuan.",
    steps: [
      "Periksa kartu ringkasan dan grafik untuk melihat kondisi usaha.",
      "Gunakan catatan cepat untuk menyiapkan draf transaksi.",
      "Buka pintasan Tagihan atau Persetujuan AI untuk tindak lanjut.",
    ],
  },
  {
    path: "/catat",
    title: "Catat Cepat",
    summary: "Mencatat pemasukan dan pengeluaran, termasuk draf dari teks bebas.",
    steps: [
      "Tulis atau tempel catatan transaksi harian.",
      "Pilih Proses Catatan dan periksa setiap draf yang terbentuk.",
      "Perbaiki rincian bila perlu, lalu pilih Setujui & Simpan.",
      "Transaksi yang sudah tersimpan dapat diubah atau dihapus dari daftar.",
    ],
  },
  {
    path: "/persetujuan",
    title: "Persetujuan AI",
    summary: "Meninjau usulan perubahan harga atau resep sebelum diterapkan.",
    steps: [
      "Pilih tab Menunggu untuk melihat usulan yang belum diputuskan.",
      "Bandingkan kondisi sebelum dan sesudah; untuk usulan bahan, pilih opsi per menu.",
      "Ubah nilai bila diperlukan, lalu Setujui untuk menerapkan atau Tolak untuk membatalkan.",
      "Usulan yang sudah diputuskan dapat dilihat melalui tab status lainnya.",
    ],
  },
  {
    path: "/menu-aplikasi",
    title: "Menu & Aplikasi",
    summary: "Mengelola menu, resep, bahan baku, HPP, harga kanal, dan analisis komisi.",
    steps: [
      "Gunakan tab Menu & Resep untuk menambah atau mengubah menu dan takaran bahan.",
      "Gunakan tab Bahan Baku untuk menambah bahan atau mencatat harga terbaru.",
      "Tinjau HPP dan untung per kanal; minta usulan dampak harga bila diperlukan.",
      "Usulan perubahan harga atau resep tetap perlu ditinjau di Persetujuan AI.",
    ],
  },
  {
    path: "/tagihan",
    title: "Tagihan & Pelunasan",
    summary: "Memantau pesanan belum lunas, menyiapkan pengingat WhatsApp, dan mencatat pelunasan.",
    steps: [
      "Cari tagihan pada kelompok jatuh tempo yang sesuai.",
      "Pilih Siapkan Pengingat WA, periksa dan edit draf pesannya.",
      "Buka atau salin pesan untuk mengirimkannya melalui WhatsApp.",
      "Pilih Tandai Lunas setelah pembayaran diterima.",
    ],
  },
  {
    path: "/prediksi",
    title: "Prediksi Kas",
    summary: "Melihat proyeksi saldo kas harian 30 hari dan pengeluaran rutin.",
    steps: [
      "Periksa grafik dan tanggal yang diperkirakan rawan kas minus.",
      "Tambah atau ubah beban rutin beserta nominal dan tanggal jatuh temponya.",
      "Simpan perubahan untuk memperbarui proyeksi.",
      "Gunakan pintasan Tagihan untuk menindaklanjuti pembayaran pelanggan yang belum lunas.",
    ],
  },
  {
    path: "/rekap",
    title: "Rekap & PDF",
    summary: "Meninjau ringkasan laba rugi tiga bulan dan menyiapkan PDF.",
    steps: [
      "Periksa angka rekap dan rata-rata untung bersih.",
      "Gunakan mode koreksi bila angka perlu disesuaikan dengan catatan usaha.",
      "Pilih Unduh PDF untuk menyimpan snapshot laporan dan membuat file.",
    ],
  },
  {
    path: "/profil",
    title: "Profil Usaha",
    summary: "Mengatur identitas usaha, saldo awal, parameter peringatan, rasio cicilan, dan preset komisi.",
    steps: [
      "Ubah informasi atau parameter yang ingin disesuaikan.",
      "Periksa persentase dan biaya tetap untuk tiap aplikasi pesan-antar.",
      "Pilih Simpan Seluruh Pengaturan Profil agar perubahan tersimpan.",
    ],
  },
  {
    path: "/login",
    title: "Masuk dan Daftar",
    summary: "Masuk dengan akun yang sudah ada atau mendaftar untuk membuat akun dan profil usaha.",
    steps: [
      "Buka halaman Masuk.",
      "Pilih mode daftar bila belum memiliki akun, lalu lengkapi data yang diminta.",
      "Setelah masuk, aplikasi membuka Dasbor usaha.",
    ],
  },
] as const;

const HELP_INTENT =
  /\b(cara|bagaimana|gimana|pakai|pake|gunakan|menggunakan|fitur|halaman|fungsi|langkah|navigasi|di mana|dimana|apa itu|untuk apa|buat apa|cara kerja|tombol|klik|simpan|menyimpan|unduh|ekspor|tambah|menambah|ubah|mengubah|hapus|menghapus|input|mencatat)\b/i;

const PAGE_ALIASES: Array<{
  path: (typeof APP_HELP_GUIDE)[number]["path"];
  aliases: string[];
}> = [
  { path: "/dashboard", aliases: ["dashboard", "dasbor", "ringkasan usaha"] },
  { path: "/catat", aliases: ["catat cepat", "catat transaksi", "transaksi", "pemasukan", "pengeluaran"] },
  { path: "/persetujuan", aliases: ["persetujuan ai", "persetujuan", "approval", "usulan ai", "hitl"] },
  {
    path: "/menu-aplikasi",
    aliases: [
      "menu & aplikasi",
      "menu dan aplikasi",
      "menu-aplikasi",
      "menu",
      "resep",
      "hpp",
      "bahan baku",
      "komisi aplikasi",
      "gofood",
      "grabfood",
      "shopeefood",
    ],
  },
  {
    path: "/tagihan",
    aliases: ["tagihan", "piutang", "pelunasan", "pengingat", "whatsapp"],
  },
  {
    path: "/prediksi",
    aliases: ["prediksi kas", "arus kas", "pengeluaran rutin", "beban rutin"],
  },
  { path: "/rekap", aliases: ["rekap", "laporan", "pdf", "cicilan aman"] },
  {
    path: "/profil",
    aliases: [
      "profil usaha",
      "profil",
      "pengaturan",
      "preset komisi",
      "identitas usaha",
      "saldo awal",
      "biaya tetap",
      "komisi",
    ],
  },
  { path: "/login", aliases: ["login", "masuk", "daftar akun", "registrasi"] },
];

function normalize(value: string) {
  return value
    .toLocaleLowerCase("id-ID")
    .replace(/[^\p{L}\p{N}/]+/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function pageFromPath(path: string) {
  return APP_HELP_GUIDE.find((guide) => guide.path === path);
}

export function getAppHelpReply(message: string, currentPage = ""): string | null {
  const normalized = normalize(message);
  if (!HELP_INTENT.test(normalized)) return null;

  const matchingAlias = PAGE_ALIASES
    .flatMap(({ path, aliases }) => aliases.map((alias) => ({ path, alias: normalize(alias) })))
    .filter(({ alias }) => normalized.includes(alias))
    .sort((left, right) => right.alias.length - left.alias.length)[0];
  const guide = matchingAlias
    ? pageFromPath(matchingAlias.path)
    : pageFromPath(currentPage);

  if (!guide) {
    return [
      "FinUMKM membantu mencatat transaksi dan mengelola keuangan usaha.",
      "Gunakan Dasbor untuk ringkasan, Catat Cepat untuk transaksi, Menu & Aplikasi untuk resep dan HPP, Persetujuan AI untuk meninjau usulan, Tagihan untuk pelunasan, Prediksi Kas untuk beban rutin, Rekap untuk laporan, dan Profil untuk pengaturan.",
      "Sebutkan nama halaman atau fitur yang ingin Anda gunakan agar saya bisa memberi langkah yang lebih spesifik.",
    ].join(" ");
  }

  return `${guide.title}: ${guide.summary} Langkah: ${guide.steps.join(" ")}`;
}
