import type { Metadata } from "next";
import { FormMasuk } from "@/components/autentikasi/FormMasuk";
import { Footer } from "@/components/tata-letak/Footer";
import { Navbar } from "@/components/tata-letak/Navbar";
import { sanitasiTujuanRedirect } from "@/lib/jwt";

export const metadata: Metadata = {
  title: "Masuk",
  description: "Masuk ke akun PeduliBersama sebagai Donatur atau Admin pengelola.",
};

interface PropertiHalamanMasuk {
  searchParams: Promise<{ tujuan?: string }>;
}

export default async function HalamanMasuk({
  searchParams,
}: PropertiHalamanMasuk) {
  const parameter = await searchParams;
  const tujuanAman = sanitasiTujuanRedirect(parameter.tujuan ?? null);

  return (
    <div className="flex min-h-screen flex-col bg-[#f8fafc]">
      <Navbar />
      <main className="flex flex-1 items-center justify-center px-4 py-12 sm:px-6 sm:py-16">
        <FormMasuk tujuanRedirect={tujuanAman} />
      </main>
      <Footer />
    </div>
  );
}
