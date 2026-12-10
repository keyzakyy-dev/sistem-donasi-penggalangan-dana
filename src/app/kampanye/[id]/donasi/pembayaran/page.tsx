import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { AlertCircle, ArrowLeft } from "lucide-react";
import { FormPembayaranDonasi } from "@/components/donasi/FormPembayaranDonasi";
import { Footer } from "@/components/tata-letak/Footer";
import { Navbar } from "@/components/tata-letak/Navbar";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { ambilSesiPengguna } from "@/lib/autentikasi";
import { apakahKampanyeBerakhir, formatTanggal } from "@/lib/format";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Pembayaran Donasi",
};

interface PropertiHalamanPembayaran {
  params: Promise<{ id: string }>;
  searchParams: Promise<{
    nominal?: string;
    anonim?: string;
    pesan?: string;
  }>;
}

export default async function HalamanPembayaranDonasi({
  params,
  searchParams,
}: PropertiHalamanPembayaran) {
  const { id } = await params;
  const idKampanye = Number(id);
  if (!Number.isInteger(idKampanye) || idKampanye <= 0) {
    notFound();
  }

  const sesi = await ambilSesiPengguna();
  if (!sesi) {
    redirect(`/masuk?tujuan=/kampanye/${idKampanye}/donasi`);
  }

  const parameterQuery = await searchParams;
  const nominal = Number(parameterQuery.nominal);
  if (
    !Number.isInteger(nominal) ||
    nominal < 10000 ||
    nominal > 1000000000000
  ) {
    redirect(`/kampanye/${idKampanye}/donasi`);
  }

  const anonim = parameterQuery.anonim === "1";
  const pesanDukungan =
    typeof parameterQuery.pesan === "string"
      ? parameterQuery.pesan.trim().slice(0, 500)
      : "";

  const kampanye = await prisma.kampanye.findUnique({
    where: { id: idKampanye },
    select: {
      id: true,
      judul: true,
      kategori: true,
      gambarSampul: true,
      batasWaktu: true,
    },
  });

  if (!kampanye) {
    notFound();
  }

  const berakhir = apakahKampanyeBerakhir(kampanye.batasWaktu);

  return (
    <div className="flex min-h-screen flex-col bg-[#f8fafc]">
      <Navbar />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        {berakhir ? (
          <div className="mx-auto max-w-xl space-y-4">
            <Alert variant="destructive" className="rounded-lg">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>Penggalangan Dana Telah Berakhir</AlertTitle>
              <AlertDescription>
                Kampanye <strong>{kampanye.judul}</strong> sudah melewati batas
                waktu pada {formatTanggal(kampanye.batasWaktu)} sehingga tidak
                lagi menerima donasi baru.
              </AlertDescription>
            </Alert>
            <Button asChild variant="outline" className="rounded-lg">
              <Link href={`/kampanye/${kampanye.id}`}>
                <ArrowLeft className="size-4" />
                Kembali ke Detail Kampanye
              </Link>
            </Button>
          </div>
        ) : (
          <FormPembayaranDonasi
            idKampanye={kampanye.id}
            judulKampanye={kampanye.judul}
            kategoriKampanye={kampanye.kategori}
            gambarSampul={kampanye.gambarSampul}
            namaDonatur={sesi.nama}
            nominal={nominal}
            anonim={anonim}
            pesanDukungan={pesanDukungan}
          />
        )}
      </main>
      <Footer />
    </div>
  );
}
