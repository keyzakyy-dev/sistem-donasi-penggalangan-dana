import { NextRequest } from "next/server";
import { wajibAdmin } from "@/lib/autentikasi";
import { prisma } from "@/lib/prisma";
import { responsGagal, responsSukses } from "@/lib/respons";
import { skemaKabarKampanye } from "@/validasi/kampanye";

interface KonteksRuteKabar {
  params: Promise<{ id: string }>;
}

function parseIdPositif(teksId: string): number | null {
  const angka = Number(teksId);
  return Number.isInteger(angka) && angka > 0 ? angka : null;
}

/**
 * GET /api/kampanye/[id]/kabar
 * Mengambil seluruh kabar terbaru dari suatu kampanye secara kronologis (terbaru di atas).
 */
export async function GET(
  _permintaan: NextRequest,
  konteks: KonteksRuteKabar
) {
  try {
    const { id } = await konteks.params;
    const idKampanye = parseIdPositif(id);
    if (!idKampanye) {
      return responsGagal("ID kampanye tidak valid.", 400);
    }

    const kampanyeAda = await prisma.kampanye.findUnique({
      where: { id: idKampanye },
      select: { id: true },
    });

    if (!kampanyeAda) {
      return responsGagal("Kampanye tidak ditemukan.", 404);
    }

    const daftarKabar = await prisma.kabarKampanye.findMany({
      where: { idKampanye },
      include: {
        admin: {
          select: { nama: true },
        },
      },
      orderBy: {
        dibuatPada: "desc",
      },
    });

    return responsSukses(
      {
        daftarKabar: daftarKabar.map((kabar) => ({
          id: kabar.id,
          idKampanye: kabar.idKampanye,
          judul: kabar.judul,
          isi: kabar.isi,
          namaAdmin: kabar.admin.nama,
          dibuatPada: kabar.dibuatPada.toISOString(),
          diperbaruiPada: kabar.diperbaruiPada.toISOString(),
        })),
      },
      "Daftar kabar terbaru kampanye berhasil diambil.",
      200
    );
  } catch (galat) {
    console.error("Galat pada GET /api/kampanye/[id]/kabar:", galat);
    return responsGagal(
      "Terjadi kesalahan pada server saat mengambil kabar kampanye.",
      500
    );
  }
}

/**
 * POST /api/kampanye/[id]/kabar
 * Menambahkan kabar terbaru penyaluran dana pada kampanye (khusus ADMIN).
 */
export async function POST(
  permintaan: NextRequest,
  konteks: KonteksRuteKabar
) {
  try {
    const { sesi, responsError } = await wajibAdmin();
    if (responsError || !sesi) {
      return responsError;
    }

    const { id } = await konteks.params;
    const idKampanye = parseIdPositif(id);
    if (!idKampanye) {
      return responsGagal("ID kampanye tidak valid.", 400);
    }

    const kampanyeAda = await prisma.kampanye.findUnique({
      where: { id: idKampanye },
      select: { id: true },
    });

    if (!kampanyeAda) {
      return responsGagal("Kampanye tidak ditemukan.", 404);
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
        "Data kabar terbaru belum valid. Periksa kembali judul dan isi laporan.",
        400,
        hasilValidasi.error.flatten().fieldErrors
      );
    }

    const kabarBaru = await prisma.kabarKampanye.create({
      data: {
        idKampanye,
        idAdmin: sesi.id,
        judul: hasilValidasi.data.judul,
        isi: hasilValidasi.data.isi,
      },
    });

    return responsSukses(
      {
        kabar: {
          id: kabarBaru.id,
          idKampanye: kabarBaru.idKampanye,
          judul: kabarBaru.judul,
          isi: kabarBaru.isi,
          namaAdmin: sesi.nama,
          dibuatPada: kabarBaru.dibuatPada.toISOString(),
          diperbaruiPada: kabarBaru.diperbaruiPada.toISOString(),
        },
      },
      "Kabar terbaru kampanye berhasil dipublikasikan.",
      201
    );
  } catch (galat) {
    console.error("Galat pada POST /api/kampanye/[id]/kabar:", galat);
    return responsGagal(
      "Terjadi kesalahan pada server saat menambahkan kabar kampanye.",
      500
    );
  }
}
