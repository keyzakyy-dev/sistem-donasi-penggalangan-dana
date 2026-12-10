"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, CheckCircle2, Megaphone } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import {
  apakahKampanyeBerakhir,
  formatRupiah,
  formatTanggal,
  hitungPersentaseDana,
  hitungSisaHari,
} from "@/lib/format";
import { cn } from "@/lib/utilitas";
import type { RingkasanKampanye } from "@/tipe/indeks";

interface PropertiMockupHero {
  daftarKampanye: RingkasanKampanye[];
}

const INTERVAL_GANTI_MS = 4500;

/**
 * Mockup visual pratinjau antarmuka PeduliBersama untuk kolom kanan Hero Section.
 * Menampilkan pratinjau kampanye secara bergantian otomatis setiap beberapa detik.
 */
export function MockupHero({ daftarKampanye }: PropertiMockupHero) {
  const [indeksAktif, setIndeksAktif] = useState(0);
  const [dijeda, setDijeda] = useState(false);

  const jumlahKampanye = daftarKampanye.length;
  const indeksAman = jumlahKampanye > 0 ? indeksAktif % jumlahKampanye : 0;

  useEffect(() => {
    if (jumlahKampanye <= 1 || dijeda) {
      return;
    }

    const pengaturWaktu = setInterval(() => {
      setIndeksAktif((sebelum) => (sebelum + 1) % jumlahKampanye);
    }, INTERVAL_GANTI_MS);

    return () => clearInterval(pengaturWaktu);
  }, [jumlahKampanye, dijeda]);

  const kampanyeAktif =
    jumlahKampanye > 0 ? daftarKampanye[indeksAman] : null;

  const target = kampanyeAktif?.targetDana ?? 50000000;
  const terkumpul = kampanyeAktif?.danaTerkumpul ?? 27500000;
  const { persentaseAsli, lebarProgress } = hitungPersentaseDana(
    terkumpul,
    target
  );
  const sisaHari = kampanyeAktif
    ? hitungSisaHari(kampanyeAktif.batasWaktu)
    : 30;
  const berakhir = kampanyeAktif
    ? apakahKampanyeBerakhir(kampanyeAktif.batasWaktu)
    : false;

  return (
    <div
      onMouseEnter={() => setDijeda(true)}
      onMouseLeave={() => setDijeda(false)}
      className="rounded-xl border border-slate-200/80 bg-white p-5 sm:p-6"
    >
      {/* Bar atas: Kategori, Sisa waktu, dan Indikator rotasi */}
      <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-3.5">
        <div className="flex min-w-0 items-center gap-2 text-xs">
          <span className="truncate font-medium text-[#0284c7]">
            {kampanyeAktif?.kategori ?? "Bencana Alam"}
          </span>
          <span aria-hidden="true" className="h-3 w-px shrink-0 bg-slate-200" />
          <span
            className={cn(
              "shrink-0",
              berakhir ? "font-medium text-rose-600" : "text-slate-500"
            )}
          >
            {berakhir ? "Berakhir" : `Sisa ${sisaHari} hari`}
          </span>
        </div>

        {jumlahKampanye > 1 && (
          <div
            className="flex shrink-0 items-center gap-1.5"
            role="tablist"
            aria-label="Pilih pratinjau kampanye"
          >
            {daftarKampanye.map((item, indeks) => {
              const aktif = indeks === indeksAman;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={aktif}
                  aria-label={`Tampilkan pratinjau ${item.judul}`}
                  onClick={() => setIndeksAktif(indeks)}
                  className={cn(
                    "h-1.5 cursor-pointer rounded-full transition-all duration-300",
                    aktif
                      ? "w-5 bg-[#0284c7]"
                      : "w-1.5 bg-slate-200 hover:bg-slate-400"
                  )}
                />
              );
            })}
          </div>
        )}
      </div>

      {/* Konten dinamis kampanye */}
      <div
        key={kampanyeAktif?.id ?? "bawaan"}
        className="mt-4 space-y-4 animate-in fade-in duration-300"
      >
        {/* Judul sejajar dengan tombol detail */}
        <div className="flex items-center justify-between gap-3">
          <h2
            title={kampanyeAktif?.judul}
            className="min-w-0 flex-1 truncate text-base font-semibold text-slate-900"
          >
            {kampanyeAktif?.judul ??
              "Tanggap Darurat Banjir Bandang & Paket Logistik Warga"}
          </h2>

          {kampanyeAktif && (
            <Link
              href={`/kampanye/${kampanyeAktif.id}`}
              aria-label={`Buka detail ${kampanyeAktif.judul}`}
              className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:border-sky-300 hover:bg-sky-50 hover:text-[#0284c7]"
            >
              <ArrowUpRight className="size-4" />
            </Link>
          )}
        </div>

        {/* Kartu progres dana */}
        <div className="space-y-3 rounded-lg border border-slate-200/80 bg-slate-50/70 p-4">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-slate-500">
              Dana terverifikasi
            </span>
            <span className="font-semibold tabular-nums text-[#0284c7]">
              {persentaseAsli}%
            </span>
          </div>

          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <p className="text-xl font-semibold tracking-tight tabular-nums text-slate-900">
              {formatRupiah(terkumpul)}
            </p>
            <p className="text-xs tabular-nums text-slate-500">
              Target {formatRupiah(target)}
            </p>
          </div>

          <Progress value={lebarProgress} className="h-2" />

          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-xs text-slate-500">
            <span className="tabular-nums">
              {kampanyeAktif?.jumlahDonatur ?? 2} donasi terverifikasi
            </span>
            {kampanyeAktif && (
              <span className="tabular-nums">
                Batas {formatTanggal(kampanyeAktif.batasWaktu)}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Ringkasan transparansi bawah */}
      <div className="mt-4 grid grid-cols-1 gap-3 border-t border-slate-100 pt-4 sm:grid-cols-2 sm:gap-0 sm:divide-x sm:divide-slate-100">
        <div className="flex items-start gap-2.5 sm:pr-4">
          <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-[#0284c7]" />
          <div className="min-w-0">
            <p className="truncate text-xs font-semibold text-slate-900">
              Verifikasi Pengelola
            </p>
            <p className="mt-0.5 truncate text-[11px] text-slate-500">
              Hanya dana sah dihitung
            </p>
          </div>
        </div>

        <div className="flex items-start gap-2.5 sm:pl-4">
          <Megaphone className="mt-0.5 size-4 shrink-0 text-[#0284c7]" />
          <div className="min-w-0">
            <p className="truncate text-xs font-semibold text-slate-900">
              Kabar Penyaluran
            </p>
            <p className="mt-0.5 truncate text-[11px] text-slate-500">
              Laporan terbuka berkala
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
