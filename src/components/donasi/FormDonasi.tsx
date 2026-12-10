"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, ArrowRight, Loader2, ShieldCheck } from "lucide-react";
import { Controller, useForm } from "react-hook-form";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { formatRupiah } from "@/lib/format";
import { cn } from "@/lib/utilitas";
import {
  type InputLangkahDonasi,
  skemaLangkahDonasi,
} from "@/validasi/donasi";

const PILIHAN_NOMINAL_CEPAT = [25000, 50000, 100000, 250000, 500000, 1000000];

interface PropertiFormDonasi {
  idKampanye: number;
  judulKampanye: string;
  kategoriKampanye: string;
  gambarSampul: string;
  namaDonatur: string;
}

export function FormDonasi({
  idKampanye,
  judulKampanye,
  kategoriKampanye,
  gambarSampul,
  namaDonatur,
}: PropertiFormDonasi) {
  const router = useRouter();
  const [sedangMengarahkan, setSedangMengarahkan] = useState(false);

  const {
    register,
    control,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<InputLangkahDonasi>({
    resolver: zodResolver(skemaLangkahDonasi),
    defaultValues: {
      idKampanye,
      nominal: 50000,
      anonim: false,
      pesanDukungan: "",
    },
  });

  const nominalSaatIni = watch("nominal");
  const anonimSaatIni = watch("anonim");
  const pesanSaatIni = watch("pesanDukungan") ?? "";
  const nominalValid =
    Number.isFinite(nominalSaatIni) && nominalSaatIni > 0 ? nominalSaatIni : 0;

  function lanjutKePembayaran(data: InputLangkahDonasi) {
    setSedangMengarahkan(true);
    const parameter = new URLSearchParams({
      nominal: String(data.nominal),
      anonim: data.anonim ? "1" : "0",
    });
    if (data.pesanDukungan && data.pesanDukungan.trim().length > 0) {
      parameter.set("pesan", data.pesanDukungan.trim());
    }
    router.push(
      `/kampanye/${idKampanye}/donasi/pembayaran?${parameter.toString()}`
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <Link
          href={`/kampanye/${idKampanye}`}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 transition-colors hover:text-slate-900"
        >
          <ArrowLeft className="size-3.5" />
          Kembali ke Detail Kampanye
        </Link>
      </div>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        {/* Kolom Kiri: Formulir nominal dan dukungan */}
        <form
          onSubmit={handleSubmit(lanjutKePembayaran)}
          noValidate
          className="overflow-hidden rounded-lg border border-slate-200/80 bg-white lg:col-span-7"
        >
          <input
            type="hidden"
            {...register("idKampanye", { valueAsNumber: true })}
          />

          <div className="space-y-6 p-6">
            <h1 className="text-xl font-semibold tracking-tight text-slate-900">
              Kirim Donasi
            </h1>

            {errors.idKampanye && (
              <Alert variant="destructive" className="rounded-lg">
                <AlertDescription>{errors.idKampanye.message}</AlertDescription>
              </Alert>
            )}

            {/* Pilihan nominal cepat */}
            <div className="space-y-2">
              <Label className="text-xs font-medium text-slate-700">
                Pilih Nominal Cepat
              </Label>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {PILIHAN_NOMINAL_CEPAT.map((nilai) => {
                  const dipilih = nominalSaatIni === nilai;
                  return (
                    <button
                      key={nilai}
                      type="button"
                      onClick={() =>
                        setValue("nominal", nilai, { shouldValidate: true })
                      }
                      className={cn(
                        "inline-flex h-10 cursor-pointer items-center justify-center rounded-lg border px-3 text-sm tabular-nums transition-colors",
                        dipilih
                          ? "border-[#0284c7] bg-sky-50 font-semibold text-[#0284c7]"
                          : "border-slate-200 bg-white font-medium text-slate-700 hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900"
                      )}
                    >
                      {formatRupiah(nilai)}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Input nominal manual */}
            <div className="space-y-1.5">
              <Label
                htmlFor="nominal"
                className="text-xs font-medium text-slate-700"
              >
                Nominal Donasi (Rp)
              </Label>
              <Input
                id="nominal"
                type="number"
                min={10000}
                step={5000}
                placeholder="Minimal Rp 10.000"
                className="font-semibold tabular-nums"
                aria-invalid={Boolean(errors.nominal)}
                {...register("nominal", { valueAsNumber: true })}
              />
              {errors.nominal && (
                <p className="text-xs font-medium text-rose-600">
                  {errors.nominal.message}
                </p>
              )}
            </div>

            {/* Opsi anonim */}
            <label
              htmlFor="anonim"
              className="flex cursor-pointer items-start gap-3 rounded-lg border border-slate-200/80 bg-slate-50/70 p-3.5 transition-colors hover:border-slate-300"
            >
              <Controller
                name="anonim"
                control={control}
                render={({ field }) => (
                  <Checkbox
                    id="anonim"
                    checked={field.value}
                    onCheckedChange={(centang) =>
                      field.onChange(Boolean(centang))
                    }
                    className="mt-0.5"
                  />
                )}
              />
              <div className="space-y-0.5">
                <span className="block text-sm font-medium text-slate-900">
                  Tampilkan sebagai Anonim
                </span>
                <p className="text-xs leading-relaxed text-slate-500">
                  Nama disembunyikan pada halaman publik kampanye, namun tetap
                  tercatat di riwayat pribadi dan panel verifikasi pengelola.
                </p>
              </div>
            </label>

            {/* Pesan dukungan */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label
                  htmlFor="pesanDukungan"
                  className="text-xs font-medium text-slate-700"
                >
                  Pesan atau Doa Dukungan (Opsional)
                </Label>
                <span className="text-[11px] tabular-nums text-slate-400">
                  {pesanSaatIni.length}/500
                </span>
              </div>
              <Textarea
                id="pesanDukungan"
                rows={4}
                maxLength={500}
                placeholder="Tuliskan doa atau pesan penyemangat untuk penerima manfaat..."
                aria-invalid={Boolean(errors.pesanDukungan)}
                {...register("pesanDukungan")}
              />
              {errors.pesanDukungan && (
                <p className="text-xs font-medium text-rose-600">
                  {errors.pesanDukungan.message}
                </p>
              )}
            </div>
          </div>

          {/* Footer aksi */}
          <div className="border-t border-slate-100 bg-slate-50/70 px-6 py-4">
            <Button
              type="submit"
              className="h-10 w-full rounded-lg text-sm font-medium"
              disabled={isSubmitting || sedangMengarahkan}
            >
              {isSubmitting || sedangMengarahkan ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  Menuju Halaman Pembayaran...
                </>
              ) : (
                <>
                  Lanjut ke Pembayaran
                  {nominalValid >= 10000
                    ? ` (${formatRupiah(nominalValid)})`
                    : ""}
                  <ArrowRight className="size-4" />
                </>
              )}
            </Button>
          </div>
        </form>

        {/* Kolom Kanan: Ringkasan kampanye & donasi */}
        <aside className="order-first lg:sticky lg:top-24 lg:order-last lg:col-span-5">
          <div className="overflow-hidden rounded-lg border border-slate-200/80 bg-white">
            <div className="aspect-video w-full overflow-hidden border-b border-slate-100 bg-slate-100">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={gambarSampul}
                alt={judulKampanye}
                className="h-full w-full object-cover"
              />
            </div>

            <div className="space-y-4 p-5">
              <div className="space-y-1">
                <p className="text-xs font-medium text-[#0284c7]">
                  {kategoriKampanye}
                </p>
                <h2 className="text-sm font-semibold leading-snug text-slate-900 sm:text-base">
                  {judulKampanye}
                </h2>
              </div>

              <div className="space-y-2.5 border-t border-slate-100 pt-4 text-xs">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-slate-500">Donatur</span>
                  <span className="font-medium text-slate-900">
                    {anonimSaatIni ? "Anonim (di publik)" : namaDonatur}
                  </span>
                </div>
                <div className="flex items-baseline justify-between gap-3">
                  <span className="text-slate-500">Nominal donasi</span>
                  <span className="text-base font-semibold tabular-nums text-[#0284c7]">
                    {formatRupiah(nominalValid)}
                  </span>
                </div>
              </div>

              <div className="flex items-start gap-2.5 border-t border-slate-100 pt-4 text-xs leading-relaxed text-slate-500">
                <ShieldCheck className="mt-0.5 size-4 shrink-0 text-[#0284c7]" />
                <span>
                  Pada langkah berikutnya Anda akan memilih Virtual Account
                  tujuan dan mengunggah bukti transfer untuk verifikasi
                  pengelola.
                </span>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
