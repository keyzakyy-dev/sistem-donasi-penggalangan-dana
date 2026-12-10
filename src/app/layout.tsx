import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import { NotifikasiToast } from "@/components/tata-letak/NotifikasiToast";
import { ScrollHalusLenis } from "@/components/tata-letak/ScrollHalusLenis";
import "./globals.css";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-plus-jakarta",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "PeduliBersama | Sistem Donasi & Penggalangan Dana Sosial",
    template: "%s | PeduliBersama",
  },
  description:
    "Platform penggalangan dana untuk kegiatan sosial dan bencana dengan pencatatan target dana dan transparansi penyaluran (Kelompok 5).",
};

export default function TataLetakUtama({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={plusJakartaSans.variable}>
      <body className="min-h-screen font-sans">
        <ScrollHalusLenis />
        {children}
        <NotifikasiToast />
      </body>
    </html>
  );
}
