"use client";

import { Toaster } from "sonner";

/**
 * Pembungkus komponen Toaster di sisi client dengan posisi tengah atas
 * tepat di bawah Navbar (tinggi 64px) agar notifikasi tidak menutupi
 * tombol navigasi, tombol aksi kanan, sidebar kiri, maupun tautan footer.
 */
export function NotifikasiToast() {
  return (
    <Toaster
      position="top-center"
      offset={{ top: 74 }}
      mobileOffset={{ top: 72 }}
      duration={3500}
      richColors
      closeButton
    />
  );
}
