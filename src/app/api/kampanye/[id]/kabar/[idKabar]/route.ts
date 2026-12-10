import { NextRequest } from "next/server";
import { wajibAdmin } from "@/lib/autentikasi";
import { prisma } from "@/lib/prisma";
import { responsGagal, responsSukses } from "@/lib/respons";
import { skemaKabarKampanye } from "@/validasi/kampanye";

interface KonteksRuteDetailKabar {
  params: Promise<{ id: string; idKabar: string }>;
}

function parseIdPositif(teksId: string): number | null {
  const angka = Number(teksId);
  return Number.isInteger(angka) && angka > 0 ? angka : null;
}

/**
 * PUT /api/kampanye/[id]/kabar/[idKabar]
 * Memperbarui kabar terbaru pada kampanye tertentu (khusus ADMIN).
 */
export async function PUT(
  permintaan: NextRequest,
  konteks: KonteksRuteDetailKabar
) {
  try {
    const { sesi, responsError } = await wajibAdmin();
    if (responsError || !sesi) {
      return responsError;
    }

    const { id, idKabar } = await konteks.params;
    const idKampanye = parseIdPositif(id);
    const idKabarAngka = parseIdPositif(idKabar);
    if (!idKampanye || !idKabarAngka) {
      return responsGagal("Parameter ID kampanye atau kabar tidak valid.", 400);
    }

    const kabarLama = await prisma.kabarKampanye.findFirst({
      where: {
        id: idKabarAngka,
        idKampanye,
      },
      select: { id: true },
    });

    if (!kabarLama) {
      return responsGagal("Kabar kampanye tidak ditemukan.", 404);
    }

    let isiPermintaan: unknown;
    try {
      isiPermintaan = await permintaan.json();
    } catch {
      return responsGagal("Format data permintaan harus berupa JSON valid.", 400);
    }

    const hasilValidasi = skemaKabarKampanye.safeParse(isiPermintaan);
    if (!hasilValidasi.success) {
      return responsGagal(
        "Data pembaruan kabar belum valid. Periksa kembali judul dan isi laporan.",
        400,
        hasilValidasi.error.flatten().fieldErrors
      );
    }

    const kabarTerbaru = await prisma.kabarKampanye.update({
      where: { id: idKabarAngka },
      data: {
        judul: hasilValidasi.data.judul,
        isi: hasilValidasi.data.isi,
      },
    });

    return responsSukses(
      {
        kabar: {
          id: kabarTerbaru.id,
          idKampanye: kabarTerbaru.idKampanye,
          judul: kabarTerbaru.judul,
          isi: kabarTerbaru.isi,
          namaAdmin: sesi.nama,
          dibuatPada: kabarTerbaru.dibuatPada.toISOString(),
          diperbaruiPada: kabarTerbaru.diperbaruiPada.toISOString(),
        },
      },
      "Kabar kampanye berhasil diperbarui.",
      200
    );
  } catch (galat) {
    console.error("Galat pada PUT /api/kampanye/[id]/kabar/[idKabar]:", galat);
    return responsGagal(
      "Terjadi kesalahan pada server saat memperbarui kabar kampanye.",
      500
    );
  }
}

/**
 * DELETE /api/kampanye/[id]/kabar/[idKabar]
 * Menghapus kabar terbaru dari kampanye tertentu (khusus ADMIN).
 */
export async function DELETE(
  _permintaan: NextRequest,
  konteks: KonteksRuteDetailKabar
) {
  try {
    const { responsError } = await wajibAdmin();
    if (responsError) {
      return responsError;
    }

    const { id, idKabar } = await konteks.params;
    const idKampanye = parseIdPositif(id);
    const idKabarAngka = parseIdPositif(idKabar);
    if (!idKampanye || !idKabarAngka) {
      return responsGagal("Parameter ID kampanye atau kabar tidak valid.", 400);
    }

    const kabarLama = await prisma.kabarKampanye.findFirst({
      where: {
        id: idKabarAngka,
        idKampanye,
      },
      select: { id: true },
    });

    if (!kabarLama) {
      return responsGagal("Kabar kampanye tidak ditemukan.", 404);
    }

    await prisma.kabarKampanye.delete({
      where: { id: idKabarAngka },
    });

    return responsSukses(null, "Kabar kampanye berhasil dihapus.", 200);
  } catch (galat) {
    console.error(
      "Galat pada DELETE /api/kampanye/[id]/kabar/[idKabar]:",
      galat
    );
    return responsGagal(
      "Terjadi kesalahan pada server saat menghapus kabar kampanye.",
      500
    );
  }
}
