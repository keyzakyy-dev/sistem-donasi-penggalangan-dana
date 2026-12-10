import { hapusCookieSesi } from "@/lib/autentikasi";
import { responsGagal, responsSukses } from "@/lib/respons";

/**
 * POST /api/autentikasi/keluar
 * Menghapus cookie sesi pengguna yang sedang aktif.
 */
export async function POST() {
  try {
    await hapusCookieSesi();
    return responsSukses(null, "Anda telah berhasil keluar dari akun.", 200);
  } catch (galat) {
    console.error("Galat pada POST /api/autentikasi/keluar:", galat);
    return responsGagal(
      "Terjadi kesalahan pada server saat keluar dari akun.",
      500
    );
  }
}
