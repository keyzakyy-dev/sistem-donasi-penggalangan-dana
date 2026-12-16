import type { Metadata } from "next";
import { TabelVerifikasiDonasi } from "@/components/donasi/TabelVerifikasiDonasi";
import { prisma } from "@/lib/prisma";
import type { DonasiAdminItem } from "@/tipe/indeks";

export const metadata: Metadata = {
  title: "Verifikasi Donasi | Ruang Pengelola",
};

export default async function HalamanAdminDonasi() {
  const daftarDonasi = await prisma.donasi.findMany({
    include: {
      kampanye: {
        select: {
          judul: true,
          gambarSampul: true,
        },
      },
      pengguna: {
        select: {
          nama: true,
          email: true,
        },
      },
    },
    orderBy: {
      dibuatPada: "desc",
    },
  });

  const dataTerformat: DonasiAdminItem[] = daftarDonasi.map((item) => ({
    id: item.id,
    idKampanye: item.idKampanye,
    judulKampanye: item.kampanye.judul,
    gambarSampulKampanye: item.kampanye.gambarSampul,
    idPengguna: item.idPengguna,
    namaDonatur: item.pengguna.nama,
    emailDonatur: item.pengguna.email,
    nominal: Number(item.nominal),
    anonim: item.anonim,
    pesanDukungan: item.pesanDukungan,
    status: item.status,
    diverifikasiPada: item.diverifikasiPada?.toISOString() ?? null,
    metodeTransfer: item.metodeTransfer,
    buktiTransfer: item.buktiTransfer,
    dibuatPada: item.dibuatPada.toISOString(),
  }));

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
          Verifikasi Donasi
        </h1>
      </div>

      <TabelVerifikasiDonasi daftarDonasi={dataTerformat} />
    </div>
  );
}
