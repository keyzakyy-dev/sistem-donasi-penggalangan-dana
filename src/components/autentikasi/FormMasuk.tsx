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
import { type InputMasuk, skemaMasuk } from "@/validasi/autentikasi";

interface PropertiFormMasuk {
  tujuanRedirect: string | null;
}

export function FormMasuk({ tujuanRedirect }: PropertiFormMasuk) {
  const router = useRouter();
  const [tampilkanSandi, setTampilkanSandi] = useState(false);
  const [pesanErrorUmum, setPesanErrorUmum] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<InputMasuk>({
    resolver: zodResolver(skemaMasuk),
    defaultValues: {
      email: "",
      kataSandi: "",
    },
  });

  function isiAkunDemo(email: string, kataSandi: string) {
    setValue("email", email, { shouldValidate: true });
    setValue("kataSandi", kataSandi, { shouldValidate: true });
    setPesanErrorUmum(null);
  }

  async function kirimMasuk(data: InputMasuk) {
    setPesanErrorUmum(null);

    try {
      const respons = await fetch("/api/autentikasi/masuk", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      const hasil = await respons.json();

      if (!respons.ok || !hasil.sukses) {
        if (hasil.galat) {
          for (const [kolom, daftarPesan] of Object.entries(hasil.galat)) {
            const pesan = Array.isArray(daftarPesan) ? daftarPesan[0] : null;
            if (pesan && (kolom === "email" || kolom === "kataSandi")) {
              setError(kolom, { message: pesan });
            }
          }
        }
        const pesanGagal =
          hasil.pesan || "Gagal masuk. Periksa kembali email dan kata sandi.";
        setPesanErrorUmum(pesanGagal);
        toast.error(pesanGagal);
        return;
      }

      const peran = hasil.data?.pengguna?.peran as "ADMIN" | "DONATUR";
      toast.success(hasil.pesan || "Berhasil masuk ke akun.");

      let jalurTujuan = peran === "ADMIN" ? "/admin" : "/";
      if (tujuanRedirect) {
        const tujuanKhususAdmin =
          tujuanRedirect === "/admin" || tujuanRedirect.startsWith("/admin/");
        if (!tujuanKhususAdmin || peran === "ADMIN") {
          jalurTujuan = tujuanRedirect;
        }
      }

      router.push(jalurTujuan);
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
          Masuk ke akun
        </h1>

        {pesanErrorUmum && (
          <Alert variant="destructive" className="rounded-lg">
            <AlertDescription>{pesanErrorUmum}</AlertDescription>
          </Alert>
        )}

        <form
          onSubmit={handleSubmit(kirimMasuk)}
          className="space-y-4"
          noValidate
        >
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
                placeholder="Masukkan kata sandi"
                autoComplete="current-password"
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

          <Button
            type="submit"
            className="mt-1 h-10 w-full rounded-lg text-sm font-medium"
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                Memproses...
              </>
            ) : (
              "Masuk"
            )}
          </Button>
        </form>

        {/* Bantuan cepat akun demo untuk keperluan pengujian */}
        <div className="space-y-2.5 border-t border-slate-100 pt-5">
          <p className="text-[11px] font-medium text-slate-400">
            Isi cepat akun pengujian
          </p>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => isiAkunDemo("admin@donasi.local", "Admin123!")}
              className="inline-flex h-9 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900"
            >
              Pengelola (Admin)
            </button>
            <button
              type="button"
              onClick={() => isiAkunDemo("budi@donasi.local", "Donatur123!")}
              className="inline-flex h-9 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900"
            >
              Donatur
            </button>
          </div>
        </div>
      </div>

      <div className="border-t border-slate-100 bg-slate-50/70 px-6 py-4 text-center text-xs text-slate-500">
        <span>Belum punya akun donatur?</span>
        <Link
          href="/daftar"
          className="ml-1.5 font-medium text-[#0284c7] hover:underline"
        >
          Daftar sekarang
        </Link>
      </div>
    </div>
  );
}
