import Link from "next/link";
import { ArrowLeft, SearchX } from "lucide-react";
import { Footer } from "@/components/tata-letak/Footer";
import { Navbar } from "@/components/tata-letak/Navbar";
import { Button } from "@/components/ui/button";

export default function HalamanTidakDitemukan() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Navbar />
      <main className="flex flex-1 flex-col items-center justify-center px-4 py-16 text-center">
        <span className="flex h-16 w-16 items-center justify-center rounded-xl bg-[#f0f9ff] text-[#0284c7]">
          <SearchX className="h-8 w-8" />
        </span>
        <h1 className="mt-5 text-2xl font-bold text-foreground sm:text-3xl">
          Halaman Tidak Ditemukan
        </h1>
        <p className="mt-2 max-w-md text-sm text-muted-foreground">
          Maaf, halaman atau kampanye yang Anda cari tidak tersedia atau telah
          dihapus.
        </p>
        <Button asChild className="mt-6">
          <Link href="/">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Kembali ke Beranda
          </Link>
        </Button>
      </main>
      <Footer />
    </div>
  );
}
