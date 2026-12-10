"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { type InputDaftar, skemaDaftar } from "@/validasi/autentikasi";

export function FormDaftar() {
  const router = useRouter();
  const [tampilkanSandi, setTampilkanSandi] = useState(false);
  const [tampilkanKonfirmasi, setTampilkanKonfirmasi] = useState(false);
  const [pesanErrorUmum, setPesanErrorUmum] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<InputDaftar>({
    resolver: zodResolver(skemaDaftar),
    defaultValues: {
      nama: "",
      email: "",
      kataSandi: "",
      konfirmasiKataSandi: "",
    },
  });

  async function kirimDaftar(data: InputDaftar) {
    setPesanErrorUmum(null);

    try {
      const respons = await fetch("/api/autentikasi/daftar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      const hasil = await respons.json();

      if (!respons.ok || !hasil.sukses) {
        if (hasil.galat) {
          const daftarKolomValid: Array<keyof InputDaftar> = [
            "nama",
            "email",
            "kataSandi",
            "konfirmasiKataSandi",
          ];
          for (const [kolom, daftarPesan] of Object.entries(hasil.galat)) {
            const pesan = Array.isArray(daftarPesan) ? daftarPesan[0] : null;
            if (
              pesan &&
              daftarKolomValid.includes(kolom as keyof InputDaftar)
            ) {
              setError(kolom as keyof InputDaftar, { message: pesan });
            }
          }
        }
        const pesanGagal =
          hasil.pesan || "Pendaftaran gagal. Periksa kembali data Anda.";
        setPesanErrorUmum(pesanGagal);
        toast.error(pesanGagal);
        return;
      }

      toast.success(hasil.pesan || "Pendaftaran berhasil!");
      router.push("/");
      router.refresh();
    } catch {
      const pesanJaringan =
        "Tidak dapat terhubung ke server. Periksa koneksi Anda lalu coba lagi.";
      setPesanErrorUmum(pesanJaringan);
      toast.error(pesanJaringan);
    }
  }

  return (
    <div className="w-full max-w-[420px] overflow-hidden rounded-lg border border-slate-200/80 bg-white">
      <div className="space-y-6 p-6 sm:p-8">
        <h1 className="text-xl font-semibold tracking-tight text-slate-900">
          Buat akun donatur
        </h1>

        {pesanErrorUmum && (
          <Alert variant="destructive" className="rounded-lg">
            <AlertDescription>{pesanErrorUmum}</AlertDescription>
          </Alert>
        )}

        <form
          onSubmit={handleSubmit(kirimDaftar)}
          className="space-y-4"
          noValidate
        >
          <div className="space-y-1.5">
            <Label
              htmlFor="nama"
              className="text-xs font-medium text-slate-700"
            >
              Nama Lengkap
            </Label>
            <Input
              id="nama"
              type="text"
              placeholder="Contoh: Ahmad Pratama"
              autoComplete="name"
              aria-invalid={Boolean(errors.nama)}
              {...register("nama")}
            />
            {errors.nama && (
              <p className="text-xs font-medium text-rose-600">
                {errors.nama.message}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label
              htmlFor="email"
              className="text-xs font-medium text-slate-700"
            >
              Alamat Email
            </Label>
            <Input
              id="email"
              type="email"
              placeholder="nama@contoh.com"
              autoComplete="email"
              aria-invalid={Boolean(errors.email)}
              {...register("email")}
            />
            {errors.email && (
              <p className="text-xs font-medium text-rose-600">
                {errors.email.message}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label
              htmlFor="kataSandi"
              className="text-xs font-medium text-slate-700"
            >
              Kata Sandi
            </Label>
            <div className="relative">
              <Input
                id="kataSandi"
                type={tampilkanSandi ? "text" : "password"}
                placeholder="Minimal 8 karakter"
                autoComplete="new-password"
                className="pr-10"
                aria-invalid={Boolean(errors.kataSandi)}
                {...register("kataSandi")}
              />
              <button
                type="button"
                onClick={() => setTampilkanSandi((sebelum) => !sebelum)}
                className="absolute inset-y-0 right-0 flex cursor-pointer items-center px-3 text-slate-400 transition-colors hover:text-slate-700"
                aria-label={
                  tampilkanSandi
                    ? "Sembunyikan kata sandi"
                    : "Tampilkan kata sandi"
                }
              >
                {tampilkanSandi ? (
                  <EyeOff className="size-4" />
                ) : (
                  <Eye className="size-4" />
                )}
              </button>
            </div>
            {errors.kataSandi && (
              <p className="text-xs font-medium text-rose-600">
                {errors.kataSandi.message}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label
              htmlFor="konfirmasiKataSandi"
              className="text-xs font-medium text-slate-700"
            >
              Konfirmasi Kata Sandi
            </Label>
            <div className="relative">
              <Input
                id="konfirmasiKataSandi"
                type={tampilkanKonfirmasi ? "text" : "password"}
                placeholder="Ulangi kata sandi"
                autoComplete="new-password"
                className="pr-10"
                aria-invalid={Boolean(errors.konfirmasiKataSandi)}
                {...register("konfirmasiKataSandi")}
              />
              <button
                type="button"
                onClick={() => setTampilkanKonfirmasi((sebelum) => !sebelum)}
                className="absolute inset-y-0 right-0 flex cursor-pointer items-center px-3 text-slate-400 transition-colors hover:text-slate-700"
                aria-label={
                  tampilkanKonfirmasi
                    ? "Sembunyikan konfirmasi kata sandi"
                    : "Tampilkan konfirmasi kata sandi"
                }
              >
                {tampilkanKonfirmasi ? (
                  <EyeOff className="size-4" />
                ) : (
                  <Eye className="size-4" />
                )}
              </button>
            </div>
            {errors.konfirmasiKataSandi && (
              <p className="text-xs font-medium text-rose-600">
                {errors.konfirmasiKataSandi.message}
              </p>
            )}
          </div>

          <Button
            type="submit"
            className="mt-1 h-10 w-full rounded-lg text-sm font-medium"
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                Mendaftarkan akun...
              </>
            ) : (
              "Daftar Sekarang"
            )}
          </Button>
        </form>
      </div>

      <div className="border-t border-slate-100 bg-slate-50/70 px-6 py-4 text-center text-xs text-slate-500">
        <span>Sudah memiliki akun?</span>
        <Link
          href="/masuk"
          className="ml-1.5 font-medium text-[#0284c7] hover:underline"
        >
          Masuk di sini
        </Link>
      </div>
    </div>
  );
}
