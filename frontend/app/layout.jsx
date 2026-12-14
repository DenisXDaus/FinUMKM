import "./globals.css";
import { FinanceProvider } from "@/context/FinanceContext";
import AppShell from "@/components/AppShell";

export const metadata = {
  title: "FinUMKM — Pengelola Keuangan UMKM Kuliner | Tech League 2026",
  description:
    "Aplikasi pengelola keuangan, potongan aplikasi pesan-antar, prediksi kas 30 hari, dan Copilot AI ramah pemilik usaha kuliner.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body className="font-sans antialiased">
        <FinanceProvider>
          <AppShell>{children}</AppShell>
        </FinanceProvider>
      </body>
    </html>
  );
}
