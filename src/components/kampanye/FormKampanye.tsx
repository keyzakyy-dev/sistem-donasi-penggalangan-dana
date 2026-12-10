"use client";

import { ChangeEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowLeft,
  ExternalLink,
  ImagePlus,
  Loader2,
  Save,
  Upload,
} from "lucide-react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { formatRupiah } from "@/lib/format";
import { DAFTAR_KATEGORI_KAMPANYE } from "@/tipe/indeks";
import { type InputKampanye, skemaKampanye } from "@/validasi/kampanye";

interface DataAwalFormKampanye {
  id: number;
  judul: string;
  deskripsi: string;
  kategori: string;
  targetDana: number;
  batasWaktu: string;
  gambarSampul: string;
}

interface PropertiFormKampanye {
  mode: "tambah" | "ubah";
  dataAwal?: DataAwalFormKampanye;
}

const UKURAN_MAKS_BYTE = 2 * 1024 * 1024;
const MIME_VALID = ["image/jpeg", "image/png", "image/webp"];

/**
 * Mengubah ISO string tanggal menjadi format input date HTML (YYYY-MM-DD).
 */
function keFormatInputTanggal(isoTanggal?: string): string {
  if (!isoTanggal) {
    const tigaPuluhHariLagi = new Date();
    tigaPuluhHariLagi.setDate(tigaPuluhHariLagi.getDate() + 30);
    return tigaPuluhHariLagi.toISOString().slice(0, 10);
  }
  return new Date(isoTanggal).toISOString().slice(0, 10);
}

