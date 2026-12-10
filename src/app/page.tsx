import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  FolderHeart,
  HeartHandshake,
  SearchX,
  TrendingUp,
} from "lucide-react";
import { DaftarKampanyeBeranda } from "@/components/kampanye/DaftarKampanyeBeranda";
import { FilterBerandaKampanye } from "@/components/kampanye/FilterBerandaKampanye";
import { MockupHero } from "@/components/kampanye/MockupHero";
import { AngkaBerjalan } from "@/components/tata-letak/AngkaBerjalan";
import { AnimasiMuncul } from "@/components/tata-letak/AnimasiMuncul";
import { Footer } from "@/components/tata-letak/Footer";
import { Navbar } from "@/components/tata-letak/Navbar";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { ambilSesiPengguna } from "@/lib/autentikasi";
import { ambilDaftarKampanye } from "@/lib/kampanye";

interface PropertiHalamanBeranda {
  searchParams: Promise<{
    pesan?: string;
    pencarian?: string;
    kategori?: string;
  }>;
}

export default async function HalamanBeranda({
  searchParams,
}: PropertiHalamanBeranda) {
  const parameter = await searchParams;
  const pencarian = parameter.pencarian?.trim() ?? "";
  const kategori = parameter.kategori?.trim() || "SEMUA";
  const aksesDitolak = parameter.pesan === "akses-ditolak";

  const [sesi, daftarKampanye, semuaKampanye] = await Promise.all([
    ambilSesiPengguna(),
    ambilDaftarKampanye({ pencarian, kategori }),
    ambilDaftarKampanye(),
  ]);

  const totalDanaTerkumpul = semuaKampanye.reduce(
    (acc, item) => acc + item.danaTerkumpul,
    0
  );
  const totalDonasiTerverifikasi = semuaKampanye.reduce(
    (acc, item) => acc + item.jumlahDonatur,
    0
  );

  // Ambil hingga 6 kampanye teratas untuk rotasi pratinjau mockup hero
  const daftarKampanyeUnggulan = [...semuaKampanye]
    .sort((a, b) => b.danaTerkumpul - a.danaTerkumpul)
    .slice(0, 6);

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <Navbar />

      <main className="flex-1">
        {/* Hero Section 2 Kolom (Kiri: Teks & CTA, Kanan: Mockup Pratinjau UI) */}
        <section className="latar-grid-hero">
          <div className="mx-auto max-w-7xl px-4 pt-8 pb-12 sm:px-6 sm:pt-14 sm:pb-16 lg:px-8 lg:pt-16 lg:pb-20">
            {aksesDitolak && (
              <Alert
                variant="destructive"
                className="mb-8 max-w-2xl rounded-lg"
              >
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  Akses ditolak. Halaman tersebut hanya dapat diakses oleh akun
                  Admin pengelola kampanye.
                </AlertDescription>
              </Alert>
            )}

            <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
              {/* Kolom Kiri: Teks, Deskripsi, CTA, & Poin Utama */}
              <div className="space-y-6 lg:col-span-6">
                <AnimasiMuncul langsung arah="atas" jedaMs={0}>
                  <h1 className="text-3xl font-semibold leading-[1.14] tracking-[-0.02em] text-[#00172f] sm:text-5xl lg:text-[52px]">
                    Bantu Sesama dengan{" "}
                    <span className="text-[#0ea5e9]">Transparan</span>
                  </h1>
                </AnimasiMuncul>

                <AnimasiMuncul langsung arah="atas" jedaMs={90}>
                  <p className="max-w-lg text-base leading-relaxed text-[#535862] sm:text-lg">
                    Salurkan donasi sosial Anda dan pantau progres serta
                    penyalurannya secara terbuka.
                  </p>
                </AnimasiMuncul>

                <AnimasiMuncul langsung arah="atas" jedaMs={170}>
                  <div className="flex flex-col gap-2.5 pt-1 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3">
                    <Button size="lg" className="w-full sm:w-auto" asChild>
                      <a href="#daftar-kampanye">
                        Jelajahi Kampanye
                        <ArrowRight className="h-4 w-4" />
                      </a>
                    </Button>
                    {sesi?.peran === "DONATUR" && (
                      <Button
                        size="lg"
                        variant="outline"
                        className="w-full sm:w-auto"
                        asChild
                      >
                        <Link href="/donasi-saya">Riwayat Donasi Saya</Link>
                      </Button>
                    )}
                  </div>
                </AnimasiMuncul>

                <AnimasiMuncul langsung arah="atas" jedaMs={250}>
                  <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-2 text-xs font-medium text-[#535862] sm:text-sm">
                    <span className="inline-flex items-center gap-1.5">
                      <CheckCircle2 className="h-4 w-4 text-[#0284c7]" />
                      Verifikasi Transparan
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <CheckCircle2 className="h-4 w-4 text-[#0284c7]" />
                      Progress Otomatis
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <CheckCircle2 className="h-4 w-4 text-[#0284c7]" />
                      Kabar Penyaluran
                    </span>
                  </div>
                </AnimasiMuncul>
              </div>

              {/* Kolom Kanan: Mockup Pratinjau UI */}
              <div className="lg:col-span-6">
                <AnimasiMuncul langsung arah="skala" jedaMs={140} durasiMs={700}>
                  <MockupHero daftarKampanye={daftarKampanyeUnggulan} />
                </AnimasiMuncul>
              </div>
            </div>
          </div>
        </section>

        {/* Section Ringkasan Statistik */}
        <section
          aria-label="Ringkasan statistik donasi"
          className="border-t border-slate-200/80 bg-white"
        >
          <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
            <AnimasiMuncul arah="atas" jedaMs={0}>
              <div className="panel-gradien-biru rounded-xl border border-sky-200/80 px-5 py-6 sm:px-6 sm:py-7 lg:px-8 lg:py-8">
                <div className="grid grid-cols-1 divide-y divide-sky-200/70 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
                  <AnimasiMuncul
                    arah="atas"
                    jedaMs={60}
                    className="flex flex-col items-center py-4 text-center first:pt-0 sm:px-4 sm:py-1 md:px-6 lg:px-8"
                  >
                    <TrendingUp className="mb-2.5 size-5 stroke-[1.75] text-[#0284c7]" />
                    <p className="text-2xl font-semibold tracking-tight tabular-nums text-[#00172f] sm:text-xl md:text-2xl lg:text-[32px]">
                      <AngkaBerjalan nilai={totalDanaTerkumpul} format="rupiah" />
                    </p>
                    <p className="mt-1.5 text-xs font-medium text-slate-600 lg:text-sm">
                      Total Dana Terverifikasi
                    </p>
                  </AnimasiMuncul>

                  <AnimasiMuncul
                    arah="atas"
                    jedaMs={140}
                    className="flex flex-col items-center py-4 text-center sm:px-4 sm:py-1 md:px-6 lg:px-8"
                  >
                    <FolderHeart className="mb-2.5 size-5 stroke-[1.75] text-[#0284c7]" />
                    <p className="text-2xl font-semibold tracking-tight tabular-nums text-[#00172f] sm:text-xl md:text-2xl lg:text-[32px]">
                      <AngkaBerjalan nilai={semuaKampanye.length} />
                    </p>
                    <p className="mt-1.5 text-xs font-medium text-slate-600 lg:text-sm">
                      Kampanye Tersedia
                    </p>
                  </AnimasiMuncul>

                  <AnimasiMuncul
                    arah="atas"
                    jedaMs={220}
                    className="flex flex-col items-center py-4 text-center last:pb-0 sm:px-4 sm:py-1 md:px-6 lg:px-8"
                  >
                    <HeartHandshake className="mb-2.5 size-5 stroke-[1.75] text-[#0284c7]" />
                    <p className="text-2xl font-semibold tracking-tight tabular-nums text-[#00172f] sm:text-xl md:text-2xl lg:text-[32px]">
                      <AngkaBerjalan nilai={totalDonasiTerverifikasi} />
                    </p>
                    <p className="mt-1.5 text-xs font-medium text-slate-600 lg:text-sm">
                      Donasi Terverifikasi
                    </p>
                  </AnimasiMuncul>
                </div>
              </div>
            </AnimasiMuncul>
          </div>
        </section>

        {/* Section Daftar Kampanye */}
        <section
          id="daftar-kampanye"
          className="border-t border-slate-200/80 bg-[#f8fafc]"
        >
          <div className="mx-auto max-w-7xl space-y-6 px-4 py-14 sm:px-6 sm:py-16 lg:px-8">
            <AnimasiMuncul arah="atas" jedaMs={0}>
              <FilterBerandaKampanye
                pencarianAwal={pencarian}
                kategoriAwal={kategori}
              />
            </AnimasiMuncul>

            {daftarKampanye.length === 0 ? (
              <AnimasiMuncul arah="atas" jedaMs={80}>
                <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
                  <SearchX className="h-10 w-10 text-slate-300" />
                  <h3 className="mt-3 text-base font-semibold text-slate-900">
                    Kampanye tidak ditemukan
                  </h3>
                  <p className="mt-1 max-w-md text-sm text-slate-500">
                    Tidak ada kampanye yang sesuai dengan pencarian atau kategori
                    yang Anda pilih. Coba ubah kata kunci atau pilih kategori lain.
                  </p>
                  <Button variant="outline" className="mt-5 rounded-lg" asChild>
                    <Link href="/">Tampilkan Semua Kampanye</Link>
                  </Button>
                </div>
              </AnimasiMuncul>
            ) : (
              <DaftarKampanyeBeranda
                key={`${kategori}-${pencarian}`}
                daftarKampanye={daftarKampanye}
              />
            )}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
