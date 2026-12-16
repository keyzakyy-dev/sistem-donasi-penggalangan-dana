import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { StatusDonasi } from "@prisma/client";
import { CheckCircle2, Clock, HeartHandshake, Wallet } from "lucide-react";
import { TombolKeluar } from "@/components/autentikasi/TombolKeluar";
import { DaftarRiwayatDonasi } from "@/components/donasi/DaftarRiwayatDonasi";
import { Footer } from "@/components/tata-letak/Footer";
import { Navbar } from "@/components/tata-letak/Navbar";
import { Button } from "@/components/ui/button";
import { ambilSesiPengguna } from "@/lib/autentikasi";
import { formatRupiah } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import type { RiwayatDonasiItem } from "@/tipe/indeks";

export const metadata: Metadata = {
  title: "Riwayat Donasi Saya",
};

export default async function HalamanDonasiSaya() {
  const sesi = await ambilSesiPengguna();
  if (!sesi) {
    redirect("/masuk?tujuan=/donasi-saya");
  }

  const daftarDonasi = await prisma.donasi.findMany({
    where: {
      idPengguna: sesi.id,
    },
    include: {
      kampanye: {
        select: {
          judul: true,
          gambarSampul: true,
        },
      },
    },
    orderBy: {
      dibuatPada: "desc",
    },
  });

  const riwayat: RiwayatDonasiItem[] = daftarDonasi.map((item) => ({
    id: item.id,
    idKampanye: item.idKampanye,
    judulKampanye: item.kampanye.judul,
    gambarSampulKampanye: item.kampanye.gambarSampul,
    nominal: Number(item.nominal),
    anonim: item.anonim,
    pesanDukungan: item.pesanDukungan,
    status: item.status,
    diverifikasiPada: item.diverifikasiPada?.toISOString() ?? null,
    metodeTransfer: item.metodeTransfer,
    buktiTransfer: item.buktiTransfer,
    dibuatPada: item.dibuatPada.toISOString(),
  }));

  const totalTerverifikasi = riwayat
    .filter((item) => item.status === StatusDonasi.TERVERIFIKASI)
    .reduce((acc, item) => acc + item.nominal, 0);

  const jumlahMenunggu = riwayat.filter(
    (item) => item.status === StatusDonasi.MENUNGGU_VERIFIKASI
  ).length;

  const jumlahTerverifikasi = riwayat.filter(
    (item) => item.status === StatusDonasi.TERVERIFIKASI
  ).length;

  return (
    <div className="flex min-h-screen flex-col bg-[#f8fafc]">
      <Navbar />

      <main className="mx-auto w-full max-w-6xl flex-1 space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        {/* Header halaman */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
              Riwayat Donasi
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              {sesi.nama}
              <span
                aria-hidden="true"
                className="mx-2 inline-block h-3 w-px bg-slate-200 align-middle"
              />
              {sesi.email}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center">
            <Button
              asChild
              className="h-9 w-full rounded-lg px-4 text-xs font-medium sm:w-auto"
            >
              <Link href="/">
                <HeartHandshake className="size-3.5" />
                Donasi Lagi
              </Link>
            </Button>
            <TombolKeluar
              variant="outline"
              label="Keluar"
              className="h-9 w-full rounded-lg border-slate-200 bg-white px-3.5 text-xs font-medium text-slate-600 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 sm:w-auto"
            />
          </div>
        </div>

        {/* Ringkasan pribadi */}
        <section
          aria-label="Ringkasan donasi saya"
          className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4"
        >
          <div className="relative col-span-2 rounded-lg border border-sky-200/80 bg-sky-50/70 p-4 sm:col-span-1 sm:p-5">
            <Wallet
              aria-hidden="true"
              className="absolute top-4 right-4 size-4 text-sky-600 sm:top-5 sm:right-5"
            />
            <p className="pr-6 text-xs font-medium text-sky-800">
              Total donasi terverifikasi
            </p>
            <p className="mt-3 text-xl font-semibold tracking-tight tabular-nums text-sky-700 md:text-2xl">
              {formatRupiah(totalTerverifikasi)}
            </p>
          </div>

          <div className="relative rounded-lg border border-slate-200/80 bg-white p-4 sm:p-5">
            <CheckCircle2
              aria-hidden="true"
              className="absolute top-4 right-4 size-4 text-emerald-600 sm:top-5 sm:right-5"
            />
            <p className="pr-6 text-xs font-medium text-slate-500">
              Transaksi terverifikasi
            </p>
            <p className="mt-3 text-xl font-semibold tracking-tight tabular-nums text-slate-900 md:text-2xl">
              {jumlahTerverifikasi}
              <span className="ml-1.5 text-sm font-normal text-slate-400">
                / {riwayat.length}
              </span>
            </p>
          </div>

          <div className="relative rounded-lg border border-slate-200/80 bg-white p-4 sm:p-5">
            <Clock
              aria-hidden="true"
              className="absolute top-4 right-4 size-4 text-amber-600 sm:top-5 sm:right-5"
            />
            <p className="pr-6 text-xs font-medium text-slate-500">
              Menunggu verifikasi
            </p>
            <p className="mt-3 text-xl font-semibold tracking-tight tabular-nums text-slate-900 md:text-2xl">
              {jumlahMenunggu}
              <span className="ml-1.5 text-sm font-normal text-slate-400">
                transaksi
              </span>
            </p>
          </div>
        </section>

        <DaftarRiwayatDonasi daftarDonasi={riwayat} />
      </main>

      <Footer />
    </div>
  );
}
