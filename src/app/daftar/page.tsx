import type { Metadata } from "next";
import { FormDaftar } from "@/components/autentikasi/FormDaftar";
import { Footer } from "@/components/tata-letak/Footer";
import { Navbar } from "@/components/tata-letak/Navbar";

export const metadata: Metadata = {
  title: "Daftar Akun Donatur",
  description:
    "Buat akun donatur PeduliBersama untuk berdonasi dan memantau transparansi penyaluran dana.",
};

export default function HalamanDaftar() {
  return (
    <div className="flex min-h-screen flex-col bg-[#f8fafc]">
      <Navbar />
      <main className="flex flex-1 items-center justify-center px-4 py-12 sm:px-6 sm:py-16">
        <FormDaftar />
      </main>
      <Footer />
    </div>
  );
}
