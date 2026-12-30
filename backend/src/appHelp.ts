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
    title: "Saran Penyesuaian Harga",
    summary: "Memeriksa perbandingan harga lama dan saran harga baru sebelum dipakai di warung.",
    steps: [
      "Pilih tab Perlu Dicek untuk melihat saran harga yang menunggu keputusan Bapak/Ibu.",
      "Bandingkan harga lama dan harga baru; untuk kenaikan harga bahan, pilih 1 dari 3 solusi per menu.",
      "Ubah angka bila ingin memakai harga sendiri, lalu klik Pakai Saran Ini atau Tolak.",
    ],
  },
  {
    path: "/menu-aplikasi",
    title: "Menu & Aplikasi",
    summary: "Mengatur daftar menu, takaran bahan pokok (modal bahan), dan perbandingan untung di GoFood, GrabFood, serta ShopeeFood.",
    steps: [
      "Buka tab Menu & Resep untuk menambah atau mengubah menu dan takaran bahannya.",
      "Buka tab Harga Bahan Pokok untuk mencatat harga beli terbaru di pasar.",
      "Bandingkan untung bersih per porsi di warung vs aplikasi, lalu buat saran perubahan harga bila untungnya terlalu tipis.",
      "Semua perubahan harga baru tetap perlu disetujui langsung oleh Bapak/Ibu terlebih dahulu.",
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
    summary: "Melihat laporan untung-rugi 3 bulan terakhir dan mengunduh file PDF.",
    steps: [
      "Periksa angka penjualan, potongan aplikasi, belanja, dan rata-rata untung bersih.",
      "Gunakan Mode Cek & Koreksi bila ada angka nota yang perlu disesuaikan.",
      "Klik Unduh PDF untuk menyimpan laporan dan mengunduh filenya.",
    ],
  },
  {
    path: "/profil",
    title: "Profil Usaha",
    summary: "Mengatur nama warung, uang kas awal, batas peringatan harga bahan, batas cicilan aman, dan potongan komisi aplikasi.",
    steps: [
      "Ubah data warung atau persentase potongan GoFood, GrabFood, dan ShopeeFood.",
      "Klik Simpan Pengaturan Warung agar semua perubahan tersimpan.",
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
  const normalizedPath = path === "/menu" ? "/menu-aplikasi" : path;
  return APP_HELP_GUIDE.find((guide) => guide.path === normalizedPath);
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
      "FinUMKM membantu Bapak/Ibu mencatat keuangan warung sehari-hari.",
      "Gunakan Dasbor untuk ringkasan kas, Catat Cepat untuk mencatat penjualan dan belanja, Menu & Aplikasi untuk resep dan modal bahan, Saran Penyesuaian Harga untuk memeriksa perubahan harga, Tagihan untuk pesanan belum lunas, Prediksi Kas untuk biaya rutin, Rekap & PDF untuk laporan, dan Profil Usaha untuk pengaturan warung.",
      "Sebutkan halaman atau hal yang ingin Bapak/Ibu tanyakan agar saya pandu langkah demi langkah.",
    ].join(" ");
  }

  return `${guide.title}: ${guide.summary} Langkah: ${guide.steps.join(" ")}`;
}
