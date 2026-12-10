"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowLeft,
  ExternalLink,
  Loader2,
  Megaphone,
  Pencil,
  Plus,
  Save,
  Trash2,
  X,
} from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { formatTanggalWaktu } from "@/lib/format";
import { cn } from "@/lib/utilitas";
import type { KabarKampanyeItem } from "@/tipe/indeks";
import {
  type InputKabarKampanye,
  skemaKabarKampanye,
} from "@/validasi/kampanye";

interface PropertiKelolaKabar {
  idKampanye: number;
  judulKampanye: string;
  daftarKabar: KabarKampanyeItem[];
}

export function KelolaKabarKampanye({
  idKampanye,
  judulKampanye,
  daftarKabar,
}: PropertiKelolaKabar) {
  const router = useRouter();
  const [kabarSedangDiubah, setKabarSedangDiubah] =
    useState<KabarKampanyeItem | null>(null);
  const [kabarAkanDihapus, setKabarAkanDihapus] =
    useState<KabarKampanyeItem | null>(null);
  const [sedangMenghapus, setSedangMenghapus] = useState(false);
  const [pesanErrorUmum, setPesanErrorUmum] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<InputKabarKampanye>({
    resolver: zodResolver(skemaKabarKampanye),
    defaultValues: {
      judul: "",
      isi: "",
    },
  });

  function mulaiUbahKabar(kabar: KabarKampanyeItem) {
    setKabarSedangDiubah(kabar);
    setPesanErrorUmum(null);
    reset({
      judul: kabar.judul,
      isi: kabar.isi,
    });
  }

  function batalUbahKabar() {
    setKabarSedangDiubah(null);
    setPesanErrorUmum(null);
    reset({
      judul: "",
      isi: "",
    });
  }

  async function kirimKabar(data: InputKabarKampanye) {
    setPesanErrorUmum(null);

    const sedangEdit = Boolean(kabarSedangDiubah);
    const url = sedangEdit
      ? `/api/kampanye/${idKampanye}/kabar/${kabarSedangDiubah?.id}`
      : `/api/kampanye/${idKampanye}/kabar`;
    const metode = sedangEdit ? "PUT" : "POST";

    try {
      const respons = await fetch(url, {
        method: metode,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      const hasil = await respons.json();
      if (!respons.ok || !hasil.sukses) {
        if (hasil.galat) {
          for (const [kolom, pesanList] of Object.entries(hasil.galat)) {
            const pesan = Array.isArray(pesanList) ? pesanList[0] : null;
            if (pesan && (kolom === "judul" || kolom === "isi")) {
              setError(kolom, { message: pesan });
            }
          }
        }
        const pesanGagal = hasil.pesan || "Gagal menyimpan kabar terbaru.";
        setPesanErrorUmum(pesanGagal);
        toast.error(pesanGagal);
        return;
      }

      toast.success(
        hasil.pesan ||
          (sedangEdit
            ? "Kabar kampanye berhasil diperbarui."
            : "Kabar terbaru berhasil dipublikasikan.")
      );
      batalUbahKabar();
      router.refresh();
    } catch {
      const pesan = "Terjadi kesalahan jaringan saat menyimpan kabar terbaru.";
      setPesanErrorUmum(pesan);
      toast.error(pesan);
    }
  }

  async function konfirmasiHapusKabar() {
    if (!kabarAkanDihapus) {
      return;
    }

    setSedangMenghapus(true);
    try {
      const respons = await fetch(
        `/api/kampanye/${idKampanye}/kabar/${kabarAkanDihapus.id}`,
        { method: "DELETE" }
      );
      const hasil = await respons.json();

      if (!respons.ok || !hasil.sukses) {
        toast.error(hasil.pesan || "Gagal menghapus kabar kampanye.");
        return;
      }

      if (kabarSedangDiubah?.id === kabarAkanDihapus.id) {
        batalUbahKabar();
      }
      toast.success(hasil.pesan || "Kabar kampanye berhasil dihapus.");
      setKabarAkanDihapus(null);
      router.refresh();
    } catch {
      toast.error("Terjadi gangguan jaringan saat menghapus kabar.");
    } finally {
      setSedangMenghapus(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Header halaman */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <Link
            href="/admin/kampanye"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 transition-colors hover:text-slate-900"
          >
            <ArrowLeft className="size-3.5" />
            Kembali ke daftar kampanye
          </Link>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Kabar Penyaluran Dana
          </h1>
          <p className="text-sm text-slate-600">{judulKampanye}</p>
        </div>

        <Link
          href={`/kampanye/${idKampanye}`}
          className="inline-flex h-9 w-fit items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900"
        >
          <ExternalLink className="size-3.5 text-slate-500" />
          Lihat halaman publik
        </Link>
      </div>

      {/* Tata letak 2 kolom */}
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        {/* Kolom Kiri: Form Tulis / Ubah Kabar */}
        <section className="rounded-lg border border-slate-200/80 bg-white p-5 sm:p-6 lg:col-span-5">
          <div className="mb-5 flex items-center justify-between border-b border-slate-100 pb-3.5">
            <h2 className="text-base font-semibold text-slate-900">
              {kabarSedangDiubah ? "Ubah Kabar" : "Tulis Kabar"}
            </h2>
            {kabarSedangDiubah && (
              <span className="text-xs font-medium text-sky-700">
                Mode sunting
              </span>
            )}
          </div>

          {pesanErrorUmum && (
            <Alert variant="destructive" className="mb-4 rounded-lg">
              <AlertDescription>{pesanErrorUmum}</AlertDescription>
            </Alert>
          )}

          <form
            onSubmit={handleSubmit(kirimKabar)}
            className="space-y-4"
            noValidate
          >
            <div className="space-y-2">
              <Label
                htmlFor="judulKabar"
                className="text-xs font-medium text-slate-700"
              >
                Judul Kabar
              </Label>
              <Input
                id="judulKabar"
                placeholder="Contoh: Penyaluran Bantuan Tahap 2 ke Posko Utama"
                aria-invalid={Boolean(errors.judul)}
                {...register("judul")}
              />
              {errors.judul && (
                <p className="text-xs font-medium text-destructive">
                  {errors.judul.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="isiKabar"
                className="text-xs font-medium text-slate-700"
              >
                Isi Laporan Penyaluran Dana
              </Label>
              <Textarea
                id="isiKabar"
                rows={7}
                className="min-h-[180px]"
                placeholder="Jelaskan rincian kegiatan penyaluran, jumlah penerima manfaat, atau penggunaan dana..."
                aria-invalid={Boolean(errors.isi)}
                {...register("isi")}
              />
              {errors.isi && (
                <p className="text-xs font-medium text-destructive">
                  {errors.isi.message}
                </p>
              )}
            </div>

            <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:flex-wrap sm:items-center sm:justify-end">
              {kabarSedangDiubah && (
                <Button
                  type="button"
                  variant="outline"
                  className="w-full rounded-lg sm:w-auto"
                  onClick={batalUbahKabar}
                  disabled={isSubmitting}
                >
                  <X className="mr-1.5 size-4" />
                  Batal
                </Button>
              )}
              <Button
                type="submit"
                className="w-full rounded-lg sm:w-auto"
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 size-4 animate-spin" />
                    Menyimpan...
                  </>
                ) : kabarSedangDiubah ? (
                  <>
                    <Save className="mr-2 size-4" />
                    Simpan Perubahan
                  </>
                ) : (
                  <>
                    <Plus className="mr-2 size-4" />
                    Publikasikan Kabar
                  </>
                )}
              </Button>
            </div>
          </form>
        </section>

        {/* Kolom Kanan: Riwayat Kabar */}
        <section className="overflow-hidden rounded-lg border border-slate-200/80 bg-white lg:col-span-7">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 sm:px-6">
            <h2 className="text-base font-semibold text-slate-900">
              Riwayat Kabar
            </h2>
            <span className="text-xs font-medium tabular-nums text-slate-500">
              {daftarKabar.length} kabar
            </span>
          </div>

          {daftarKabar.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
              <Megaphone className="size-8 text-slate-300" />
              <p className="mt-3 text-sm font-medium text-slate-900">
                Belum ada kabar pada kampanye ini
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Gunakan formulir di samping untuk menerbitkan laporan
                penggunaan dana pertama.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {daftarKabar.map((kabar) => {
                const sedangDiedit = kabarSedangDiubah?.id === kabar.id;
                return (
                  <article
                    key={kabar.id}
                    className={cn(
                      "space-y-3 p-5 transition-colors sm:p-6",
                      sedangDiedit && "bg-sky-50/50"
                    )}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0 flex-1 space-y-1">
                        <h3 className="text-sm font-semibold text-slate-900 sm:text-base">
                          {kabar.judul}
                        </h3>
                        <p className="text-xs text-slate-500">
                          {formatTanggalWaktu(kabar.dibuatPada)} &middot;{" "}
                          {kabar.namaAdmin}
                        </p>
                      </div>

                      <div className="flex shrink-0 items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => mulaiUbahKabar(kabar)}
                          className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900"
                        >
                          <Pencil className="size-3.5 text-slate-500" />
                          Ubah
                        </button>
                        <button
                          type="button"
                          title="Hapus kabar"
                          aria-label={`Hapus kabar ${kabar.judul}`}
                          onClick={() => setKabarAkanDihapus(kabar)}
                          className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600"
                        >
                          <Trash2 className="size-4" />
                        </button>
                      </div>
                    </div>

                    <p className="whitespace-pre-line text-sm leading-relaxed text-slate-600">
                      {kabar.isi}
                    </p>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>

      <Dialog
        open={Boolean(kabarAkanDihapus)}
        onOpenChange={(terbuka) => {
          if (!terbuka && !sedangMenghapus) {
            setKabarAkanDihapus(null);
          }
        }}
      >
        <DialogContent className="gap-0 overflow-hidden p-0 sm:max-w-[440px]">
          <div className="space-y-4 p-6">
            <DialogHeader className="gap-1.5 pr-8 text-left">
              <DialogTitle className="text-base font-semibold tracking-tight text-slate-900">
                Hapus kabar?
              </DialogTitle>
              <DialogDescription className="text-sm leading-relaxed text-slate-500">
                Laporan ini akan dihapus permanen dan tidak lagi tampil pada
                halaman publik kampanye.
              </DialogDescription>
            </DialogHeader>

            {kabarAkanDihapus && (
              <div className="rounded-lg border border-slate-200/80 bg-slate-50/80 p-3.5">
                <p className="line-clamp-2 text-sm font-medium text-slate-900">
                  {kabarAkanDihapus.judul}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  {formatTanggalWaktu(kabarAkanDihapus.dibuatPada)} &middot;{" "}
                  {kabarAkanDihapus.namaAdmin}
                </p>
              </div>
            )}
          </div>

          <DialogFooter className="border-t border-slate-100 bg-slate-50/70 px-6 py-3.5">
            <Button
              type="button"
              variant="outline"
              className="h-9 rounded-lg border-slate-200 bg-white px-4 text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-slate-900"
              onClick={() => setKabarAkanDihapus(null)}
              disabled={sedangMenghapus}
            >
              Batal
            </Button>
            <Button
              type="button"
              variant="destructive"
              className="h-9 rounded-lg bg-rose-600 px-4 text-xs font-medium text-white hover:bg-rose-700"
              onClick={konfirmasiHapusKabar}
              disabled={sedangMenghapus}
            >
              {sedangMenghapus ? (
                <>
                  <Loader2 className="mr-1.5 size-3.5 animate-spin" />
                  Menghapus...
                </>
              ) : (
                "Hapus Kabar"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
