import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { FormKampanye } from "@/components/kampanye/FormKampanye";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Ubah Kampanye",
};

interface PropertiHalamanUbahKampanye {
  params: Promise<{ id: string }>;
}

export default async function HalamanUbahKampanye({
  params,
}: PropertiHalamanUbahKampanye) {
  const { id } = await params;
  const idKampanye = Number(id);
  if (!Number.isInteger(idKampanye) || idKampanye <= 0) {
    notFound();
  }

  const kampanye = await prisma.kampanye.findUnique({
    where: { id: idKampanye },
  });

  if (!kampanye) {
    notFound();
  }

  return (
    <FormKampanye
      mode="ubah"
      dataAwal={{
        id: kampanye.id,
        judul: kampanye.judul,
        deskripsi: kampanye.deskripsi,
        kategori: kampanye.kategori,
        targetDana: Number(kampanye.targetDana),
        batasWaktu: kampanye.batasWaktu.toISOString(),
        gambarSampul: kampanye.gambarSampul,
      }}
    />
  );
}
