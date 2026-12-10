import type { Metadata } from "next";
import Link from "next/link";
import { PeranPengguna, StatusDonasi } from "@prisma/client";
import { ArrowRight, Wallet as Dompet, Users as Pengguna, FolderHeart as IkonKampanye, Clock3 as Jam, CheckCheck as Selesai } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  apakahKampanyeBerakhir,
  formatRupiah,
  hitungPersentaseDana,
  hitungSisaHari,
} from "@/lib/format";
import { ambilDaftarKampanye } from "@/lib/kampanye";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Ringkasan Pengelola",
};

export default async function HalamanDashboardAdmin() {
  const sekarang = new Date();

  const [
    totalKampanye,
    kampanyeAktif,
    agregasiTerverifikasi,
    agregasiMenunggu,
    totalDonatur,
    donasiMenungguTerbaru,
    daftarKampanye,
  ] = await Promise.all([
    prisma.kampanye.count(),
    prisma.kampanye.count({
      where: { batasWaktu: { gte: sekarang } },
    }),
    prisma.donasi.aggregate({
      where: { status: StatusDonasi.TERVERIFIKASI },
      _sum: { nominal: true },
      _count: { id: true },
    }),
    prisma.donasi.aggregate({
      where: { status: StatusDonasi.MENUNGGU_VERIFIKASI },
      _sum: { nominal: true },
      _count: { id: true },
    }),
    prisma.pengguna.count({
      where: { peran: PeranPengguna.DONATUR },
    }),
    prisma.donasi.findMany({
      where: { status: StatusDonasi.MENUNGGU_VERIFIKASI },
      include: {
        kampanye: { select: { judul: true } },
        pengguna: { select: { nama: true } },
      },
      orderBy: { dibuatPada: "desc" },
      take: 6,
    }),
    ambilDaftarKampanye(),
  ]);

  const totalDanaTerverifikasi = Number(
    agregasiTerverifikasi._sum.nominal ?? 0
  );
  const jumlahMenunggu = agregasiMenunggu._count.id;
  const nominalMenunggu = Number(agregasiMenunggu._sum.nominal ?? 0);
  const ringkasanKampanye = daftarKampanye.slice(0, 4);

  return (
    <div className="space-y-8 text-slate-900">
      <header>
        <h1 className="text-3xl font-semibold tracking-tight">Ringkasan</h1>
      </header>

      <section aria-label="Statistik donasi" className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <div className="relative col-span-2 overflow-hidden rounded-lg border border-sky-200/80 bg-sky-50/70 p-5 text-slate-900 sm:p-6">
          <Dompet aria-hidden="true" className="absolute right-5 top-5 size-5 text-sky-600 sm:right-6 sm:top-6" />
          <p className="text-sm font-medium text-sky-800">Dana terverifikasi</p>
          <p className="mt-4 break-words text-2xl font-semibold tracking-tight tabular-nums text-sky-700 sm:mt-5 sm:text-3xl lg:text-4xl">{formatRupiah(totalDanaTerverifikasi)}</p>
          <p className="mt-4 flex items-center gap-2 text-xs text-slate-600 sm:mt-5"><Selesai aria-hidden="true" className="size-4 text-sky-600" />{agregasiTerverifikasi._count.id} donasi terverifikasi</p>
        </div>
        <div className="rounded-lg border border-slate-200/80 bg-white p-5 sm:p-6">
          <IkonKampanye aria-hidden="true" className="mb-4 size-5 text-sky-600 sm:mb-5" />
          <p className="text-2xl font-semibold tabular-nums sm:text-3xl">{kampanyeAktif}<span className="ml-2 text-sm font-normal text-slate-400">/ {totalKampanye}</span></p>
          <p className="mt-2 text-sm text-slate-500">Kampanye aktif</p>
        </div>
        <div className="rounded-lg border border-slate-200/80 bg-white p-5 sm:p-6">
          <Pengguna aria-hidden="true" className="mb-4 size-5 text-sky-600 sm:mb-5" />
          <p className="text-2xl font-semibold tabular-nums sm:text-3xl">{totalDonatur}</p>
          <p className="mt-2 text-sm text-slate-500">Donatur terdaftar</p>
        </div>
      </section>

      <section className="overflow-hidden rounded-lg border border-slate-200/80 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-4 px-5 py-5 sm:px-6">
          <div className="flex items-center gap-3">
            <span className="flex size-10 items-center justify-center rounded-lg bg-amber-50 text-amber-600"><Jam aria-hidden="true" className="size-5" /></span>
            <div>
              <h2 className="text-sm font-semibold">Menunggu verifikasi <span className="ml-1 text-amber-600">({jumlahMenunggu})</span></h2>
              <p className="mt-1 text-xs text-slate-500">{jumlahMenunggu > 0 ? `${formatRupiah(nominalMenunggu)} perlu ditinjau` : "Semua donasi sudah ditinjau"}</p>
            </div>
          </div>
          <Link href="/admin/donasi" className="inline-flex items-center gap-2 text-xs font-medium text-sky-600 hover:text-sky-800">Lihat semua <ArrowRight aria-hidden="true" className="size-4" /></Link>
        </div>
        {donasiMenungguTerbaru.length === 0 ? (
          <p className="border-t border-slate-100 px-6 py-8 text-sm text-slate-500">Tidak ada donasi yang perlu ditinjau saat ini.</p>
        ) : (
          <div className="divide-y divide-slate-100 border-t border-slate-100">
            {donasiMenungguTerbaru.map((donasi) => (
              <div key={donasi.id} className="grid items-center gap-3 px-4 py-4 sm:grid-cols-[minmax(0,1fr)_auto_auto] sm:gap-4 sm:px-6 sm:py-5">
                <div className="flex min-w-0 items-center gap-3">
                  <span aria-hidden="true" className="flex size-9 shrink-0 items-center justify-center rounded-full bg-slate-100 text-sm font-medium text-slate-500 sm:size-10">{donasi.pengguna.nama.charAt(0)}</span>
                  <div className="min-w-0">
                    <p className="flex flex-wrap items-center gap-2 text-sm font-medium">{donasi.pengguna.nama}{donasi.anonim && <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-normal text-slate-500">Anonim</span>}</p>
                    <p title={donasi.kampanye.judul} className="mt-1 truncate text-xs text-slate-500">{donasi.kampanye.judul}</p>
                  </div>
                </div>
                <div className="flex items-center justify-between gap-3 border-t border-slate-100 pt-3 sm:contents">
                  <p className="text-sm font-semibold tabular-nums">{formatRupiah(Number(donasi.nominal))}</p>
                  <Button asChild variant="outline" size="sm" className="rounded-lg sm:ml-3">
                    <Link href="/admin/donasi" aria-label={`Tinjau donasi ${donasi.pengguna.nama} sebesar ${formatRupiah(Number(donasi.nominal))}`}>Tinjau <ArrowRight aria-hidden="true" className="size-3.5" /></Link>
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section>
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="text-base font-semibold tracking-tight">Progres kampanye</h2>
          <Link href="/admin/kampanye" className="inline-flex items-center gap-2 text-xs font-medium text-sky-600 hover:text-sky-800">Kelola kampanye <ArrowRight aria-hidden="true" className="size-4" /></Link>
        </div>
        {ringkasanKampanye.length === 0 ? <p className="rounded-lg border border-slate-200 bg-white p-6 text-sm text-slate-500">Belum ada kampanye.</p> : (
          <div className="grid gap-4 md:grid-cols-2">
            {ringkasanKampanye.map((kampanye) => {
              const { persentaseAsli, lebarProgress } = hitungPersentaseDana(kampanye.danaTerkumpul, kampanye.targetDana);
              const berakhir = apakahKampanyeBerakhir(kampanye.batasWaktu);
              const sisaHari = hitungSisaHari(kampanye.batasWaktu);
              return (
                <Link key={kampanye.id} href={`/admin/kampanye/${kampanye.id}/ubah`} className="group rounded-lg border border-slate-200/80 bg-white p-5 transition-colors hover:border-sky-300 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-600 sm:p-6">
                  <div className="mb-3 flex items-center justify-between gap-3 text-xs">
                    <span className={berakhir ? "text-rose-600" : "text-slate-500"}>{berakhir ? "Berakhir" : `${sisaHari} hari lagi`}</span>
                    <ArrowRight aria-hidden="true" className="size-4 text-slate-400 group-hover:text-sky-600" />
                  </div>
                  <h3 className="min-h-10 text-sm font-medium leading-5">{kampanye.judul}</h3>
                  <div className="mb-2 mt-5 flex flex-wrap items-baseline justify-between gap-2">
                    <p className="text-base font-semibold tabular-nums">{formatRupiah(kampanye.danaTerkumpul)}</p>
                    <span className="text-xs font-medium tabular-nums text-sky-600">{persentaseAsli}%</span>
                  </div>
                  <Progress value={lebarProgress} className="h-1.5" aria-label={`Progres dana ${kampanye.judul}: ${persentaseAsli}%`} />
                  <p className="mt-3 text-xs text-slate-400">Target {formatRupiah(kampanye.targetDana)}</p>
                </Link>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
