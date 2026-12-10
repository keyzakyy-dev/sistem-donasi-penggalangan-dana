import { ambilSesiPengguna } from "@/lib/autentikasi";
import { responsGagal, responsSukses } from "@/lib/respons";

/**
 * GET /api/autentikasi/saya
 * Mengembalikan data profil pengguna yang sedang masuk berdasarkan sesi aktif.
 */
export async function GET() {
  try {
    const sesi = await ambilSesiPengguna();
    if (!sesi) {
      return responsGagal(
        "Sesi tidak ditemukan atau sudah berakhir. Silakan masuk kembali.",
        401
      );
    }

    return responsSukses(
      { pengguna: sesi },
      "Data sesi pengguna berhasil diambil.",
      200
    );
  } catch (galat) {
    console.error("Galat pada GET /api/autentikasi/saya:", galat);
    return responsGagal(
      "Terjadi kesalahan pada server saat memeriksa sesi pengguna.",
      500
    );
  }
}
