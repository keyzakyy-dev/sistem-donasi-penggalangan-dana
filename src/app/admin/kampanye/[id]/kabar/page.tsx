import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { KelolaKabarKampanye } from "@/components/kampanye/KelolaKabarKampanye";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Kelola Kabar Terbaru Kampanye",
};

interface PropertiHalamanKabarAdmin {
  params: Promise<{ id: string }>;
}

export default async function HalamanKabarAdmin({
  params,
}: PropertiHalamanKabarAdmin) {
  const { id } = await params;
  const idKampanye = Number(id);
  if (!Number.isInteger(idKampanye) || idKampanye <= 0) {
    notFound();
  }

  const kampanye = await prisma.kampanye.findUnique({
    where: { id: idKampanye },
    select: {
      id: true,
      judul: true,
      daftarKabar: {
        include: {
          admin: {
            select: { nama: true },
          },
        },
        orderBy: {
          dibuatPada: "desc",
        },
      },
    },
  });

  if (!kampanye) {
    notFound();
  }

  const daftarKabar = kampanye.daftarKabar.map((kabar) => ({
    id: kabar.id,
    idKampanye: kabar.idKampanye,
    judul: kabar.judul,
    isi: kabar.isi,
    namaAdmin: kabar.admin.nama,
    dibuatPada: kabar.dibuatPada.toISOString(),
    diperbaruiPada: kabar.diperbaruiPada.toISOString(),
  }));

  return (
    <KelolaKabarKampanye
      idKampanye={kampanye.id}
      judulKampanye={kampanye.judul}
      daftarKabar={daftarKabar}
    />
  );
}
