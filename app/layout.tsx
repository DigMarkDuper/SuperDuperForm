import type { Metadata } from "next";
import { Work_Sans } from "next/font/google";
import "./globals.css";

const workSans = Work_Sans({ subsets: ["latin"], weight: ["400","500","600","700","800","900"], variable: "--font-display" });

export const metadata: Metadata = {
  title: "Pendaftaran Online — LPK Duta Persada",
  description: "Formulir pendaftaran calon peserta program Kapal Pesiar dan Perhotelan LPK Duta Persada Yogyakarta.",
  openGraph: { title: "Pendaftaran Online — LPK Duta Persada", description: "Daftarkan diri Anda sebagai calon peserta program Kapal Pesiar dan Perhotelan." },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className={`${workSans.variable} antialiased`}>
      <body className="font-body text-brand-ink bg-brand-stone min-h-screen">{children}</body>
    </html>
  );
}
