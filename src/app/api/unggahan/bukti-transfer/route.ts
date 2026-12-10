import { NextRequest } from "next/server";
import { wajibMasuk } from "@/lib/autentikasi";
import { responsGagal, responsSukses } from "@/lib/respons";
import { simpanBuktiTransfer } from "@/lib/unggahan";

/**
 * POST /api/unggahan/bukti-transfer
 * Mengunggah file gambar bukti transfer donasi oleh pengguna yang sudah masuk.
 */
export async function POST(permintaan: NextRequest) {
  try {
    const { responsError } = await wajibMasuk();
    if (responsError) {
      return responsError;
    }

    const formData = await permintaan.formData();
    const berkas = formData.get("file");

    if (!(berkas instanceof File)) {
      return responsGagal(
        "File gambar bukti transfer wajib disertakan pada kolom 'file'.",
        400
      );
    }

    const hasilSimpan = await simpanBuktiTransfer(berkas);
    if (!hasilSimpan.sukses) {
      return responsGagal(hasilSimpan.pesan, 400);
    }

    return responsSukses(
      {
        namaFile: hasilSimpan.namaFile,
        url: hasilSimpan.url,
      },
      "Bukti transfer berhasil diunggah.",
      201
    );
  } catch (galat) {
    console.error("Galat pada POST /api/unggahan/bukti-transfer:", galat);
    return responsGagal(
      "Terjadi kesalahan pada server saat mengunggah bukti transfer.",
      500
    );
  }
}
