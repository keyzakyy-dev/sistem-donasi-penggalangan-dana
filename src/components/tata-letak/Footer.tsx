import Link from "next/link";
import { HeartHandshake } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-slate-200/80 bg-white text-slate-900">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12 md:items-start">
          {/* Kolom Kiri: Identitas brand */}
          <div className="space-y-3 md:col-span-6">
            <Link
              href="/"
              className="inline-flex items-center gap-2.5 text-[#00172f] transition-opacity hover:opacity-90"
            >
              <HeartHandshake className="size-7 shrink-0 text-[#0ea5e9]" />
              <span className="text-base font-bold tracking-tight">
                Peduli
                <span className="font-medium text-[#0284c7]">Bersama</span>
              </span>
            </Link>

            <p className="max-w-sm text-sm leading-relaxed text-slate-500">
              Platform penggalangan dana sosial dengan verifikasi donasi dan
              pelaporan penyaluran yang terbuka.
            </p>
          </div>

          {/* Kolom Kanan: Navigasi ringkas */}
          <div className="grid grid-cols-2 gap-8 md:col-span-6 md:ml-auto md:w-full md:max-w-sm">
            <div className="space-y-3">
              <p className="text-xs font-semibold tracking-wide text-slate-900 uppercase">
                Platform
              </p>
              <ul className="space-y-2.5 text-sm text-slate-500">
                <li>
                  <Link
                    href="/"
                    className="transition-colors hover:text-[#0284c7]"
                  >
                    Beranda
                  </Link>
                </li>
                <li>
                  <Link
                    href="/#daftar-kampanye"
                    className="transition-colors hover:text-[#0284c7]"
                  >
                    Daftar Kampanye
                  </Link>
                </li>
                <li>
                  <Link
                    href="/donasi-saya"
                    className="transition-colors hover:text-[#0284c7]"
                  >
                    Riwayat Donasi
                  </Link>
                </li>
              </ul>
            </div>

            <div className="space-y-3">
              <p className="text-xs font-semibold tracking-wide text-slate-900 uppercase">
                Akun
              </p>
              <ul className="space-y-2.5 text-sm text-slate-500">
                <li>
                  <Link
                    href="/masuk"
                    className="transition-colors hover:text-[#0284c7]"
                  >
                    Masuk
                  </Link>
                </li>
                <li>
                  <Link
                    href="/daftar"
                    className="transition-colors hover:text-[#0284c7]"
                  >
                    Daftar Donatur
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-slate-100 pt-6 text-xs text-slate-400 sm:flex-row sm:items-center sm:justify-between">
          <p>
            Kelompok 5 (Kategori 14): Sistem Donasi &amp; Penggalangan Dana
            Sosial
          </p>
          <p>Praktikum Pemrograman Web</p>
        </div>
      </div>
    </footer>
  );
}
