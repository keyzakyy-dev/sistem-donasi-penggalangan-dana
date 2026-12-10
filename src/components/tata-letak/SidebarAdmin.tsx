"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowUpRight,
  CheckSquare,
  FolderKanban,
  HeartHandshake,
  LayoutGrid,
  Menu,
  X,
} from "lucide-react";
import { TombolKeluar } from "@/components/autentikasi/TombolKeluar";
import { cn } from "@/lib/utilitas";
import type { SesiPengguna } from "@/tipe/indeks";

interface PropertiSidebarAdmin {
  sesi: SesiPengguna;
  jumlahMenunggu: number;
}

const MENU_PENGELOLAAN = [
  {
    href: "/admin",
    label: "Ringkasan",
    ikon: LayoutGrid,
    tepat: true,
  },
  {
    href: "/admin/kampanye",
    label: "Kampanye",
    ikon: FolderKanban,
    tepat: false,
  },
  {
    href: "/admin/donasi",
    label: "Verifikasi Donasi",
    ikon: CheckSquare,
    tepat: false,
  },
];

export function SidebarAdmin({ sesi, jumlahMenunggu }: PropertiSidebarAdmin) {
  const jalurAktif = usePathname();
  const [menuMobileTerbuka, setMenuMobileTerbuka] = useState(false);

  const inisial = sesi.nama.trim().charAt(0).toUpperCase() || "A";

  function renderIsiNavigasi(tutupSaatKlik = false) {
    return (
      <div className="flex h-full flex-col justify-between">
        <div>
          {/* Identitas brand di atas sidebar desktop */}
          <div className="hidden h-16 items-center border-b border-[#eaecf0] px-5 lg:flex">
            <Link
              href="/admin"
              className="flex items-center gap-2.5 text-[#00172f] transition-opacity hover:opacity-85"
            >
              <HeartHandshake className="h-7 w-7 shrink-0 text-[#0284c7]" />
              <div className="min-w-0">
                <p className="truncate text-[15px] font-bold leading-tight tracking-tight text-[#00172f]">
                  Peduli<span className="font-medium text-[#0284c7]">Bersama</span>
                </p>
                <p className="truncate text-[11px] font-medium text-[#667085]">
                  Ruang Pengelola
                </p>
              </div>
            </Link>
          </div>

          {/* Kelompok Menu Pengelolaan */}
          <div className="px-3 pt-5">
            <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-[#98a2b3]">
              Pengelolaan
            </p>
            <nav className="space-y-1">
              {MENU_PENGELOLAAN.map((item) => {
                const Ikon = item.ikon;
                const aktif = item.tepat
                  ? jalurAktif === item.href
                  : jalurAktif === item.href ||
                    jalurAktif.startsWith(`${item.href}/`);

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => {
                      if (tutupSaatKlik) setMenuMobileTerbuka(false);
                    }}
                    className={cn(
                      "relative flex items-center justify-between rounded-lg px-3 py-2.5 text-sm transition-colors",
                      aktif
                        ? "bg-[#f0f9ff] font-semibold text-[#0284c7]"
                        : "font-medium text-[#475467] hover:bg-[#f2f4f7]/70 hover:text-[#101828]"
                    )}
                  >
                    {aktif && (
                      <span
                        aria-hidden="true"
                        className="absolute inset-y-2 left-0 w-[3px] rounded-r-full bg-[#0284c7]"
                      />
                    )}
                    <span className="flex items-center gap-3">
                      <Ikon
                        className={cn(
                          "h-4 w-4 shrink-0",
                          aktif ? "text-[#0284c7]" : "text-[#667085]"
                        )}
                      />
                      <span>{item.label}</span>
                    </span>

                    {item.href === "/admin/donasi" && jumlahMenunggu > 0 && (
                      <span
                        className={cn(
                          "tabular-nums text-xs font-semibold",
                          aktif ? "text-[#0284c7]" : "text-[#b54708]"
                        )}
                      >
                        {jumlahMenunggu}
                      </span>
                    )}
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* Tautan Situs Publik */}
          <div className="mt-6 border-t border-[#f0f2f5] px-3 pt-5">
            <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-[#98a2b3]">
              Situs
            </p>
            <Link
              href="/"
              onClick={() => {
                if (tutupSaatKlik) setMenuMobileTerbuka(false);
              }}
              className="flex items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium text-[#475467] transition-colors hover:bg-[#f2f4f7]/70 hover:text-[#101828]"
            >
              <span>Beranda Publik</span>
              <ArrowUpRight className="h-4 w-4 text-[#98a2b3]" />
            </Link>
          </div>
        </div>

        {/* Bagian bawah datar tanpa kotak bertumpuk */}
        <div className="border-t border-[#eaecf0]">
          <div className="px-3 pt-3 pb-2">
            <TombolKeluar
              variant="ghost"
              size="sm"
              label="Keluar dari akun"
              className="h-9 w-full justify-start rounded-lg px-3 text-xs font-medium text-[#667085] hover:bg-[#fef3f2] hover:text-[#b42318]"
            />
          </div>

          <div className="flex items-center gap-3 border-t border-[#f0f2f5] px-4 py-3.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#f0f9ff] text-xs font-semibold text-[#0284c7]">
              {inisial}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold text-[#101828]">
                {sesi.nama}
              </p>
              <p className="truncate text-[11px] text-[#667085]">
                {sesi.email}
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      {/* Header ringkas khusus layar mobile/tablet */}
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-[#eaecf0] bg-white px-4 lg:hidden">
        <Link href="/admin" className="flex items-center gap-2 text-[#00172f]">
          <HeartHandshake className="h-6 w-6 text-[#0284c7]" />
          <span className="text-sm font-bold tracking-tight">
            Peduli<span className="font-medium text-[#0284c7]">Bersama</span>
          </span>
        </Link>

        <button
          type="button"
          onClick={() => setMenuMobileTerbuka((sebelum) => !sebelum)}
          aria-label={
            menuMobileTerbuka ? "Tutup menu pengelola" : "Buka menu pengelola"
          }
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#eaecf0] text-[#344054] hover:bg-[#f9fafb]"
        >
          {menuMobileTerbuka ? (
            <X className="h-4 w-4" />
          ) : (
            <Menu className="h-4 w-4" />
          )}
        </button>
      </header>

      {/* Drawer overlay kiri untuk layar mobile & tablet */}
      {menuMobileTerbuka && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div
            aria-hidden="true"
            onClick={() => setMenuMobileTerbuka(false)}
            className="fixed inset-0 bg-slate-900/35 backdrop-blur-[2px]"
          />
          <aside
            data-lenis-prevent
            className="fixed inset-y-0 left-0 z-50 flex w-72 max-w-[85vw] flex-col border-r border-[#eaecf0] bg-[#fcfcfd]"
          >
            <div className="flex h-14 shrink-0 items-center justify-between border-b border-[#eaecf0] bg-white px-4">
              <Link
                href="/admin"
                onClick={() => setMenuMobileTerbuka(false)}
                className="flex items-center gap-2 text-[#00172f]"
              >
                <HeartHandshake className="h-6 w-6 text-[#0284c7]" />
                <span className="text-sm font-bold tracking-tight">
                  Peduli
                  <span className="font-medium text-[#0284c7]">Bersama</span>
                </span>
              </Link>

              <button
                type="button"
                onClick={() => setMenuMobileTerbuka(false)}
                aria-label="Tutup menu pengelola"
                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto">
              {renderIsiNavigasi(true)}
            </div>
          </aside>
        </div>
      )}

      {/* Sidebar penuh tetap di sisi kiri untuk desktop */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:block lg:w-64 lg:border-r lg:border-[#eaecf0] lg:bg-[#fcfcfd]">
        {renderIsiNavigasi(false)}
      </aside>
    </>
  );
}
