import { z } from "zod";

export const DAFTAR_METODE_TRANSFER = [
  "BCA Virtual Account",
  "Mandiri Virtual Account",
  "BNI Virtual Account",
  "BRI Virtual Account",
] as const;

export type MetodeTransfer = (typeof DAFTAR_METODE_TRANSFER)[number];

/**
 * Skema validasi langkah pertama donasi (nominal, opsi anonim, pesan dukungan).
 */
export const skemaLangkahDonasi = z.object({
  idKampanye: z
    .number({
      error: "Kampanye tujuan wajib dipilih.",
    })
    .int("ID kampanye tidak valid.")
    .positive("ID kampanye tidak valid."),
  nominal: z
    .number({
      error: "Nominal donasi wajib berupa angka yang valid.",
    })
    .int("Nominal donasi harus berupa bilangan bulat Rupiah.")
    .min(10000, "Nominal donasi minimal Rp 10.000.")
    .max(1000000000000, "Nominal donasi melebihi batas maksimum."),
  anonim: z.boolean(),
  pesanDukungan: z
    .string()
    .trim()
    .max(500, "Pesan dukungan maksimal 500 karakter.")
    .optional(),
});

/**
 * Skema validasi pengiriman donasi lengkap beserta metode transfer dan bukti transfer wajib.
 */
export const skemaKirimDonasi = skemaLangkahDonasi.extend({
  metodeTransfer: z.enum(DAFTAR_METODE_TRANSFER, {
    error: "Pilih metode pembayaran Virtual Account terlebih dahulu.",
  }),
  buktiTransfer: z
    .string({
      error: "Bukti transfer wajib diunggah.",
    })
    .trim()
    .min(1, "Bukti transfer wajib diunggah.")
    .regex(
      /^\/api\/unggahan\/[a-zA-Z0-9_-]+\.(jpg|jpeg|png|webp)$/i,
      "Format tautan bukti transfer tidak valid."
    ),
});

/**
 * Skema validasi perubahan status verifikasi donasi oleh Admin.
 */
export const skemaVerifikasiDonasi = z.object({
  status: z.enum(["TERVERIFIKASI", "DITOLAK"], {
    error: "Status verifikasi harus bernilai TERVERIFIKASI atau DITOLAK.",
  }),
});

export type InputLangkahDonasi = z.infer<typeof skemaLangkahDonasi>;
export type InputKirimDonasi = z.infer<typeof skemaKirimDonasi>;
export type InputVerifikasiDonasi = z.infer<typeof skemaVerifikasiDonasi>;
