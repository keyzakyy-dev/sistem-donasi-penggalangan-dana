import { NextRequest } from "next/server";
import { simpanCookieSesi, verifikasiKataSandi } from "@/lib/autentikasi";
import { prisma } from "@/lib/prisma";
import { responsGagal, responsSukses } from "@/lib/respons";
import { skemaMasuk } from "@/validasi/autentikasi";

/**
 * POST /api/autentikasi/masuk
 * Memverifikasi email dan kata sandi pengguna lalu menyimpan sesi pada HTTP-only cookie.
 */
export async function POST(permintaan: NextRequest) {
  try {
    let isiPermintaan: unknown;
    try {
      isiPermintaan = await permintaan.json();
    } catch {
      return responsGagal("Format data permintaan harus berupa JSON valid.", 400);
    }

    const hasilValidasi = skemaMasuk.safeParse(isiPermintaan);
    if (!hasilValidasi.success) {
      return responsGagal(
        "Data masuk belum valid. Periksa kembali email dan kata sandi Anda.",
        400,
        hasilValidasi.error.flatten().fieldErrors
      );
    }

    const { email, kataSandi } = hasilValidasi.data;

    const pengguna = await prisma.pengguna.findUnique({
      where: { email },
      select: {
        id: true,
        nama: true,
        email: true,
        kataSandi: true,
        peran: true,
      },
    });

    if (!pengguna) {
      return responsGagal("Email atau kata sandi tidak sesuai.", 401);
    }

    const sandiCocok = await verifikasiKataSandi(kataSandi, pengguna.kataSandi);
    if (!sandiCocok) {
      return responsGagal("Email atau kata sandi tidak sesuai.", 401);
    }

    const dataSesi = {
      id: pengguna.id,
      nama: pengguna.nama,
      email: pengguna.email,
      peran: pengguna.peran,
    };

    await simpanCookieSesi(dataSesi);

    return responsSukses(
      { pengguna: dataSesi },
      `Selamat datang kembali, ${pengguna.nama}!`,
      200
    );
  } catch (galat) {
    console.error("Galat pada POST /api/autentikasi/masuk:", galat);
    return responsGagal(
      "Terjadi kesalahan pada server saat memproses masuk akun.",
      500
    );
  }
}