export function FormKampanye({ mode, dataAwal }: PropertiFormKampanye) {
  const router = useRouter();
  const [sedangUnggah, setSedangUnggah] = useState(false);
  const [pesanErrorUmum, setPesanErrorUmum] = useState<string | null>(null);

  const kategoriDefault = DAFTAR_KATEGORI_KAMPANYE.includes(
    (dataAwal?.kategori ?? "") as (typeof DAFTAR_KATEGORI_KAMPANYE)[number]
  )
    ? (dataAwal?.kategori as (typeof DAFTAR_KATEGORI_KAMPANYE)[number])
    : "Bencana Alam";

  const {
    register,
    control,
    handleSubmit,
    setValue,
    watch,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<InputKampanye>({
    resolver: zodResolver(skemaKampanye),
    defaultValues: {
      judul: dataAwal?.judul ?? "",
      deskripsi: dataAwal?.deskripsi ?? "",
      kategori: kategoriDefault,
      targetDana: dataAwal?.targetDana ?? 10000000,
      batasWaktu: keFormatInputTanggal(dataAwal?.batasWaktu),
      gambarSampul: dataAwal?.gambarSampul ?? "",
    },
  });

  const gambarSampulSaatIni = watch("gambarSampul");
  const targetDanaSaatIni = watch("targetDana");

  async function tanganiPilihGambar(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) {
      return;
    }

    if (!MIME_VALID.includes(file.type)) {
      const pesan = "Format gambar harus JPG, PNG, atau WebP.";
      setError("gambarSampul", { message: pesan });
      toast.error(pesan);
      e.target.value = "";
      return;
    }

    if (file.size > UKURAN_MAKS_BYTE) {
      const pesan = "Ukuran gambar maksimal 2 MB.";
      setError("gambarSampul", { message: pesan });
      toast.error(pesan);
      e.target.value = "";
      return;
    }

    setSedangUnggah(true);
    try {
      const formData = new FormData();
      formData.append("file", file);

      const respons = await fetch("/api/unggahan", {
        method: "POST",
        body: formData,
      });

      const hasil = await respons.json();
      if (!respons.ok || !hasil.sukses) {
        const pesan = hasil.pesan || "Gagal mengunggah gambar sampul.";
        setError("gambarSampul", { message: pesan });
        toast.error(pesan);
        return;
      }

      setValue("gambarSampul", hasil.data.url, { shouldValidate: true });
      toast.success("Gambar sampul berhasil diunggah.");
    } catch {
      toast.error("Terjadi gangguan jaringan saat mengunggah gambar.");
    } finally {
      setSedangUnggah(false);
    }
  }

  async function kirimFormulir(data: InputKampanye) {
    setPesanErrorUmum(null);

    const url =
      mode === "tambah"
        ? "/api/kampanye"
        : `/api/kampanye/${dataAwal?.id}`;
    const metode = mode === "tambah" ? "POST" : "PUT";

    try {
      const respons = await fetch(url, {
        method: metode,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      const hasil = await respons.json();
      if (!respons.ok || !hasil.sukses) {
        if (hasil.galat) {
          const daftarKolom: Array<keyof InputKampanye> = [
            "judul",
            "deskripsi",
            "kategori",
            "targetDana",
            "batasWaktu",
            "gambarSampul",
          ];
          for (const [kolom, pesanList] of Object.entries(hasil.galat)) {
            const pesan = Array.isArray(pesanList) ? pesanList[0] : null;
            if (pesan && daftarKolom.includes(kolom as keyof InputKampanye)) {
              setError(kolom as keyof InputKampanye, { message: pesan });
            }
          }
        }
        const pesanGagal = hasil.pesan || "Gagal menyimpan data kampanye.";
        setPesanErrorUmum(pesanGagal);
        toast.error(pesanGagal);
        return;
      }

      toast.success(
        hasil.pesan ||
          (mode === "tambah"
            ? "Kampanye baru berhasil dibuat."
            : "Perubahan kampanye berhasil disimpan.")
      );
      router.push("/admin/kampanye");
      router.refresh();
    } catch {
      const pesan = "Tidak dapat terhubung ke server. Coba beberapa saat lagi.";
      setPesanErrorUmum(pesan);
      toast.error(pesan);
    }
  }

  return (
    <form
      onSubmit={handleSubmit(kirimFormulir)}
      className="space-y-6"
      noValidate
    >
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
            {mode === "tambah"
              ? "Tambah Kampanye Baru"
              : "Ubah Data Kampanye"}
          </h1>
        </div>

        {mode === "ubah" && dataAwal && (
          <Link
            href={`/kampanye/${dataAwal.id}`}
            className="inline-flex h-9 w-fit items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900"
          >
            <ExternalLink className="size-3.5 text-slate-500" />
            Lihat halaman publik
          </Link>
        )}
      </div>

      {pesanErrorUmum && (
        <Alert variant="destructive" className="rounded-lg">
          <AlertDescription>{pesanErrorUmum}</AlertDescription>
        </Alert>
      )}

      {/* Tata letak 2 kolom */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Kolom Kiri: Informasi Utama */}
        <div className="flex flex-col gap-5 rounded-lg border border-slate-200/80 bg-white p-5 sm:p-6 lg:col-span-7">
          <div className="border-b border-slate-100 pb-3.5">
            <h2 className="text-base font-semibold text-slate-900">
              Informasi Utama
            </h2>
          </div>

          <div className="space-y-2">
            <Label htmlFor="judul" className="text-xs font-medium text-slate-700">
              Judul Kampanye
            </Label>
            <Input
              id="judul"
              placeholder="Contoh: Bantuan Darurat Korban Bencana Alam"
              aria-invalid={Boolean(errors.judul)}
              {...register("judul")}
            />
            {errors.judul && (
              <p className="text-xs font-medium text-destructive">
                {errors.judul.message}
              </p>
            )}
          </div>

          <div className="flex flex-1 flex-col gap-2">
            <Label
              htmlFor="deskripsi"
              className="text-xs font-medium text-slate-700"
            >
              Deskripsi Cerita Kampanye
            </Label>
            <Textarea
              id="deskripsi"
              rows={10}
              className="min-h-[180px] flex-1 lg:min-h-[260px]"
              placeholder="Ceritakan latar belakang kebutuhan, penerima manfaat, serta rencana penyaluran dana secara transparan..."
              aria-invalid={Boolean(errors.deskripsi)}
              {...register("deskripsi")}
            />
            {errors.deskripsi && (
              <p className="text-xs font-medium text-destructive">
                {errors.deskripsi.message}
              </p>
            )}
          </div>
        </div>

        {/* Kolom Kanan: Pengaturan Target & Gambar Sampul */}
        <div className="space-y-6 lg:col-span-5">
          {/* Kartu Pengaturan & Target */}
          <div className="space-y-4 rounded-lg border border-slate-200/80 bg-white p-5 sm:p-6">
            <div className="border-b border-slate-100 pb-3.5">
              <h2 className="text-base font-semibold text-slate-900">
                Pengaturan & Target
              </h2>
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="kategori"
                className="text-xs font-medium text-slate-700"
              >
                Kategori Sosial
              </Label>
              <Controller
                name="kategori"
                control={control}
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger
                      id="kategori"
                      className="h-10 w-full rounded-lg border-[#d5d9e2] bg-white"
                    >
                      <SelectValue placeholder="Pilih kategori" />
                    </SelectTrigger>
                    <SelectContent>
                      {DAFTAR_KATEGORI_KAMPANYE.map((kategori) => (
                        <SelectItem key={kategori} value={kategori}>
                          {kategori}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
              {errors.kategori && (
                <p className="text-xs font-medium text-destructive">
                  {errors.kategori.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <Label
                  htmlFor="targetDana"
                  className="text-xs font-medium text-slate-700"
                >
                  Target Dana (Rp)
                </Label>
                <span className="text-xs font-semibold tabular-nums text-sky-700">
                  {Number.isFinite(targetDanaSaatIni)
                    ? formatRupiah(targetDanaSaatIni)
                    : "Rp 0"}
                </span>
              </div>
              <Input
                id="targetDana"
                type="number"
                min={100000}
                step={50000}
                placeholder="10000000"
                className="tabular-nums"
                aria-invalid={Boolean(errors.targetDana)}
                {...register("targetDana", { valueAsNumber: true })}
              />
              {errors.targetDana && (
                <p className="text-xs font-medium text-destructive">
                  {errors.targetDana.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="batasWaktu"
                className="text-xs font-medium text-slate-700"
              >
                Batas Waktu Penggalangan
              </Label>
              <Input
                id="batasWaktu"
                type="date"
                aria-invalid={Boolean(errors.batasWaktu)}
                {...register("batasWaktu")}
              />
              {errors.batasWaktu && (
                <p className="text-xs font-medium text-destructive">
                  {errors.batasWaktu.message}
                </p>
              )}
            </div>
          </div>

          {/* Kartu Gambar Sampul */}
          <div className="space-y-4 rounded-lg border border-slate-200/80 bg-white p-5 sm:p-6">
            <div className="border-b border-slate-100 pb-3.5">
              <h2 className="text-base font-semibold text-slate-900">
                Gambar Sampul
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Format JPG, PNG, atau WebP, ukuran maksimal 2 MB.
              </p>
            </div>

            <input type="hidden" {...register("gambarSampul")} />

            <div className="relative aspect-video w-full overflow-hidden rounded-md border border-slate-200 bg-slate-50">
              {gambarSampulSaatIni ? (
                <img
                  src={gambarSampulSaatIni}
                  alt="Pratinjau gambar sampul kampanye"
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full flex-col items-center justify-center gap-1.5 text-slate-400">
                  <ImagePlus className="size-7" />
                  <span className="text-xs">Belum ada gambar sampul</span>
                </div>
              )}
            </div>

            <div>
              <Label
                htmlFor="unggahanGambar"
                className="inline-flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900"
              >
                {sedangUnggah ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    Mengunggah gambar...
                  </>
                ) : (
                  <>
                    <Upload className="size-4 text-slate-500" />
                    {gambarSampulSaatIni
                      ? "Ganti Gambar Sampul"
                      : "Pilih Gambar Sampul"}
                  </>
                )}
              </Label>
              <Input
                id="unggahanGambar"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={tanganiPilihGambar}
                disabled={sedangUnggah}
              />
            </div>

            {errors.gambarSampul && (
              <p className="text-xs font-medium text-destructive">
                {errors.gambarSampul.message}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Bilah aksi bawah */}
      <div className="flex flex-col-reverse gap-2.5 rounded-lg border border-slate-200/80 bg-white px-5 py-4 sm:flex-row sm:items-center sm:justify-end sm:gap-3">
        <Button
          type="button"
          variant="outline"
          className="w-full rounded-lg sm:w-auto"
          asChild
        >
          <Link href="/admin/kampanye">Batal</Link>
        </Button>
        <Button
          type="submit"
          className="w-full rounded-lg px-5 sm:w-auto"
          disabled={isSubmitting || sedangUnggah}
        >
          {isSubmitting ? (
            <>
              <Loader2 className="mr-2 size-4 animate-spin" />
              Menyimpan...
            </>
          ) : (
            <>
              <Save className="mr-2 size-4" />
              {mode === "tambah" ? "Simpan Kampanye" : "Simpan Perubahan"}
            </>
          )}
        </Button>
      </div>
    </form>
  );
}
