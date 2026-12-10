import { SignJWT } from "jose/jwt/sign";
import { jwtVerify } from "jose/jwt/verify";
import type { PeranPengguna, SesiPengguna } from "@/tipe/indeks";

export const NAMA_COOKIE_SESI = "sesi_donasi_k5";
export const MASA_BERLAKU_SESI_DETIK = 60 * 60 * 24 * 7; // 7 hari

/**
 * Mengambil kunci rahasia JWT dalam format Uint8Array yang kompatibel dengan Edge Runtime.
 */
function ambilKunciRahasiaJwt(): Uint8Array {
  const rahasia = process.env.RAHASIA_JWT;
  if (!rahasia || rahasia.length < 16) {
    throw new Error(
      "Variabel lingkungan RAHASIA_JWT belum diatur atau terlalu pendek."
    );
  }
  return new TextEncoder().encode(rahasia);
}

/**
 * Membuat token JWT bertanda tangan HS256 berisi informasi sesi pengguna.
 */
export async function buatTokenSesi(pengguna: SesiPengguna): Promise<string> {
  const kunci = ambilKunciRahasiaJwt();

  return new SignJWT({
    nama: pengguna.nama,
    email: pengguna.email,
    peran: pengguna.peran,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(String(pengguna.id))
    .setIssuedAt()
    .setExpirationTime(`${MASA_BERLAKU_SESI_DETIK}s`)
    .sign(kunci);
}

/**
 * Memverifikasi token JWT dan mengembalikan data sesi pengguna jika valid.
 */
export async function verifikasiTokenSesi(
  token: string
): Promise<SesiPengguna | null> {
  try {
    const kunci = ambilKunciRahasiaJwt();
    const { payload } = await jwtVerify(token, kunci);

    const id = Number(payload.sub);
    const nama = typeof payload.nama === "string" ? payload.nama : "";
    const email = typeof payload.email === "string" ? payload.email : "";
    const peran = payload.peran;

    if (
      !Number.isInteger(id) ||
      id <= 0 ||
      !nama ||
      !email ||
      (peran !== "ADMIN" && peran !== "DONATUR")
    ) {
      return null;
    }

    return {
      id,
      nama,
      email,
      peran: peran as PeranPengguna,
    };
  } catch {
    return null;
  }
}

/**
 * Memvalidasi path tujuan redirect agar hanya mengarah ke rute internal aplikasi.
 */
export function sanitasiTujuanRedirect(tujuan: string | null): string | null {
  if (!tujuan) {
    return null;
  }
  if (!tujuan.startsWith("/") || tujuan.startsWith("//")) {
    return null;
  }
  return tujuan;
}
