import { NextRequest } from "next/server";
import { wajibAdmin } from "@/lib/autentikasi";
import { ambilDetailKampanye } from "@/lib/kampanye";
import { prisma } from "@/lib/prisma";
import { responsGagal, responsSukses } from "@/lib/respons";
import { hapusGambarSampulJikaBukanBawaan } from "@/lib/unggahan";
import { skemaKampanye } from "@/validasi/kampanye";

interface KonteksRuteKampanye {
  params: Promise<{ id: string }>;
}

function parseIdPositif(teksId: string): number | null {
  const angka = Number(teksId);
  if (!Number.isInteger(angka) || angka <= 0) {
    return null;
  }
  return angka;
}

/**
 * GET /api/kampanye/[id]
 * Mengambil detail lengkap satu kampanye beserta kabar terbaru dan dukungan publik.
 */
export async function GET(
  _permintaan: NextRequest,
  konteks: KonteksRuteKampanye
) {
  try {
    const { id } = await konteks.params;
    const idKampanye = parseIdPositif(id);
    if (!idKampanye) {
      return responsGagal("ID kampanye tidak valid.", 400);
    }

    const kampanye = await ambilDetailKampanye(idKampanye);
    if (!kampanye) {
      return responsGagal("Kampanye tidak ditemukan.", 404);
    }

    return responsSukses(
      { kampanye },
      "Detail kampanye berhasil diambil.",
      200
    );
  } catch (galat) {
    console.error("Galat pada GET /api/kampanye/[id]:", galat);
    return responsGagal(
      "Terjadi kesalahan pada server saat mengambil detail kampanye.",
      500
    );
  }
}

/**
 * PUT /api/kampanye/[id]
 * Memperbarui data kampanye donasi (khusus peran ADMIN).
 */
export async function PUT(
  permintaan: NextRequest,
  konteks: KonteksRuteKampanye
) {
  try {
    const { responsError } = await wajibAdmin();
    if (responsError) {
      return responsError;
    }

    const { id } = await konteks.params;
    const idKampanye = parseIdPositif(id);
    if (!idKampanye) {
      return responsGagal("ID kampanye tidak valid.", 400);
    }

    const kampanyeLama = await prisma.kampanye.findUnique({
      where: { id: idKampanye },
      select: { id: true, gambarSampul: true },
    });

    if (!kampanyeLama) {
      return responsGagal("Kampanye tidak ditemukan.", 404);
    }

    let isiPermintaan: unknown;
    try {
      isiPermintaan = await permintaan.json();
    } catch {
      return responsGagal("Format data permintaan harus berupa JSON valid.", 400);
    }

    const hasilValidasi = skemaKampanye.safeParse(isiPermintaan);
    if (!hasilValidasi.success) {
      return responsGagal(
        "Data pembaruan kampanye belum valid. Periksa kembali kolom yang ditandai.",
        400,
        hasilValidasi.error.flatten().fieldErrors
      );
    }

    const data = hasilValidasi.data;
    const tanggalBatasWaktu = /^\d{4}-\d{2}-\d{2}$/.test(data.batasWaktu)
      ? new Date(`${data.batasWaktu}T23:59:59.000+07:00`)
      : new Date(data.batasWaktu);

    const kampanyeTerbaru = await prisma.kampanye.update({
      where: { id: idKampanye },
      data: {
        judul: data.judul,
        deskripsi: data.deskripsi,
        kategori: data.kategori,
        targetDana: data.targetDana,
        batasWaktu: tanggalBatasWaktu,
        gambarSampul: data.gambarSampul,
      },
    });

    if (kampanyeLama.gambarSampul !== data.gambarSampul) {
      await hapusGambarSampulJikaBukanBawaan(kampanyeLama.gambarSampul);
    }

    return responsSukses(
      {
        kampanye: {
          id: kampanyeTerbaru.id,
          judul: kampanyeTerbaru.judul,
          deskripsi: kampanyeTerbaru.deskripsi,
          kategori: kampanyeTerbaru.kategori,
          targetDana: Number(kampanyeTerbaru.targetDana),
          batasWaktu: kampanyeTerbaru.batasWaktu.toISOString(),
          gambarSampul: kampanyeTerbaru.gambarSampul,
          diperbaruiPada: kampanyeTerbaru.diperbaruiPada.toISOString(),
        },
      },
      "Perubahan data kampanye berhasil disimpan.",
      200
    );
  } catch (galat) {
    console.error("Galat pada PUT /api/kampanye/[id]:", galat);
    return responsGagal(
      "Terjadi kesalahan pada server saat memperbarui kampanye.",
      500
    );
  }
}

/**
 * DELETE /api/kampanye/[id]
 * Menghapus kampanye donasi beserta relasi terkait (khusus peran ADMIN).
 */
export async function DELETE(
  _permintaan: NextRequest,
  konteks: KonteksRuteKampanye
) {
  try {
    const { responsError } = await wajibAdmin();
    if (responsError) {
      return responsError;
    }

    const { id } = await konteks.params;
    const idKampanye = parseIdPositif(id);
    if (!idKampanye) {
      return responsGagal("ID kampanye tidak valid.", 400);
    }

    const kampanye = await prisma.kampanye.findUnique({
      where: { id: idKampanye },
      select: { id: true, gambarSampul: true },
    });

    if (!kampanye) {
      return responsGagal("Kampanye tidak ditemukan.", 404);
    }

    await prisma.kampanye.delete({
      where: { id: idKampanye },
    });

    await hapusGambarSampulJikaBukanBawaan(kampanye.gambarSampul);

    return responsSukses(null, "Kampanye berhasil dihapus.", 200);
  } catch (galat) {
    console.error("Galat pada DELETE /api/kampanye/[id]:", galat);
    return responsGagal(
      "Terjadi kesalahan pada server saat menghapus kampanye.",
      500
    );
  }
}
