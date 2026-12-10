import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Menggabungkan nama kelas Tailwind CSS secara aman tanpa konflik utilitas.
 */
export function cn(...daftarKelas: ClassValue[]) {
  return twMerge(clsx(daftarKelas));
}
