import { NextRequest } from "next/server";
import { wajibAdmin } from "@/lib/autentikasi";
import { responsGagal, responsSukses } from "@/lib/respons";
import { simpanGambarSampul } from "@/lib/unggahan";

/**
 * POST /api/unggahan
 * Mengunggah file gambar sampul kampanye (khusus peran ADMIN).
 */
export async function POST(permintaan: NextRequest) {
  try {
    const { responsError } = await wajibAdmin();
    if (responsError) {
      return responsError;
    }

    const formData = await permintaan.formData();
    const berkas = formData.get("file");

    if (!(berkas instanceof File)) {
      return responsGagal(
        "File gambar sampul wajib disertakan pada kolom 'file'.",
        400
      );
    }

    const hasilSimpan = await simpanGambarSampul(berkas);
    if (!hasilSimpan.sukses) {
      return responsGagal(hasilSimpan.pesan, 400);
    }

    return responsSukses(
      {
        namaFile: hasilSimpan.namaFile,
        url: hasilSimpan.url,
      },
      "Gambar sampul berhasil diunggah.",
      201
    );
  } catch (galat) {
    console.error("Galat pada POST /api/unggahan:", galat);
    return responsGagal(
      "Terjadi kesalahan pada server saat mengunggah gambar sampul.",
      500
    );
  }
}
