"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ChevronDown, HeartHandshake, Receipt } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { formatRupiah, formatTanggalWaktu } from "@/lib/format";
import { cn } from "@/lib/utilitas";
import type { RiwayatDonasiItem, StatusDonasi } from "@/tipe/indeks";

interface PropertiDaftarRiwayatDonasi {
  daftarDonasi: RiwayatDonasiItem[];
}

type FilterStatus = "SEMUA" | StatusDonasi;

const JUMLAH_PER_MUAT = 10;

/**
 * Menampilkan daftar riwayat donasi pribadi milik donatur beserta filter status verifikasi.
 */
export function DaftarRiwayatDonasi({
  daftarDonasi,
}: PropertiDaftarRiwayatDonasi) {
  const [filterStatus, setFilterStatus] = useState<FilterStatus>("SEMUA");
  const [jumlahTampil, setJumlahTampil] = useState(JUMLAH_PER_MUAT);
  const [donasiPratinjauBukti, setDonasiPratinjauBukti] =
    useState<RiwayatDonasiItem | null>(null);

  const hitungan = useMemo(() => {
    return {
      SEMUA: daftarDonasi.length,
      MENUNGGU_VERIFIKASI: daftarDonasi.filter(
        (d) => d.status === "MENUNGGU_VERIFIKASI"
      ).length,
      TERVERIFIKASI: daftarDonasi.filter((d) => d.status === "TERVERIFIKASI")
        .length,
      DITOLAK: daftarDonasi.filter((d) => d.status === "DITOLAK").length,
    };
  }, [daftarDonasi]);

  const daftarTampil = useMemo(() => {
    if (filterStatus === "SEMUA") return daftarDonasi;
    return daftarDonasi.filter((d) => d.status === filterStatus);
  }, [daftarDonasi, filterStatus]);

  if (daftarDonasi.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
        <HeartHandshake className="size-8 text-slate-300" />
        <h2 className="mt-3 text-sm font-semibold text-slate-900">
          Belum ada riwayat donasi
        </h2>
        <p className="mt-1 max-w-sm text-xs text-slate-500">
          Anda belum pernah mengirimkan donasi. Mulai pilih kampanye sosial dan
          salurkan bantuan terbaik Anda sekarang.
        </p>
        <Button asChild className="mt-5 h-9 rounded-lg px-4 text-xs">
          <Link href="/">Jelajahi Kampanye</Link>
        </Button>
      </div>
    );
  }

  const daftarTabFilter: Array<{ nilai: FilterStatus; label: string }> = [
    { nilai: "SEMUA", label: "Semua" },
    { nilai: "MENUNGGU_VERIFIKASI", label: "Menunggu" },
    { nilai: "TERVERIFIKASI", label: "Terverifikasi" },
    { nilai: "DITOLAK", label: "Ditolak" },
  ];

  return (
    <div className="space-y-4">
      {/* Filter status */}
      <div className="grid w-full grid-cols-2 gap-1 rounded-lg border border-slate-200/80 bg-white p-1 sm:inline-flex sm:w-auto sm:flex-wrap sm:items-center">
        {daftarTabFilter.map((tab) => {
          const aktif = filterStatus === tab.nilai;
          return (
            <button
              key={tab.nilai}
              type="button"
              onClick={() => {
                setFilterStatus(tab.nilai);
                setJumlahTampil(JUMLAH_PER_MUAT);
              }}
              className={cn(
                "inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors",
                aktif
                  ? "bg-sky-50 text-sky-700"
                  : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
              )}
            >
              <span>{tab.label}</span>
              <span
                className={cn(
                  "tabular-nums",
                  aktif ? "text-sky-600" : "text-slate-400"
                )}
              >
                {hitungan[tab.nilai]}
              </span>
            </button>
          );
        })}
      </div>

      {daftarTampil.length === 0 ? (
        <div className="rounded-lg border border-dashed border-slate-300 bg-white p-10 text-center">
          <p className="text-sm font-medium text-slate-900">
            Tidak ada transaksi pada filter ini
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Pilih tab status lain untuk melihat riwayat donasi Anda.
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          <div className="overflow-hidden rounded-lg border border-slate-200/80 bg-white">
            {/* Header kolom desktop */}
            <div className="hidden border-b border-slate-100 bg-slate-50/60 px-5 py-2.5 text-[11px] font-medium tracking-wide text-slate-400 uppercase lg:grid lg:grid-cols-[minmax(0,1fr)_165px_150px] lg:items-center lg:gap-6">
              <span>Kampanye</span>
              <span className="text-right">Nominal</span>
              <span className="text-right">Status</span>
            </div>

            <div className="divide-y divide-slate-100">
              {daftarTampil.slice(0, jumlahTampil).map((donasi) => {
                const terverifikasi = donasi.status === "TERVERIFIKASI";
                const menunggu = donasi.status === "MENUNGGU_VERIFIKASI";

                return (
                  <div
                    key={donasi.id}
                    className="grid grid-cols-1 gap-3 px-4 py-4 transition-colors hover:bg-slate-50/70 sm:px-5 lg:grid-cols-[minmax(0,1fr)_165px_150px] lg:items-center lg:gap-6"
                  >
                    {/* Kolom 1: Sampul + Judul Kampanye + Pesan */}
                    <div className="flex min-w-0 items-center gap-3.5">
                      <Link
                        href={`/kampanye/${donasi.idKampanye}`}
                        className="block h-12 w-20 shrink-0 overflow-hidden rounded-md border border-slate-200/80 bg-slate-100"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={donasi.gambarSampulKampanye}
                          alt={donasi.judulKampanye}
                          className="h-full w-full object-cover"
                        />
                      </Link>

                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex items-center gap-2">
                          <Link
                            href={`/kampanye/${donasi.idKampanye}`}
                            className="line-clamp-1 text-sm font-medium text-slate-900 transition-colors hover:text-sky-700"
                          >
                            {donasi.judulKampanye}
                          </Link>
                          {donasi.anonim && (
                            <span className="shrink-0 border-l border-slate-200 pl-2 text-[11px] font-normal text-slate-400">
                              Anonim
                            </span>
                          )}
                        </div>

                        {donasi.pesanDukungan && (
                          <p
                            title={donasi.pesanDukungan}
                            className="line-clamp-1 text-xs text-slate-500"
                          >
                            {donasi.pesanDukungan}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Kolom 2 & 3 pada mobile sejajar, pada desktop mengikuti grid */}
                    <div className="flex items-center justify-between gap-4 border-t border-slate-100 pt-3 lg:contents">
                      {/* Kolom 2: Nominal & Tanggal kirim */}
                      <div className="lg:text-right">
                        <p className="text-sm font-semibold tabular-nums text-slate-900">
                          {formatRupiah(donasi.nominal)}
                        </p>
                        <p className="mt-0.5 text-[11px] tabular-nums text-slate-400">
                          {formatTanggalWaktu(donasi.dibuatPada)}
                        </p>
                      </div>

                      {/* Kolom 3: Status verifikasi */}
                      <div className="space-y-1 text-right">
                        <div>
                          {terverifikasi ? (
                            <span
                              title={
                                donasi.diverifikasiPada
                                  ? `Diverifikasi pengelola pada ${formatTanggalWaktu(donasi.diverifikasiPada)}`
                                  : undefined
                              }
                              className="text-xs font-medium text-emerald-700"
                            >
                              Terverifikasi
                            </span>
                          ) : menunggu ? (
                            <span className="text-xs font-medium text-amber-700">
                              Menunggu verifikasi
                            </span>
                          ) : (
                            <span className="text-xs font-medium text-rose-600">
                              Ditolak
                            </span>
                          )}
                        </div>
                        {donasi.metodeTransfer && (
                          <p className="text-[11px] text-slate-400">
                            {donasi.metodeTransfer}
                          </p>
                        )}
                        {donasi.buktiTransfer && (
                          <button
                            type="button"
                            onClick={() => setDonasiPratinjauBukti(donasi)}
                            className="inline-flex cursor-pointer items-center gap-1 text-[11px] font-medium text-[#0284c7] transition-colors hover:text-[#0369a1]"
                          >
                            <Receipt className="size-3" />
                            Lihat bukti
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {jumlahTampil < daftarTampil.length && (
            <div className="flex justify-center">
              <button
                type="button"
                onClick={() =>
                  setJumlahTampil((sebelum) => sebelum + JUMLAH_PER_MUAT)
                }
                className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-white px-5 text-xs font-medium text-slate-700 transition-colors hover:border-sky-300 hover:bg-sky-50 hover:text-[#0284c7]"
              >
                Muat Lebih Banyak
                <ChevronDown className="size-4" />
              </button>
            </div>
          )}
        </div>
      )}

      <Dialog
        open={Boolean(donasiPratinjauBukti)}
        onOpenChange={(terbuka) => {
          if (!terbuka) setDonasiPratinjauBukti(null);
        }}
      >
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-base font-semibold text-slate-900">
              Bukti Transfer Donasi
            </DialogTitle>
            {donasiPratinjauBukti && (
              <DialogDescription className="text-xs text-slate-500">
                {donasiPratinjauBukti.judulKampanye} ·{" "}
                {formatRupiah(donasiPratinjauBukti.nominal)}
              </DialogDescription>
            )}
          </DialogHeader>
          {donasiPratinjauBukti?.buktiTransfer && (
            <div className="overflow-hidden rounded-lg border border-slate-200 bg-slate-50">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={donasiPratinjauBukti.buktiTransfer}
                alt="Bukti transfer donasi"
                className="max-h-[70vh] w-full object-contain"
              />
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
