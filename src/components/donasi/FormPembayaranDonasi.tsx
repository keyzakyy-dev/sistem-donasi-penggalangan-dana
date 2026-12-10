"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowLeft,
  Check,
  Copy,
  ImagePlus,
  Loader2,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { formatRupiah } from "@/lib/format";
import { cn } from "@/lib/utilitas";
import {
  DAFTAR_METODE_TRANSFER,
  type InputKirimDonasi,
  type MetodeTransfer,
  skemaKirimDonasi,
} from "@/validasi/donasi";

interface DetailRekeningVa {
  kode: string;
  nama: MetodeTransfer;
  nomorVa: string;
  atasNama: string;
  logo: string;
}

const PETA_REKENING_VA: Record<MetodeTransfer, DetailRekeningVa> = {
  "BCA Virtual Account": {
    kode: "BCA",
    nama: "BCA Virtual Account",
    nomorVa: "8801 0812 3456 7890",
    atasNama: "Yayasan PeduliBersama",
    logo: "/logo-bank/bca.svg",
  },
  "Mandiri Virtual Account": {
    kode: "Mandiri",
    nama: "Mandiri Virtual Account",
    nomorVa: "8902 0812 3456 7890",
    atasNama: "Yayasan PeduliBersama",
    logo: "/logo-bank/mandiri.svg",
  },
  "BNI Virtual Account": {
    kode: "BNI",
    nama: "BNI Virtual Account",
    nomorVa: "8808 0812 3456 7890",
    atasNama: "Yayasan PeduliBersama",
    logo: "/logo-bank/bni.svg",
  },
  "BRI Virtual Account": {
    kode: "BRI",
    nama: "BRI Virtual Account",
    nomorVa: "8810 0812 3456 7890",
    atasNama: "Yayasan PeduliBersama",
    logo: "/logo-bank/bri.svg",
  },
};

interface PropertiFormPembayaranDonasi {
  idKampanye: number;
  judulKampanye: string;
  kategoriKampanye: string;
  gambarSampul: string;
  namaDonatur: string;
  nominal: number;
  anonim: boolean;
  pesanDukungan: string;
}

