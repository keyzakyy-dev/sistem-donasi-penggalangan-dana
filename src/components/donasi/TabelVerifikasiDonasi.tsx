"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, ChevronDown, Loader2, Receipt, Search, X } from "lucide-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { formatRupiah, formatTanggalWaktu } from "@/lib/format";
import { cn } from "@/lib/utilitas";
import type { DonasiAdminItem, StatusDonasi } from "@/tipe/indeks";

interface PropertiTabelVerifikasi {
  daftarDonasi: DonasiAdminItem[];
}

type FilterStatus = "SEMUA" | StatusDonasi;

const JUMLAH_PER_MUAT = 10;

export function TabelVerifikasiDonasi({
  daftarDonasi,
}: PropertiTabelVerifikasi) {
  const router = useRouter();
  const [filterStatus, setFilterStatus] = useState<FilterStatus>("SEMUA");
  const [kataKunci, setKataKunci] = useState("");
  const [jumlahTampil, setJumlahTampil] = useState(JUMLAH_PER_MUAT);
  const [idSedangDiproses, setIdSedangDiproses] = useState<number | null>(null);
  const [donasiPratinjauBukti, setDonasiPratinjauBukti] =
    useState<DonasiAdminItem | null>(null);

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
    const kueri = kataKunci.trim().toLowerCase();
    return daftarDonasi.filter((donasi) => {
      if (filterStatus !== "SEMUA" && donasi.status !== filterStatus) {
        return false;
      }
      if (!kueri) return true;
      return (
        donasi.namaDonatur.toLowerCase().includes(kueri) ||
        donasi.emailDonatur.toLowerCase().includes(kueri) ||
        donasi.judulKampanye.toLowerCase().includes(kueri) ||
        (donasi.pesanDukungan?.toLowerCase().includes(kueri) ?? false)
      );
    });
  }, [daftarDonasi, filterStatus, kataKunci]);

  async function ubahStatus(
    idDonasi: number,
    statusBaru: "TERVERIFIKASI" | "DITOLAK"
  ) {
    setIdSedangDiproses(idDonasi);
    try {
      const respons = await fetch(`/api/donasi/${idDonasi}/verifikasi`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: statusBaru }),
      });

      const hasil = await respons.json();
      if (!respons.ok || !hasil.sukses) {
        toast.error(hasil.pesan || "Gagal memperbarui status donasi.");
        return;
      }

      toast.success(hasil.pesan || "Status donasi berhasil diperbarui.");
      router.refresh();
    } catch {
      toast.error("Terjadi kesalahan jaringan saat memverifikasi donasi.");
    } finally {
      setIdSedangDiproses(null);
    }
  }

  const daftarTabFilter: Array<{ nilai: FilterStatus; label: string }> = [
    { nilai: "SEMUA", label: "Semua" },
    { nilai: "MENUNGGU_VERIFIKASI", label: "Menunggu" },
    { nilai: "TERVERIFIKASI", label: "Terverifikasi" },
    { nilai: "DITOLAK", label: "Ditolak" },
  ];

  return (
    <div className="space-y-4">
      {/* Toolbar filter & pencarian */}
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="grid w-full grid-cols-2 gap-1 rounded-lg border border-slate-200/80 bg-white p-1 sm:inline-flex sm:w-auto sm:items-center">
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

        <div className="relative w-full md:w-56 lg:w-72">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400" />
          <Input
            value={kataKunci}
            onChange={(e) => {
              setKataKunci(e.target.value);
              setJumlahTampil(JUMLAH_PER_MUAT);
            }}
            placeholder="Cari donatur, email, kampanye..."
            className="h-10 rounded-lg border-slate-200 bg-white pl-9 text-sm"
          />
        </div>
      </div>

      {/* Daftar transaksi donasi */}
      {daftarTampil.length === 0 ? (
        <div className="rounded-lg border border-dashed border-slate-300 bg-white p-10 text-center">
          <p className="text-sm font-medium text-slate-900">
            Tidak ada data donasi
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {kataKunci.trim()
              ? "Coba ubah kata kunci pencarian atau pilih tab status lain."
              : "Donasi yang sesuai filter akan tampil pada daftar ini."}
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          <div className="overflow-hidden rounded-lg border border-slate-200/80 bg-white">
            {/* Header kolom desktop */}
            <div className="hidden border-b border-slate-100 bg-slate-50/60 px-5 py-2.5 text-[11px] font-medium tracking-wide text-slate-400 uppercase lg:grid lg:grid-cols-[minmax(190px,1.15fr)_minmax(260px,2.1fr)_150px_165px] lg:items-center lg:gap-6">
              <span>Donatur</span>
              <span>Kampanye</span>
              <span className="text-right">Nominal</span>
              <span className="text-right">Status</span>
            </div>

            <div className="divide-y divide-slate-100">
              {daftarTampil.slice(0, jumlahTampil).map((donasi) => {
                const sedangProses = idSedangDiproses === donasi.id;
                const menunggu = donasi.status === "MENUNGGU_VERIFIKASI";
                const terverifikasi = donasi.status === "TERVERIFIKASI";

                return (
                  <div
                    key={donasi.id}
                    className="grid grid-cols-1 gap-3 px-4 py-4 transition-colors hover:bg-slate-50/70 sm:px-5 lg:grid-cols-[minmax(190px,1.15fr)_minmax(260px,2.1fr)_150px_165px] lg:items-center lg:gap-6"
                  >
                    {/* Kolom 1: Donatur */}
                    <div className="min-w-0 space-y-0.5">
                      <div className="flex items-center gap-2">
                        <span className="truncate text-sm font-medium text-slate-900">
                          {donasi.namaDonatur}
                        </span>
                        {donasi.anonim && (
                          <span className="shrink-0 border-l border-slate-200 pl-2 text-[11px] font-normal text-slate-400">
                            Anonim
                          </span>
                        )}
                      </div>
                      <p className="truncate text-xs text-slate-400">
                        {donasi.emailDonatur}
                      </p>
                    </div>

                    {/* Kolom 2: Kampanye & Pesan */}
                    <div className="min-w-0 space-y-0.5">
                      <Link
                        href={`/kampanye/${donasi.idKampanye}`}
                        className="line-clamp-1 block text-sm font-medium text-slate-800 transition-colors hover:text-sky-700"
                      >
                        {donasi.judulKampanye}
                      </Link>
                      {donasi.pesanDukungan && (
                        <p
                          title={donasi.pesanDukungan}
                          className="line-clamp-1 text-xs text-slate-500"
                        >
                          {donasi.pesanDukungan}
                        </p>
                      )}
                    </div>

                    {/* Kolom 3 & 4 pada mobile sejajar, pada desktop mengikuti grid */}
                    <div className="flex items-center justify-between gap-4 border-t border-slate-100 pt-3 lg:contents">
                      {/* Kolom 3: Nominal & Tanggal */}
                      <div className="lg:text-right">
                        <p className="text-sm font-semibold tabular-nums text-slate-900">
                          {formatRupiah(donasi.nominal)}
                        </p>
                        <p className="mt-0.5 text-[11px] tabular-nums text-slate-400">
                          {formatTanggalWaktu(donasi.dibuatPada)}
                        </p>
                        {donasi.metodeTransfer && (
                          <p className="mt-0.5 text-[11px] text-slate-500">
                            {donasi.metodeTransfer}
                          </p>
                        )}
                        {donasi.buktiTransfer && (
                          <button
                            type="button"
                            onClick={() => setDonasiPratinjauBukti(donasi)}
                            className="mt-1 inline-flex cursor-pointer items-center gap-1 text-[11px] font-medium text-[#0284c7] transition-colors hover:text-[#0369a1]"
                          >
                            <Receipt className="size-3" />
                            Lihat bukti
                          </button>
                        )}
                      </div>

                      {/* Kolom 4: Status atau Aksi */}
                      <div className="flex justify-end">
                        {menunggu ? (
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              disabled={sedangProses}
                              onClick={() =>
                                ubahStatus(donasi.id, "TERVERIFIKASI")
                              }
                              className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg bg-[#0284c7] px-2.5 text-xs font-medium text-white transition-colors hover:bg-[#0369a1] disabled:opacity-50"
                            >
                              {sedangProses ? (
                                <Loader2 className="size-3.5 animate-spin" />
                              ) : (
                                <Check className="size-3.5" />
                              )}
                              Setujui
                            </button>
                            <button
                              type="button"
                              disabled={sedangProses}
                              onClick={() => ubahStatus(donasi.id, "DITOLAK")}
                              className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-rose-200 bg-white px-2.5 text-xs font-medium text-rose-600 transition-colors hover:bg-rose-50 disabled:opacity-50"
                            >
                              <X className="size-3.5" />
                              Tolak
                            </button>
                          </div>
                        ) : terverifikasi ? (
                          <span
                            title={
                              donasi.diverifikasiPada
                                ? `Diverifikasi pada ${formatTanggalWaktu(donasi.diverifikasiPada)}`
                                : undefined
                            }
                            className="text-xs font-medium text-emerald-700"
                          >
                            Terverifikasi
                          </span>
                        ) : (
                          <span className="text-xs font-medium text-rose-600">
                            Ditolak
                          </span>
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
              Bukti Transfer Donatur
            </DialogTitle>
            {donasiPratinjauBukti && (
              <DialogDescription className="text-xs text-slate-500">
                {donasiPratinjauBukti.namaDonatur} ·{" "}
                {formatRupiah(donasiPratinjauBukti.nominal)} ·{" "}
                {donasiPratinjauBukti.judulKampanye}
              </DialogDescription>
            )}
          </DialogHeader>
          {donasiPratinjauBukti?.buktiTransfer && (
            <div className="overflow-hidden rounded-lg border border-slate-200 bg-slate-50">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={donasiPratinjauBukti.buktiTransfer}
                alt={`Bukti transfer dari ${donasiPratinjauBukti.namaDonatur}`}
                className="max-h-[70vh] w-full object-contain"
              />
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
