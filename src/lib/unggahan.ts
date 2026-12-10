import crypto from "crypto";
import fs from "fs/promises";
import path from "path";

export const UKURAN_MAKS_GAMBAR_BYTE = 2 * 1024 * 1024; // 2 MB

export const TIPE_MIME_DIIZINKAN = [
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;

type TipeMimeGambar = (typeof TIPE_MIME_DIIZINKAN)[number];

const PETA_EKSTENSI_MIME: Record<TipeMimeGambar, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

const PETA_MIME_EKSTENSI: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
};

const DAFTAR_SAMPUL_BAWAAN = new Set([
  "sampul-bencana-banjir.png",
  "sampul-pendidikan-sekolah.png",
  "sampul-kesehatan-medis.png",
  "sampul-kemanusiaan-sembako.png",
]);

const FOLDER_UNGGAHAN = path.resolve(process.cwd(), "uploads");

/**
 * Mendeteksi tipe gambar asli berdasarkan signature bytes (magic bytes) file.
 */
function deteksiTipeGambarDariBuffer(buffer: Buffer): TipeMimeGambar | null {
  if (buffer.length < 12) {
    return null;
  }

  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return "image/jpeg";
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return "image/png";
  }

  // WebP: RIFF....WEBP
  if (
    buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
    buffer.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return "image/webp";
  }

  return null;
}

/**
 * Memvalidasi nama file agar hanya terdiri dari karakter aman dan tidak mengandung path traversal.
 */
export function validasiNamaFileAman(namaFile: string): string | null {
  if (!/^[a-zA-Z0-9_-]+\.(jpg|jpeg|png|webp)$/i.test(namaFile)) {
    return null;
  }

  const jalurLengkap = path.resolve(FOLDER_UNGGAHAN, namaFile);
  if (!jalurLengkap.startsWith(`${FOLDER_UNGGAHAN}${path.sep}`)) {
    return null;
  }

  return jalurLengkap;
}

/**
 * Mengambil tipe MIME berdasarkan ekstensi nama file gambar.
 */
export function ambilMimeDariNamaFile(namaFile: string): string {
  const ekstensi = path.extname(namaFile).toLowerCase();
  return PETA_MIME_EKSTENSI[ekstensi] ?? "application/octet-stream";
}

/**
 * Memvalidasi file gambar unggahan (JPG, PNG, WebP maksimal 2 MB) dan menyimpannya ke folder uploads/.
 */
async function simpanGambarUnggahan(
  file: File,
  awalanNamaFile: string,
  labelGambar: string
): Promise<
  | { sukses: true; namaFile: string; url: string }
  | { sukses: false; pesan: string }
> {
  if (!file || file.size === 0) {
    return {
      sukses: false,
      pesan: `File ${labelGambar} tidak boleh kosong.`,
    };
  }

  if (file.size > UKURAN_MAKS_GAMBAR_BYTE) {
    return {
      sukses: false,
      pesan: `Ukuran ${labelGambar} melebihi batas maksimal 2 MB.`,
    };
  }

  if (!TIPE_MIME_DIIZINKAN.includes(file.type as TipeMimeGambar)) {
    return {
      sukses: false,
      pesan: "Format gambar tidak didukung. Gunakan file JPG, PNG, atau WebP.",
    };
  }

  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);
  const tipeAsli = deteksiTipeGambarDariBuffer(buffer);

  if (!tipeAsli) {
    return {
      sukses: false,
      pesan:
        "Isi file bukan gambar JPG, PNG, atau WebP yang valid. Silakan pilih gambar lain.",
    };
  }

  const ekstensi = PETA_EKSTENSI_MIME[tipeAsli];
  const namaFile = `${awalanNamaFile}-${crypto.randomUUID()}.${ekstensi}`;

  await fs.mkdir(FOLDER_UNGGAHAN, { recursive: true });
  const jalurSimpan = path.join(FOLDER_UNGGAHAN, namaFile);
  await fs.writeFile(jalurSimpan, buffer);

  return {
    sukses: true,
    namaFile,
    url: `/api/unggahan/${namaFile}`,
  };
}

/**
 * Memvalidasi file unggahan gambar sampul kampanye dan menyimpannya ke folder uploads/.
 */
export async function simpanGambarSampul(file: File): Promise<
  | { sukses: true; namaFile: string; url: string }
  | { sukses: false; pesan: string }
> {
  return simpanGambarUnggahan(file, "sampul", "gambar sampul");
}

/**
 * Memvalidasi file unggahan bukti transfer donasi dan menyimpannya ke folder uploads/.
 */
export async function simpanBuktiTransfer(file: File): Promise<
  | { sukses: true; namaFile: string; url: string }
  | { sukses: false; pesan: string }
> {
  return simpanGambarUnggahan(file, "bukti", "bukti transfer");
}

/**
 * Menghapus file sampul unggahan lama jika diganti atau kampanye dihapus.
 * File sampul bawaan seed tidak ikut dihapus agar data awal tetap aman.
 */
export async function hapusGambarSampulJikaBukanBawaan(
  urlGambar: string
): Promise<void> {
  const awalan = "/api/unggahan/";
  if (!urlGambar.startsWith(awalan)) {
    return;
  }

  const namaFile = urlGambar.slice(awalan.length);
  if (DAFTAR_SAMPUL_BAWAAN.has(namaFile)) {
    return;
  }

  const jalurAman = validasiNamaFileAman(namaFile);
  if (!jalurAman) {
    return;
  }

  try {
    await fs.unlink(jalurAman);
  } catch {
    // Abaikan jika file sudah tidak ditemukan di disk
  }
}
