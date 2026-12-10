import { z } from "zod";

/**
 * Skema validasi pendaftaran akun Donatur baru (dipakai bersama di client & server).
 */
export const skemaDaftar = z
  .object({
    nama: z
      .string()
      .trim()
      .min(3, "Nama lengkap minimal 3 karakter.")
      .max(100, "Nama lengkap maksimal 100 karakter."),
    email: z
      .string()
      .trim()
      .toLowerCase()
      .email("Format alamat email tidak valid.")
      .max(150, "Email maksimal 150 karakter."),
    kataSandi: z
      .string()
      .min(8, "Kata sandi minimal 8 karakter.")
      .max(100, "Kata sandi maksimal 100 karakter."),
    konfirmasiKataSandi: z
      .string()
      .min(1, "Konfirmasi kata sandi wajib diisi."),
  })
  .refine((data) => data.kataSandi === data.konfirmasiKataSandi, {
    message: "Konfirmasi kata sandi tidak cocok dengan kata sandi.",
    path: ["konfirmasiKataSandi"],
  });

/**
 * Skema validasi masuk ke akun (Admin maupun Donatur).
 */
export const skemaMasuk = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email("Format alamat email tidak valid."),
  kataSandi: z.string().min(1, "Kata sandi wajib diisi."),
});

export type InputDaftar = z.infer<typeof skemaDaftar>;
export type InputMasuk = z.infer<typeof skemaMasuk>;
