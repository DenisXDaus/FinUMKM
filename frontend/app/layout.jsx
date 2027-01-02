import "./globals.css";
import { FinanceProvider } from "@/context/FinanceContext";
import { ThemeProvider } from "@/context/ThemeContext";
import AppShell from "@/components/AppShell";
import GlobalParticles from "@/components/GlobalParticles";

export const metadata = {
  title: "LabaUMKM — Pengelola Keuangan UMKM Kuliner | Tech League 2026",
  description:
    "Aplikasi pengelola keuangan, potongan aplikasi pesan-antar, prediksi kas 30 hari, dan Copilot AI ramah pemilik usaha kuliner.",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="id"
      data-theme="light"
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <body className="font-sans antialiased">
        <ThemeProvider>
          <GlobalParticles />
          <div className="relative z-10">
            <FinanceProvider>
              <AppShell>{children}</AppShell>
            </FinanceProvider>
          </div>
        </ThemeProvider>
      </body>
    </html>
  );
}
