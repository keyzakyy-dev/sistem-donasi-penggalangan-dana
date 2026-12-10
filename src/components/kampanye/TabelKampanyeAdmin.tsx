"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ChevronDown,
  ExternalLink,
  Loader2,
  Megaphone,
  Pencil,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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

interface PropertiTabelKampanyeAdmin {
  daftarKampanye: RingkasanKampanye[];
}

type FilterStatusKampanye = "SEMUA" | "AKTIF" | "BERAKHIR";

const JUMLAH_PER_MUAT = 6;

export function TabelKampanyeAdmin({
  daftarKampanye,
}: PropertiTabelKampanyeAdmin) {
  const router = useRouter();
  const [pencarian, setPencarian] = useState("");
  const [filterStatus, setFilterStatus] =
    useState<FilterStatusKampanye>("SEMUA");
  const [jumlahTampil, setJumlahTampil] = useState(JUMLAH_PER_MUAT);
  const [kampanyeAkanDihapus, setKampanyeAkanDihapus] =
    useState<RingkasanKampanye | null>(null);
  const [sedangMenghapus, setSedangMenghapus] = useState(false);

  const hitungan = useMemo(() => {
    let aktif = 0;
    let berakhir = 0;
    for (const item of daftarKampanye) {
      if (apakahKampanyeBerakhir(item.batasWaktu)) {
        berakhir += 1;
      } else {
        aktif += 1;
      }
    }
    return {
      SEMUA: daftarKampanye.length,
      AKTIF: aktif,
      BERAKHIR: berakhir,
    };
  }, [daftarKampanye]);

  const daftarTampil = useMemo(() => {
    const kata = pencarian.trim().toLowerCase();
    return daftarKampanye.filter((item) => {
      const berakhir = apakahKampanyeBerakhir(item.batasWaktu);
      if (filterStatus === "AKTIF" && berakhir) return false;
      if (filterStatus === "BERAKHIR" && !berakhir) return false;
      if (
        kata &&
        !item.judul.toLowerCase().includes(kata) &&
        !item.kategori.toLowerCase().includes(kata)
      ) {
        return false;
      }
      return true;
    });
  }, [daftarKampanye, filterStatus, pencarian]);

  async function konfirmasiHapus() {
    if (!kampanyeAkanDihapus) {
      return;
    }

    setSedangMenghapus(true);
    try {
      const respons = await fetch(`/api/kampanye/${kampanyeAkanDihapus.id}`, {
        method: "DELETE",
      });
      const hasil = await respons.json();

      if (!respons.ok || !hasil.sukses) {
        toast.error(hasil.pesan || "Gagal menghapus kampanye.");
        return;
      }

      toast.success(hasil.pesan || "Kampanye berhasil dihapus.");
      setKampanyeAkanDihapus(null);
      router.refresh();
    } catch {
      toast.error("Terjadi gangguan jaringan saat menghapus kampanye.");
    } finally {
      setSedangMenghapus(false);
    }
  }

  if (daftarKampanye.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-slate-300 bg-white p-12 text-center">
        <p className="text-sm font-semibold text-slate-900">
          Belum ada kampanye donasi
        </p>
        <p className="mt-1 text-xs text-slate-500">
          Mulai buat kampanye penggalangan dana pertama Anda.
        </p>
      </div>
    );
  }

  const daftarTab: Array<{ nilai: FilterStatusKampanye; label: string }> = [
    { nilai: "SEMUA", label: "Semua" },
    { nilai: "AKTIF", label: "Aktif" },
    { nilai: "BERAKHIR", label: "Berakhir" },
  ];

  return (
    <>
      <div className="space-y-4">
        {/* Bilah filter & pencarian ringkas */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="sembunyikan-scrollbar flex w-full items-center gap-1 overflow-x-auto rounded-lg border border-slate-200/80 bg-white p-1 sm:inline-flex sm:w-auto">
            {daftarTab.map((tab) => {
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
                    "shrink-0 cursor-pointer rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors",
                    aktif
                      ? "bg-sky-50 font-semibold text-sky-700"
                      : "text-slate-600 hover:text-slate-900"
                  )}
                >
                  {tab.label}
                  <span className="ml-1.5 tabular-nums text-slate-400">
                    {hitungan[tab.nilai]}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={pencarian}
              onChange={(e) => {
                setPencarian(e.target.value);
                setJumlahTampil(JUMLAH_PER_MUAT);
              }}
              placeholder="Cari judul atau kategori..."
              className="h-9 w-full rounded-lg border border-slate-200/80 bg-white pr-8 pl-9 text-xs text-slate-900 outline-none transition-colors placeholder:text-slate-400 focus:border-sky-500"
            />
            {pencarian && (
              <button
                type="button"
                onClick={() => setPencarian("")}
                aria-label="Hapus kata pencarian"
                className="absolute top-1/2 right-2.5 -translate-y-1/2 text-slate-400 hover:text-slate-700"
              >
                <X className="size-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Daftar baris kampanye modern */}
        {daftarTampil.length === 0 ? (
          <div className="rounded-lg border border-dashed border-slate-300 bg-white p-10 text-center">
            <p className="text-sm font-medium text-slate-900">
              Kampanye tidak ditemukan
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Coba ubah kata kunci pencarian atau pilih tab status lain.
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            <div className="divide-y divide-slate-100 overflow-hidden rounded-lg border border-slate-200/80 bg-white">
              {daftarTampil.slice(0, jumlahTampil).map((kampanye) => {
              const { persentaseAsli, lebarProgress } = hitungPersentaseDana(
                kampanye.danaTerkumpul,
                kampanye.targetDana
              );
              const berakhir = apakahKampanyeBerakhir(kampanye.batasWaktu);
              const sisaHari = hitungSisaHari(kampanye.batasWaktu);

              return (
                <div
                  key={kampanye.id}
                  className="flex flex-col gap-4 p-4 transition-colors hover:bg-slate-50/70 sm:p-5 lg:flex-row lg:items-center lg:justify-between lg:gap-6"
                >
                  {/* Kiri: Sampul + Judul + Metadata */}
                  <div className="flex min-w-0 flex-1 items-center gap-3 sm:gap-4">
                    <Link
                      href={`/admin/kampanye/${kampanye.id}/ubah`}
                      className="block h-12 w-20 shrink-0 overflow-hidden rounded-md border border-slate-200/80 bg-slate-100 sm:h-14 sm:w-24"
                    >
                      <img
                        src={kampanye.gambarSampul}
                        alt={kampanye.judul}
                        className="h-full w-full object-cover"
                      />
                    </Link>

                    <div className="min-w-0 flex-1 space-y-1.5">
                      <Link
                        href={`/admin/kampanye/${kampanye.id}/ubah`}
                        className="line-clamp-1 block text-sm font-semibold text-slate-900 transition-colors hover:text-sky-700"
                      >
                        {kampanye.judul}
                      </Link>

                      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs">
                        <span className="font-medium text-sky-700">
                          {kampanye.kategori}
                        </span>
                        <span
                          aria-hidden="true"
                          className="h-3 w-px bg-slate-200"
                        />
                        <span
                          className={
                            berakhir
                              ? "font-medium text-rose-600"
                              : "font-medium text-emerald-700"
                          }
                        >
                          {berakhir ? "Berakhir" : `Sisa ${sisaHari} hari`}
                        </span>
                        <span className="text-slate-400">
                          ({formatTanggal(kampanye.batasWaktu)})
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Tengah: Progres Dana */}
                  <div className="w-full space-y-1.5 lg:w-64 lg:shrink-0">
                    <div className="flex items-baseline justify-between gap-2 text-xs">
                      <span className="font-semibold tabular-nums text-slate-900">
                        {formatRupiah(kampanye.danaTerkumpul)}
                      </span>
                      <span className="font-semibold tabular-nums text-sky-700">
                        {persentaseAsli}%
                      </span>
                    </div>
                    <Progress value={lebarProgress} className="h-1.5" />
                    <div className="flex items-center justify-between gap-2 text-[11px] tabular-nums text-slate-500">
                      <span>Target {formatRupiah(kampanye.targetDana)}</span>
                      <span
                        title={`${kampanye.jumlahDonatur} donasi terverifikasi`}
                        className="shrink-0 text-slate-500"
                      >
                        {kampanye.jumlahDonatur} donasi
                      </span>
                    </div>
                  </div>

                  {/* Kanan: Aksi ringkas */}
                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 sm:justify-start sm:gap-1.5 lg:shrink-0 lg:border-t-0 lg:pt-0">
                    <div className="flex items-center gap-1.5">
                      <Link
                        href={`/admin/kampanye/${kampanye.id}/kabar`}
                        className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900"
                      >
                        <Megaphone className="size-3.5 text-slate-500" />
                        Kabar
                      </Link>

                      <Link
                        href={`/admin/kampanye/${kampanye.id}/ubah`}
                        className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900"
                      >
                        <Pencil className="size-3.5 text-slate-500" />
                        Ubah
                      </Link>
                    </div>

                    <div className="flex items-center gap-1">
                      <Link
                        href={`/kampanye/${kampanye.id}`}
                        title="Lihat halaman publik"
                        aria-label={`Lihat halaman publik ${kampanye.judul}`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
                      >
                        <ExternalLink className="size-4" />
                      </Link>

                      <button
                        type="button"
                        title="Hapus kampanye"
                        aria-label={`Hapus kampanye ${kampanye.judul}`}
                        onClick={() => setKampanyeAkanDihapus(kampanye)}
                        className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600"
                      >
                        <Trash2 className="size-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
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
      </div>

      <Dialog
        open={Boolean(kampanyeAkanDihapus)}
        onOpenChange={(terbuka) => {
          if (!terbuka && !sedangMenghapus) {
            setKampanyeAkanDihapus(null);
          }
        }}
      >
        <DialogContent className="gap-0 overflow-hidden p-0 sm:max-w-[440px]">
          <div className="space-y-4 p-6">
            <DialogHeader className="gap-1.5 pr-8 text-left">
              <DialogTitle className="text-base font-semibold tracking-tight text-slate-900">
                Hapus kampanye?
              </DialogTitle>
              <DialogDescription className="text-sm leading-relaxed text-slate-500">
                Tindakan ini permanen. Seluruh data donasi dan kabar terbaru
                pada kampanye ini akan ikut terhapus.
              </DialogDescription>
            </DialogHeader>

            {kampanyeAkanDihapus && (
              <div className="flex items-center gap-3 rounded-lg border border-slate-200/80 bg-slate-50/80 p-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={kampanyeAkanDihapus.gambarSampul}
                  alt={kampanyeAkanDihapus.judul}
                  className="h-11 w-16 shrink-0 rounded-md border border-slate-200/80 bg-slate-100 object-cover"
                />
                <div className="min-w-0 flex-1">
                  <p className="line-clamp-1 text-sm font-medium text-slate-900">
                    {kampanyeAkanDihapus.judul}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {kampanyeAkanDihapus.kategori} &middot;{" "}
                    {kampanyeAkanDihapus.jumlahDonatur} donasi terverifikasi
                  </p>
                </div>
              </div>
            )}
          </div>

          <DialogFooter className="border-t border-slate-100 bg-slate-50/70 px-6 py-3.5">
            <Button
              type="button"
              variant="outline"
              className="h-9 rounded-lg border-slate-200 bg-white px-4 text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-slate-900"
              onClick={() => setKampanyeAkanDihapus(null)}
              disabled={sedangMenghapus}
            >
              Batal
            </Button>
            <Button
              type="button"
              variant="destructive"
              className="h-9 rounded-lg bg-rose-600 px-4 text-xs font-medium text-white hover:bg-rose-700"
              onClick={konfirmasiHapus}
              disabled={sedangMenghapus}
            >
              {sedangMenghapus ? (
                <>
                  <Loader2 className="mr-1.5 size-3.5 animate-spin" />
                  Menghapus...
                </>
              ) : (
                "Hapus Kampanye"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
