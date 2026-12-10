import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  CalendarDays,
  ShieldCheck,
} from "lucide-react";
import { ProgressDana } from "@/components/kampanye/ProgressDana";
import { TabDetailKampanye } from "@/components/kampanye/TabDetailKampanye";
import { Footer } from "@/components/tata-letak/Footer";
import { Navbar } from "@/components/tata-letak/Navbar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ambilSesiPengguna } from "@/lib/autentikasi";
import { apakahKampanyeBerakhir, formatTanggal } from "@/lib/format";
import { ambilDetailKampanye } from "@/lib/kampanye";

interface PropertiHalamanDetailKampanye {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({
  params,
}: PropertiHalamanDetailKampanye): Promise<Metadata> {
  const { id } = await params;
  const idKampanye = Number(id);
  if (!Number.isInteger(idKampanye) || idKampanye <= 0) {
    return { title: "Kampanye Tidak Ditemukan" };
  }

  const kampanye = await ambilDetailKampanye(idKampanye);
  if (!kampanye) {
    return { title: "Kampanye Tidak Ditemukan" };
  }

  return {
    title: kampanye.judul,
    description: kampanye.deskripsi.slice(0, 155),
  };
}

export default async function HalamanDetailKampanye({
  params,
}: PropertiHalamanDetailKampanye) {
  const { id } = await params;
  const idKampanye = Number(id);
  if (!Number.isInteger(idKampanye) || idKampanye <= 0) {
    notFound();
  }

  const [kampanye, sesi] = await Promise.all([
    ambilDetailKampanye(idKampanye),
    ambilSesiPengguna(),
  ]);

  if (!kampanye) {
    notFound();
  }

  const berakhir = apakahKampanyeBerakhir(kampanye.batasWaktu);

  return (
    <div className="flex min-h-screen flex-col bg-[#f9fafb]">
      <Navbar />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <div className="mb-6">
          <Button variant="ghost" size="sm" asChild className="-ml-2">
            <Link href="/">
              <ArrowLeft className="h-4 w-4" />
              Kembali ke Beranda Kampanye
            </Link>
          </Button>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start lg:gap-8">
          {/* Sampul + Header Judul (Atas di mobile/tablet, Kiri Atas di desktop) */}
          <div className="space-y-5 lg:col-span-8 lg:col-start-1">
            <div className="overflow-hidden rounded-xl border border-[#eaecf0] bg-white">
              <div className="aspect-video w-full">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={kampanye.gambarSampul}
                  alt={kampanye.judul}
                  className="h-full w-full object-cover"
                />
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="secondary">{kampanye.kategori}</Badge>
                {berakhir ? (
                  <Badge variant="destructive">Penggalangan Berakhir</Badge>
                ) : (
                  <Badge variant="outline" className="text-[#0369a1]">
                    Sedang Berlangsung
                  </Badge>
                )}
              </div>

              <h1 className="text-xl font-semibold leading-tight tracking-tight text-[#00172f] sm:text-2xl lg:text-3xl">
                {kampanye.judul}
              </h1>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[#535862] sm:text-sm">
                <span className="inline-flex items-center gap-1.5">
                  <Building2 className="h-4 w-4 shrink-0 text-[#0284c7]" />
                  <strong className="font-semibold text-[#00172f]">
                    {kampanye.namaAdmin}
                  </strong>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CalendarDays className="h-4 w-4 shrink-0 text-[#0284c7]" />
                  Batas waktu: {formatTanggal(kampanye.batasWaktu)}
                </span>
              </div>
            </div>
          </div>

          {/* Panel Progres & CTA (Muncul tepat di bawah judul pada mobile/tablet, Sticky Kanan pada desktop) */}
          <aside className="lg:sticky lg:top-24 lg:col-span-4 lg:col-start-9 lg:row-span-2 lg:row-start-1">
            <div className="space-y-5 rounded-lg border border-[#eaecf0] bg-white p-5 sm:p-6">
              <ProgressDana
                danaTerkumpul={kampanye.danaTerkumpul}
                targetDana={kampanye.targetDana}
                jumlahDonatur={kampanye.jumlahDonatur}
                batasWaktu={kampanye.batasWaktu}
              />

              <div className="space-y-3 border-t border-slate-100 pt-5">
                {berakhir ? (
                  <div className="space-y-2">
                    <Button
                      className="h-11 w-full rounded-lg text-sm font-medium"
                      disabled
                    >
                      Masa Penggalangan Berakhir
                    </Button>
                    <p className="text-center text-xs text-slate-500">
                      Kampanye berakhir pada{" "}
                      {formatTanggal(kampanye.batasWaktu)}.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <Button
                      className="h-11 w-full rounded-lg text-sm font-medium"
                      asChild
                    >
                      <Link href={`/kampanye/${kampanye.id}/donasi`}>
                        Donasi Sekarang
                        <ArrowRight className="size-4" />
                      </Link>
                    </Button>
                    {!sesi && (
                      <p className="text-center text-xs text-slate-500">
                        Perlu masuk akun sebelum mengirim donasi.
                      </p>
                    )}
                  </div>
                )}

                {sesi?.peran === "ADMIN" && (
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <Button
                      variant="outline"
                      size="sm"
                      className="h-9 rounded-lg border-slate-200 text-xs font-medium"
                      asChild
                    >
                      <Link href={`/admin/kampanye/${kampanye.id}/ubah`}>
                        Ubah Kampanye
                      </Link>
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="h-9 rounded-lg border-slate-200 text-xs font-medium"
                      asChild
                    >
                      <Link href={`/admin/kampanye/${kampanye.id}/kabar`}>
                        Kelola Kabar
                      </Link>
                    </Button>
                  </div>
                )}
              </div>

              <div className="flex items-start gap-2.5 border-t border-slate-100 pt-4 text-xs leading-relaxed text-slate-500">
                <ShieldCheck className="mt-0.5 size-4 shrink-0 text-[#0284c7]" />
                <span>
                  Hanya donasi yang telah terverifikasi pengelola yang dihitung
                  ke total dana terkumpul.
                </span>
              </div>
            </div>
          </aside>

          {/* Tab Cerita, Kabar Terbaru, dan Dukungan */}
          <div className="lg:col-span-8 lg:col-start-1">
            <TabDetailKampanye
              deskripsi={kampanye.deskripsi}
              daftarKabar={kampanye.daftarKabar}
              daftarDukungan={kampanye.daftarDukungan}
            />
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
