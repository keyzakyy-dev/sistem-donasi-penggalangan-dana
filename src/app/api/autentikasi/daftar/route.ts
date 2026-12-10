import { PeranPengguna } from "@prisma/client";
import { NextRequest } from "next/server";
import { hashKataSandi, simpanCookieSesi } from "@/lib/autentikasi";
import { prisma } from "@/lib/prisma";
import { responsGagal, responsSukses } from "@/lib/respons";
import { skemaDaftar } from "@/validasi/autentikasi";

/**
 * POST /api/autentikasi/daftar
 * Mendaftarkan akun Donatur baru secara publik.
 * Peran selalu ditetapkan secara eksplisit sebagai DONATUR di sisi server.
 */
export async function POST(permintaan: NextRequest) {
  try {
    let isiPermintaan: unknown;
    try {
      isiPermintaan = await permintaan.json();
    } catch {
      return responsGagal("Format data permintaan harus berupa JSON valid.", 400);
    }

    const hasilValidasi = skemaDaftar.safeParse(isiPermintaan);
    if (!hasilValidasi.success) {
      return responsGagal(
        "Data pendaftaran belum valid. Periksa kembali kolom yang ditandai.",
        400,
        hasilValidasi.error.flatten().fieldErrors
      );
    }

    const { nama, email, kataSandi } = hasilValidasi.data;

    const penggunaSudahAda = await prisma.pengguna.findUnique({
      where: { email },
      select: { id: true },
    });

    if (penggunaSudahAda) {
      return responsGagal(
        "Alamat email sudah terdaftar. Silakan gunakan email lain atau masuk ke akun Anda.",
        409,
        { email: ["Alamat email sudah terdaftar."] }
      );
    }

    const hashSandi = await hashKataSandi(kataSandi);

    const penggunaBaru = await prisma.pengguna.create({
      data: {
        nama,
        email,
        kataSandi: hashSandi,
        peran: PeranPengguna.DONATUR,
      },
      select: {
        id: true,
        nama: true,
        email: true,
        peran: true,
      },
    });

    await simpanCookieSesi({
      id: penggunaBaru.id,
      nama: penggunaBaru.nama,
      email: penggunaBaru.email,
      peran: penggunaBaru.peran,
    });

    return responsSukses(
      { pengguna: penggunaBaru },
      "Pendaftaran berhasil. Selamat datang di PeduliBersama!",
      201
    );
  } catch (galat) {
    console.error("Galat pada POST /api/autentikasi/daftar:", galat);
    return responsGagal(
      "Terjadi kesalahan pada server saat memproses pendaftaran.",
      500
    );
  }
}