export function FormPembayaranDonasi({
  idKampanye,
  judulKampanye,
  kategoriKampanye,
  gambarSampul,
  namaDonatur,
  nominal,
  anonim,
  pesanDukungan,
}: PropertiFormPembayaranDonasi) {
  const router = useRouter();
  const inputFileRef = useRef<HTMLInputElement | null>(null);
  const [pesanErrorUmum, setPesanErrorUmum] = useState<string | null>(null);
  const [sedangUnggah, setSedangUnggah] = useState(false);
  const [galatUnggahan, setGalatUnggahan] = useState<string | null>(null);
  const [bagianTersalin, setBagianTersalin] = useState<"va" | "nominal" | null>(
    null
  );

  const {
    handleSubmit,
    setValue,
    watch,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<InputKirimDonasi>({
    resolver: zodResolver(skemaKirimDonasi),
    defaultValues: {
      idKampanye,
      nominal,
      anonim,
      pesanDukungan,
      metodeTransfer: "BCA Virtual Account",
      buktiTransfer: "",
    },
  });

  const metodeSaatIni = watch("metodeTransfer");
  const buktiTransferSaatIni = watch("buktiTransfer");
  const detailVaAktif = PETA_REKENING_VA[metodeSaatIni];

  async function salinTeks(nilai: string, bagian: "va" | "nominal") {
    try {
      await navigator.clipboard.writeText(nilai);
      setBagianTersalin(bagian);
      toast.success(
        bagian === "va"
          ? "Nomor Virtual Account berhasil disalin."
          : "Nominal donasi berhasil disalin."
      );
      setTimeout(() => {
        setBagianTersalin((saatIni) => (saatIni === bagian ? null : saatIni));
      }, 1800);
    } catch {
      toast.error("Gagal menyalin ke papan klip.");
    }
  }

  async function unggahBuktiTransfer(berkas: File) {
    setGalatUnggahan(null);

    const tipeDiizinkan = ["image/jpeg", "image/png", "image/webp"];
    if (!tipeDiizinkan.includes(berkas.type)) {
      const pesan = "Format gambar tidak didukung. Gunakan JPG, PNG, atau WebP.";
      setGalatUnggahan(pesan);
      toast.error(pesan);
      return;
    }

    if (berkas.size > 2 * 1024 * 1024) {
      const pesan = "Ukuran file bukti transfer maksimal 2 MB.";
      setGalatUnggahan(pesan);
      toast.error(pesan);
      return;
    }

    setSedangUnggah(true);
    try {
      const formData = new FormData();
      formData.append("file", berkas);

      const respons = await fetch("/api/unggahan/bukti-transfer", {
        method: "POST",
        body: formData,
      });
      const hasil = await respons.json();

      if (!respons.ok || !hasil.sukses || !hasil.data?.url) {
        const pesan = hasil.pesan || "Gagal mengunggah bukti transfer.";
        setGalatUnggahan(pesan);
        toast.error(pesan);
        return;
      }

      setValue("buktiTransfer", hasil.data.url, { shouldValidate: true });
      toast.success("Bukti transfer berhasil diunggah.");
    } catch {
      const pesan = "Terjadi kesalahan jaringan saat mengunggah bukti transfer.";
      setGalatUnggahan(pesan);
      toast.error(pesan);
    } finally {
      setSedangUnggah(false);
    }
  }

  async function kirimPembayaran(data: InputKirimDonasi) {
    setPesanErrorUmum(null);

    try {
      const respons = await fetch("/api/donasi", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      const hasil = await respons.json();
      if (!respons.ok || !hasil.sukses) {
        if (hasil.galat) {
          for (const [kolom, pesanList] of Object.entries(hasil.galat)) {
            const pesan = Array.isArray(pesanList) ? pesanList[0] : null;
            if (
              pesan &&
              (kolom === "metodeTransfer" ||
                kolom === "buktiTransfer" ||
                kolom === "nominal")
            ) {
              setError(kolom, { message: pesan });
            }
          }
        }
        const pesanGagal = hasil.pesan || "Gagal mengirimkan donasi.";
        setPesanErrorUmum(pesanGagal);
        toast.error(pesanGagal);
        return;
      }

      toast.success(
        hasil.pesan ||
          "Donasi dan bukti transfer berhasil dikirim untuk verifikasi pengelola."
      );
      router.push("/donasi-saya");
      router.refresh();
    } catch {
      const pesan = "Terjadi kesalahan jaringan saat mengirimkan donasi.";
      setPesanErrorUmum(pesan);
      toast.error(pesan);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <Link
          href={`/kampanye/${idKampanye}/donasi`}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 transition-colors hover:text-slate-900"
        >
          <ArrowLeft className="size-3.5" />
          Ubah Nominal & Data Donasi
        </Link>
      </div>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        {/* Kolom Kiri: Metode Pembayaran VA & Unggah Bukti Transfer Wajib */}
        <form
          onSubmit={handleSubmit(kirimPembayaran)}
          noValidate
          className="overflow-hidden rounded-lg border border-slate-200/80 bg-white lg:col-span-7"
        >
          <div className="space-y-6 p-6">
            <h1 className="text-xl font-semibold tracking-tight text-slate-900">
              Pembayaran Donasi
            </h1>

            {pesanErrorUmum && (
              <Alert variant="destructive" className="rounded-lg">
                <AlertDescription>{pesanErrorUmum}</AlertDescription>
              </Alert>
            )}

            {/* Pilihan Bank Virtual Account (Dummy) */}
            <div className="space-y-2.5">
              <Label className="text-xs font-medium text-slate-700">
                Metode Pembayaran (Virtual Account)
              </Label>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {DAFTAR_METODE_TRANSFER.map((metode) => {
                  const detail = PETA_REKENING_VA[metode];
                  const dipilih = metodeSaatIni === metode;
                  return (
                    <button
                      key={metode}
                      type="button"
                      onClick={() =>
                        setValue("metodeTransfer", metode, {
                          shouldValidate: true,
                        })
                      }
                      className={cn(
                        "flex cursor-pointer items-center justify-between gap-3 rounded-lg border p-3.5 text-left transition-colors",
                        dipilih
                          ? "border-[#0284c7] bg-sky-50/70"
                          : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50"
                      )}
                    >
                      <div className="min-w-0">
                        <p
                          className={cn(
                            "text-sm font-semibold",
                            dipilih ? "text-[#0284c7]" : "text-slate-900"
                          )}
                        >
                          {detail.nama}
                        </p>
                        <p className="mt-0.5 text-[11px] tabular-nums text-slate-500">
                          {detail.nomorVa}
                        </p>
                      </div>
                      <div className="flex h-7 w-14 shrink-0 items-center justify-end">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={detail.logo}
                          alt={`Logo ${detail.kode}`}
                          className="max-h-5 w-auto max-w-full object-contain"
                        />
                      </div>
                    </button>
                  );
                })}
              </div>
              {errors.metodeTransfer && (
                <p className="text-xs font-medium text-rose-600">
                  {errors.metodeTransfer.message}
                </p>
              )}
            </div>

            {/* Rincian Virtual Account Aktif */}
            <div className="space-y-3 rounded-lg border border-sky-200/80 bg-sky-50/60 p-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={detailVaAktif.logo}
                    alt={`Logo ${detailVaAktif.kode}`}
                    className="h-4 w-auto object-contain"
                  />
                  <span className="text-xs font-semibold text-sky-900">
                    {detailVaAktif.nama}
                  </span>
                </div>
                <span className="text-[11px] text-sky-700">
                  a.n. {detailVaAktif.atasNama}
                </span>
              </div>

              <div className="flex flex-col gap-3 border-t border-sky-200/70 pt-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-[11px] text-slate-500">
                    Nomor Virtual Account
                  </p>
                  <p className="mt-0.5 text-base font-semibold tracking-wide tabular-nums text-slate-900">
                    {detailVaAktif.nomorVa}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    salinTeks(detailVaAktif.nomorVa.replace(/\s+/g, ""), "va")
                  }
                  className="inline-flex h-8 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-sky-200 bg-white px-3 text-xs font-medium text-sky-700 transition-colors hover:bg-sky-50"
                >
                  {bagianTersalin === "va" ? (
                    <>
                      <Check className="size-3.5" />
                      Tersalin
                    </>
                  ) : (
                    <>
                      <Copy className="size-3.5" />
                      Salin Nomor VA
                    </>
                  )}
                </button>
              </div>

              <div className="flex flex-col gap-3 border-t border-sky-200/70 pt-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-[11px] text-slate-500">Total Transfer</p>
                  <p className="mt-0.5 text-base font-semibold tabular-nums text-[#0284c7]">
                    {formatRupiah(nominal)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => salinTeks(String(nominal), "nominal")}
                  className="inline-flex h-8 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-sky-200 bg-white px-3 text-xs font-medium text-sky-700 transition-colors hover:bg-sky-50"
                >
                  {bagianTersalin === "nominal" ? (
                    <>
                      <Check className="size-3.5" />
                      Tersalin
                    </>
                  ) : (
                    <>
                      <Copy className="size-3.5" />
                      Salin Nominal
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Unggah Bukti Transfer (Wajib) */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label
                  htmlFor="inputBuktiTransfer"
                  className="text-xs font-medium text-slate-700"
                >
                  Bukti Transfer <span className="text-rose-600">*</span>
                </Label>
                <span className="text-[11px] text-slate-400">
                  Wajib · JPG, PNG, WebP · Maks 2 MB
                </span>
              </div>

              <input
                ref={inputFileRef}
                id="inputBuktiTransfer"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={(e) => {
                  const berkas = e.target.files?.[0];
                  if (berkas) {
                    void unggahBuktiTransfer(berkas);
                  }
                  e.target.value = "";
                }}
              />

              {buktiTransferSaatIni ? (
                <div className="flex items-center gap-3 rounded-lg border border-slate-200/80 bg-slate-50/70 p-3">
                  <div className="h-16 w-20 shrink-0 overflow-hidden rounded-md border border-slate-200 bg-white">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={buktiTransferSaatIni}
                      alt="Pratinjau bukti transfer"
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1 space-y-1">
                    <p className="text-xs font-medium text-slate-800">
                      Bukti transfer siap dikirim
                    </p>
                    <p className="text-[11px] text-slate-500">
                      Pastikan nominal dan tujuan transfer terlihat jelas.
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <button
                      type="button"
                      disabled={sedangUnggah}
                      onClick={() => inputFileRef.current?.click()}
                      className="inline-flex h-8 cursor-pointer items-center rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50"
                    >
                      Ganti
                    </button>
                    <button
                      type="button"
                      disabled={sedangUnggah}
                      onClick={() => {
                        setValue("buktiTransfer", "", { shouldValidate: true });
                        setGalatUnggahan(null);
                      }}
                      title="Hapus bukti transfer"
                      className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-rose-200 bg-white text-rose-600 transition-colors hover:bg-rose-50"
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  disabled={sedangUnggah}
                  onClick={() => inputFileRef.current?.click()}
                  className={cn(
                    "flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed bg-slate-50/50 px-4 py-5 text-xs font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-60",
                    errors.buktiTransfer || galatUnggahan
                      ? "border-rose-300 text-rose-600 hover:bg-rose-50/40"
                      : "border-slate-300 text-slate-600 hover:border-sky-300 hover:bg-sky-50/50 hover:text-[#0284c7]"
                  )}
                >
                  {sedangUnggah ? (
                    <>
                      <Loader2 className="size-4 animate-spin text-[#0284c7]" />
                      Mengunggah bukti transfer...
                    </>
                  ) : (
                    <>
                      <ImagePlus className="size-4 text-slate-400" />
                      Unggah foto atau tangkapan layar bukti transfer
                    </>
                  )}
                </button>
              )}

              {(galatUnggahan || errors.buktiTransfer) && (
                <p className="text-xs font-medium text-rose-600">
                  {galatUnggahan || errors.buktiTransfer?.message}
                </p>
              )}
            </div>
          </div>

          {/* Footer aksi */}
          <div className="border-t border-slate-100 bg-slate-50/70 px-6 py-4">
            <Button
              type="submit"
              className="h-10 w-full rounded-lg text-sm font-medium"
              disabled={isSubmitting || sedangUnggah}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  Mengirimkan Donasi...
                </>
              ) : (
                `Kirim Bukti & Selesaikan Donasi (${formatRupiah(nominal)})`
              )}
            </Button>
          </div>
        </form>

        {/* Kolom Kanan: Ringkasan donasi */}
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
                    {anonim ? "Anonim (di publik)" : namaDonatur}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-slate-500">Metode transfer</span>
                  <span className="font-medium text-slate-900">
                    {detailVaAktif.nama}
                  </span>
                </div>
                {pesanDukungan && (
                  <div className="space-y-1 pt-1">
                    <span className="block text-slate-500">Pesan dukungan</span>
                    <p className="rounded-md bg-slate-50 p-2.5 text-slate-700">
                      {pesanDukungan}
                    </p>
                  </div>
                )}
                <div className="flex items-baseline justify-between gap-3 border-t border-slate-100 pt-2.5">
                  <span className="text-slate-500">Total transfer</span>
                  <span className="text-base font-semibold tabular-nums text-[#0284c7]">
                    {formatRupiah(nominal)}
                  </span>
                </div>
              </div>

              <div className="flex items-start gap-2.5 border-t border-slate-100 pt-4 text-xs leading-relaxed text-slate-500">
                <ShieldCheck className="mt-0.5 size-4 shrink-0 text-[#0284c7]" />
                <span>
                  Setelah dikirim, pengelola akan memeriksa bukti transfer Anda
                  sebelum donasi disetujui dan menambah progres kampanye.
                </span>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
