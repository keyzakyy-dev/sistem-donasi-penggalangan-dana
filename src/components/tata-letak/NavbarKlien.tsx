"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  HeartHandshake,
  Menu,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import type { SesiPengguna } from "@/tipe/indeks";

interface PropertiNavbarKlien {
  sesi: SesiPengguna | null;
}

export function NavbarKlien({ sesi }: PropertiNavbarKlien) {
  const [menuTerbuka, setMenuTerbuka] = useState(false);

  const tujuanDashboard =
    sesi?.peran === "ADMIN" ? "/admin" : "/donasi-saya";
  const labelDashboard =
    sesi?.peran === "ADMIN" ? "Dashboard Pengelola" : "Donasi Saya";
  const inisial = sesi?.nama.trim().charAt(0).toUpperCase() || "P";

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-[68px] max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="flex items-center gap-2.5 text-[#00172f] transition-opacity hover:opacity-90"
        >
          <HeartHandshake className="h-9 w-9 shrink-0 text-[#0ea5e9]" />
          <div className="flex flex-col">
            <span className="text-[17px] font-bold leading-tight tracking-tight text-[#00172f]">
              Peduli<span className="font-medium text-[#0284c7]">Bersama</span>
            </span>
            <span className="text-[11px] font-medium text-[#535862]">
              Donasi Sosial Transparan
            </span>
          </div>
        </Link>

        {/* Aksi akun desktop tanpa badge generik */}
        <div className="hidden items-center gap-3 md:flex">
          {sesi ? (
            <Link
              href={tujuanDashboard}
              title={labelDashboard}
              className="group flex items-center gap-2.5 rounded-full border border-[#e4e7ec] bg-white py-1.5 pr-3.5 pl-2 text-sm transition-colors hover:border-[#cfd4dc] hover:bg-[#f9fafb]"
            >
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#f2f4f7] text-xs font-semibold text-[#344054]">
                {inisial}
              </span>
              <span className="max-w-[180px] truncate font-medium text-[#101828]">
                {sesi.nama}
              </span>
              <ArrowUpRight className="h-3.5 w-3.5 text-[#667085] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#101828]" />
            </Link>
          ) : (
            <>
              <Button
                variant="ghost"
                size="sm"
                className="text-[#181d27] hover:text-[#00172f]"
                asChild
              >
                <Link href="/masuk">Masuk</Link>
              </Button>
              <Button size="sm" asChild>
                <Link href="/daftar">
                  Daftar Donatur
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </Button>
            </>
          )}
        </div>

        {/* Tombol menu mobile */}
        <Button
          variant="ghost"
          size="icon"
          className="md:hidden"
          onClick={() => setMenuTerbuka((sebelum) => !sebelum)}
          aria-label={
            menuTerbuka ? "Tutup menu navigasi" : "Buka menu navigasi"
          }
        >
          {menuTerbuka ? (
            <X className="h-5 w-5" />
          ) : (
            <Menu className="h-5 w-5" />
          )}
        </Button>
      </div>

      {/* Menu mobile */}
      {menuTerbuka && (
        <div className="border-y border-[#eaecf0] bg-white px-4 py-4 md:hidden">
          {sesi ? (
            <Link
              href={tujuanDashboard}
              onClick={() => setMenuTerbuka(false)}
              className="flex items-center justify-between rounded-lg border border-[#eaecf0] bg-[#f9fafb] px-3.5 py-3 transition-colors hover:bg-[#f2f4f7]"
            >
              <div className="flex min-w-0 items-center gap-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#d0d5dd] bg-white text-xs font-semibold text-[#344054]">
                  {inisial}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-[#101828]">
                    {sesi.nama}
                  </p>
                  <p className="truncate text-xs text-[#667085]">
                    {labelDashboard}
                  </p>
                </div>
              </div>
              <ArrowUpRight className="h-4 w-4 shrink-0 text-[#667085]" />
            </Link>
          ) : (
            <div className="grid grid-cols-2 gap-2.5">
              <Button
                variant="outline"
                className="h-10 rounded-lg"
                asChild
                onClick={() => setMenuTerbuka(false)}
              >
                <Link href="/masuk">Masuk</Link>
              </Button>
              <Button
                className="h-10 rounded-lg"
                asChild
                onClick={() => setMenuTerbuka(false)}
              >
                <Link href="/daftar">Daftar</Link>
              </Button>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
