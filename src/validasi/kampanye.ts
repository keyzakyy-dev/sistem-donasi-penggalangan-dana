import { z } from "zod";
import { DAFTAR_KATEGORI_KAMPANYE } from "@/tipe/indeks";

/**
 * Skema validasi pembuatan dan pembaruan kampanye donasi (client & server).
 */
export const skemaKampanye = z.object({
  judul: z
    .string()
    .trim()
    .min(5, "Judul kampanye minimal 5 karakter.")
    .max(150, "Judul kampanye maksimal 150 karakter."),
  deskripsi: z
    .string()
    .trim()
    .min(20, "Deskripsi cerita kampanye minimal 20 karakter.")
    .max(10000, "Deskripsi cerita maksimal 10.000 karakter."),
  kategori: z.enum(DAFTAR_KATEGORI_KAMPANYE, {
    error: "Pilih kategori kampanye yang tersedia.",
  }),
  targetDana: z
    .number({
      error: "Target dana wajib berupa angka yang valid.",
    })
    .int("Target dana harus berupa bilangan bulat Rupiah.")
    .min(100000, "Target dana minimal Rp 100.000.")
    .max(1000000000000, "Target dana melebihi batas maksimum."),
  batasWaktu: z
    .string()
    .trim()
    .min(1, "Batas waktu penggalangan wajib diisi.")
    .refine((nilai) => !Number.isNaN(Date.parse(nilai)), {
      message: "Format tanggal batas waktu tidak valid.",
    }),
  gambarSampul: z
    .string()
    .trim()
    .min(1, "Gambar sampul kampanye wajib diunggah.")
    .max(255, "Jalur gambar sampul terlalu panjang.")
    .refine((nilai) => nilai.startsWith("/api/unggahan/"), {
      message: "Jalur gambar sampul tidak valid.",
    }),
});

/**
 * Skema validasi pembuatan dan pembaruan Kabar Terbaru kampanye (client & server).
 */
export const skemaKabarKampanye = z.object({
  judul: z
    .string()
    .trim()
    .min(5, "Judul kabar minimal 5 karakter.")
    .max(150, "Judul kabar maksimal 150 karakter."),
  isi: z
    .string()
    .trim()
    .min(10, "Isi laporan penyaluran dana minimal 10 karakter.")
    .max(10000, "Isi laporan maksimal 10.000 karakter."),
});

export type InputKampanye = z.infer<typeof skemaKampanye>;
export type InputKabarKampanye = z.infer<typeof skemaKabarKampanye>;
