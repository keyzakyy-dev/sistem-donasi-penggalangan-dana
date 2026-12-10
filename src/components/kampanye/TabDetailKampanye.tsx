"use client";

import { useState } from "react";
import { Megaphone, MessageSquareHeart } from "lucide-react";
import { formatRupiah, formatTanggalWaktu } from "@/lib/format";
import { cn } from "@/lib/utilitas";
import type { DukunganPublikItem, KabarKampanyeItem } from "@/tipe/indeks";

interface PropertiTabDetailKampanye {
  deskripsi: string;
  daftarKabar: KabarKampanyeItem[];
  daftarDukungan: DukunganPublikItem[];
}

type KunciTab = "cerita" | "kabar" | "dukungan";

function ambilInisial(nama: string): string {
  const bagian = nama.trim().split(/\s+/).filter(Boolean);
  if (bagian.length === 0) return "?";
  if (bagian.length === 1) return bagian[0].slice(0, 1).toUpperCase();
  return `${bagian[0][0]}${bagian[1][0]}`.toUpperCase();
}

/**
 * Blok tab dan konten detail kampanye (Cerita Kampanye, Kabar Terbaru, dan Dukungan).
 */
export function TabDetailKampanye({
  deskripsi,
  daftarKabar,
  daftarDukungan,
}: PropertiTabDetailKampanye) {
  const [tabAktif, setTabAktif] = useState<KunciTab>("cerita");

  const daftarTab: Array<{
    kunci: KunciTab;
    label: string;
    jumlah?: number;
  }> = [
    { kunci: "cerita", label: "Cerita Kampanye" },
    { kunci: "kabar", label: "Kabar Terbaru", jumlah: daftarKabar.length },
    { kunci: "dukungan", label: "Dukungan", jumlah: daftarDukungan.length },
  ];

  return (
    <div className="space-y-4">
      {/* Segmented tab bar */}
      <div
        role="tablist"
        aria-label="Detail informasi kampanye"
        className="sembunyikan-scrollbar flex w-full items-center gap-1 overflow-x-auto rounded-lg border border-[#eaecf0] bg-white p-1 sm:inline-flex sm:w-auto"
      >
        {daftarTab.map((tab) => {
          const aktif = tabAktif === tab.kunci;
          return (
            <button
              key={tab.kunci}
              type="button"
              role="tab"
              aria-selected={aktif}
              onClick={() => setTabAktif(tab.kunci)}
              className={cn(
                "inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-md px-3.5 py-2 text-xs font-medium whitespace-nowrap transition-colors sm:text-sm",
                aktif
                  ? "bg-sky-50 text-[#0284c7]"
                  : "text-[#535862] hover:bg-slate-50 hover:text-[#00172f]"
              )}
            >
              <span>{tab.label}</span>
              {typeof tab.jumlah === "number" && (
                <span
                  className={cn(
                    "tabular-nums",
                    aktif ? "font-semibold text-[#0284c7]" : "text-slate-400"
                  )}
                >
                  {tab.jumlah}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Konten tab */}
      <div
        role="tabpanel"
        className="overflow-hidden rounded-lg border border-[#eaecf0] bg-white"
      >
        {tabAktif === "cerita" && (
          <div className="p-5 sm:p-6">
            <div className="whitespace-pre-line text-sm leading-7 text-[#181d27] sm:text-[15px]">
              {deskripsi}
            </div>
          </div>
        )}

        {tabAktif === "kabar" &&
          (daftarKabar.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
              <Megaphone className="size-7 text-slate-300" />
              <p className="mt-3 text-sm font-semibold text-[#00172f]">
                Belum ada kabar terbaru
              </p>
              <p className="mt-1 max-w-sm text-xs text-[#535862]">
                Pengelola kampanye akan mempublikasikan laporan perkembangan dan
                penyaluran dana di bagian ini.
              </p>
            </div>
          ) : (
            <div className="p-6 sm:p-7">
              <ol className="relative">
                {daftarKabar.map((kabar, indeks) => {
                  const terbaru = indeks === 0;
                  const terakhir = indeks === daftarKabar.length - 1;

                  return (
                    <li
                      key={kabar.id}
                      className={cn(
                        "relative pl-8",
                        !terakhir && "pb-9"
                      )}
                    >
                      {/* Garis vertikal linimasa */}
                      {!terakhir && (
                        <span
                          aria-hidden="true"
                          className="absolute top-3.5 bottom-0 left-[5px] w-px bg-slate-200"
                        />
                      )}

                      {/* Titik penanda linimasa */}
                      <span
                        aria-hidden="true"
                        className={cn(
                          "absolute top-1.5 left-0 size-[11px] rounded-full border-2",
                          terbaru
                            ? "border-[#0284c7] bg-[#0284c7] ring-4 ring-sky-50"
                            : "border-slate-300 bg-white"
                        )}
                      />

                      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs">
                        <time
                          dateTime={kabar.dibuatPada}
                          className={cn(
                            "tabular-nums font-medium",
                            terbaru ? "text-[#0284c7]" : "text-slate-500"
                          )}
                        >
                          {formatTanggalWaktu(kabar.dibuatPada)}
                        </time>
                        <span
                          aria-hidden="true"
                          className="h-3 w-px bg-slate-200"
                        />
                        <span className="text-slate-400">
                          {kabar.namaAdmin}
                        </span>
                      </div>

                      <h3 className="mt-2.5 text-[15px] font-semibold leading-snug text-slate-900">
                        {kabar.judul}
                      </h3>

                      <p className="mt-3 whitespace-pre-line text-sm leading-7 text-slate-600">
                        {kabar.isi}
                      </p>
                    </li>
                  );
                })}
              </ol>
            </div>
          ))}

        {tabAktif === "dukungan" &&
          (daftarDukungan.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
              <MessageSquareHeart className="size-7 text-slate-300" />
              <p className="mt-3 text-sm font-semibold text-[#00172f]">
                Belum ada donasi terverifikasi
              </p>
              <p className="mt-1 max-w-sm text-xs text-[#535862]">
                Jadilah donatur pertama yang menyalurkan bantuan dan menuliskan
                doa dukungan pada kampanye ini.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {daftarDukungan.map((dukungan) => (
                <div
                  key={dukungan.id}
                  className="flex items-start gap-4 px-5 py-5 sm:px-6 sm:py-6"
                >
                  <div
                    aria-hidden="true"
                    className="flex size-10 shrink-0 items-center justify-center rounded-full border border-slate-200/80 bg-slate-50 text-xs font-semibold text-slate-600"
                  >
                    {ambilInisial(dukungan.namaDonatur)}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                      <p className="truncate text-sm font-semibold text-slate-900">
                        {dukungan.namaDonatur}
                      </p>
                      <span className="shrink-0 text-sm font-semibold tabular-nums text-[#0284c7]">
                        {formatRupiah(dukungan.nominal)}
                      </span>
                    </div>

                    <p className="mt-1 text-xs tabular-nums text-slate-400">
                      {formatTanggalWaktu(dukungan.dibuatPada)}
                    </p>

                    {dukungan.pesanDukungan && (
                      <p className="mt-3.5 border-l-2 border-sky-200 pl-3.5 text-sm leading-relaxed text-slate-600">
                        {dukungan.pesanDukungan}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ))}
      </div>
    </div>
  );
}
