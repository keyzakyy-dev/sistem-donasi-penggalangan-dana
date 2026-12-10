import { NextRequest } from "next/server";
import { wajibAdmin } from "@/lib/autentikasi";
import { ambilDaftarKampanye } from "@/lib/kampanye";
import { prisma } from "@/lib/prisma";
import { responsGagal, responsSukses } from "@/lib/respons";
import { skemaKampanye } from "@/validasi/kampanye";

/**
 * GET /api/kampanye
 * Mengambil seluruh daftar kampanye donasi beserta kalkulasi dana terverifikasi.
 */
export async function GET(permintaan: NextRequest) {
  try {
    const { searchParams } = permintaan.nextUrl;
    const pencarian = searchParams.get("pencarian") ?? undefined;
    const kategori = searchParams.get("kategori") ?? undefined;

    const daftarKampanye = await ambilDaftarKampanye({ pencarian, kategori });

    return responsSukses(
      { daftarKampanye },
      "Daftar kampanye berhasil diambil.",
      200
    );
  } catch (galat) {
    console.error("Galat pada GET /api/kampanye:", galat);
    return responsGagal(
      "Terjadi kesalahan pada server saat mengambil daftar kampanye.",
      500
    );
  }
}

/**
 * POST /api/kampanye
 * Membuat kampanye donasi baru (khusus peran ADMIN).
 */
export async function POST(permintaan: NextRequest) {
  try {
    const { sesi, responsError } = await wajibAdmin();
    if (responsError || !sesi) {
      return responsError;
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
        "Data kampanye belum valid. Periksa kembali kolom yang ditandai.",
        400,
        hasilValidasi.error.flatten().fieldErrors
      );
    }

    const data = hasilValidasi.data;

    // Tetapkan batas waktu ke akhir hari lokal (23:59:59) jika input hanya tanggal YYYY-MM-DD
    const tanggalBatasWaktu = /^\d{4}-\d{2}-\d{2}$/.test(data.batasWaktu)
      ? new Date(`${data.batasWaktu}T23:59:59.000+07:00`)
      : new Date(data.batasWaktu);

    if (tanggalBatasWaktu.getTime() <= Date.now()) {
      return responsGagal(
        "Batas waktu penggalangan dana harus lebih dari waktu saat ini.",
        400,
        {
          batasWaktu: [
            "Batas waktu penggalangan harus tanggal hari ini atau mendatang.",
          ],
        }
      );
    }

    const kampanyeBaru = await prisma.kampanye.create({
      data: {
        idAdmin: sesi.id,
        judul: data.judul,
        deskripsi: data.deskripsi,
        kategori: data.kategori,
        targetDana: data.targetDana,
        batasWaktu: tanggalBatasWaktu,
        gambarSampul: data.gambarSampul,
      },
    });

    return responsSukses(
      {
        kampanye: {
          id: kampanyeBaru.id,
          judul: kampanyeBaru.judul,
          deskripsi: kampanyeBaru.deskripsi,
          kategori: kampanyeBaru.kategori,
          targetDana: Number(kampanyeBaru.targetDana),
          batasWaktu: kampanyeBaru.batasWaktu.toISOString(),
          gambarSampul: kampanyeBaru.gambarSampul,
          dibuatPada: kampanyeBaru.dibuatPada.toISOString(),
        },
      },
      "Kampanye donasi baru berhasil dibuat.",
      201
    );
  } catch (galat) {
    console.error("Galat pada POST /api/kampanye:", galat);
    return responsGagal(
      "Terjadi kesalahan pada server saat membuat kampanye baru.",
      500
    );
  }
}
