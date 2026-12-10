import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import {
  MASA_BERLAKU_SESI_DETIK,
  NAMA_COOKIE_SESI,
  buatTokenSesi,
  verifikasiTokenSesi,
} from "@/lib/jwt";
import { responsGagal } from "@/lib/respons";
import type { SesiPengguna } from "@/tipe/indeks";

const PUTARAN_HASH_SANDI = 10;

/**
 * Menentukan apakah cookie harus menggunakan atribut Secure (HTTPS).
 * Otomatis aktif saat produksi menggunakan HTTPS (seperti Cloudflare Tunnel),
 * namun tetap berjalan lancar saat uji build lokal pada http://localhost.
 */
function gunakanCookieAman(): boolean {
  if (process.env.NODE_ENV !== "production") {
    return false;
  }
  const urlAplikasi = process.env.URL_APLIKASI ?? "";
  if (urlAplikasi.startsWith("http://localhost") || urlAplikasi.startsWith("http://127.0.0.1")) {
    return false;
  }
  return true;
}

/**
 * Meng-hash kata sandi mentah menggunakan bcryptjs.
 */
export async function hashKataSandi(kataSandi: string): Promise<string> {
  return bcrypt.hash(kataSandi, PUTARAN_HASH_SANDI);
}

/**
 * Membandingkan kata sandi mentah dengan hash tersimpan di basis data.
 */
export async function verifikasiKataSandi(
  kataSandi: string,
  hashTersimpan: string
): Promise<boolean> {
  return bcrypt.compare(kataSandi, hashTersimpan);
}

/**
 * Membuat JWT dan menyimpannya ke dalam HTTP-only cookie.
 */
export async function simpanCookieSesi(pengguna: SesiPengguna): Promise<void> {
  const token = await buatTokenSesi(pengguna);
  const penyimpananCookie = await cookies();

  penyimpananCookie.set(NAMA_COOKIE_SESI, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: gunakanCookieAman(),
    path: "/",
    maxAge: MASA_BERLAKU_SESI_DETIK,
  });
}

/**
 * Menghapus cookie sesi pengguna saat keluar (logout).
 */
export async function hapusCookieSesi(): Promise<void> {
  const penyimpananCookie = await cookies();
  penyimpananCookie.set(NAMA_COOKIE_SESI, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: gunakanCookieAman(),
    path: "/",
    maxAge: 0,
  });
}

/**
 * Membaca dan memverifikasi sesi pengguna saat ini dari cookie,
 * sekaligus memastikan data akun masih aktif di basis data MySQL.
 */
export async function ambilSesiPengguna(): Promise<SesiPengguna | null> {
  const penyimpananCookie = await cookies();
  const token = penyimpananCookie.get(NAMA_COOKIE_SESI)?.value;

  if (!token) {
    return null;
  }

  const hasilVerifikasi = await verifikasiTokenSesi(token);
  if (!hasilVerifikasi) {
    return null;
  }

  const pengguna = await prisma.pengguna.findUnique({
    where: { id: hasilVerifikasi.id },
    select: {
      id: true,
      nama: true,
      email: true,
      peran: true,
    },
  });

  if (!pengguna) {
    return null;
  }

  return {
    id: pengguna.id,
    nama: pengguna.nama,
    email: pengguna.email,
    peran: pengguna.peran,
  };
}

/**
 * Helper otorisasi sisi server untuk endpoint yang mewajibkan pengguna sudah masuk.
 */
export async function wajibMasuk() {
  const sesi = await ambilSesiPengguna();
  if (!sesi) {
    return {
      sesi: null,
      responsError: responsGagal(
        "Anda harus masuk terlebih dahulu untuk mengakses layanan ini.",
        401
      ),
    };
  }
  return { sesi, responsError: null };
}

/**
 * Helper otorisasi sisi server untuk endpoint khusus peran ADMIN.
 */
export async function wajibAdmin() {
  const { sesi, responsError } = await wajibMasuk();
  if (responsError || !sesi) {
    return { sesi: null, responsError };
  }

  if (sesi.peran !== "ADMIN") {
    return {
      sesi: null,
      responsError: responsGagal(
        "Akses ditolak. Fitur ini hanya dapat diakses oleh Admin pengelola.",
        403
      ),
    };
  }

  return { sesi, responsError: null };
}
