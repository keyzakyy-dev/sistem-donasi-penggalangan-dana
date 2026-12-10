"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, LogOut } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utilitas";

interface PropertiTombolKeluar {
  className?: string;
  variant?: "outline" | "destructive" | "ghost" | "secondary" | "default";
  size?: "default" | "sm" | "lg" | "icon";
  label?: string;
}

/**
 * Tombol keluar akun bersama untuk halaman Dashboard Admin dan Riwayat Donasi Saya.
 */
export function TombolKeluar({
  className,
  variant = "outline",
  size = "default",
  label = "Keluar dari Akun",
}: PropertiTombolKeluar) {
  const router = useRouter();
  const [sedangKeluar, setSedangKeluar] = useState(false);

  async function tanganiKeluar() {
    setSedangKeluar(true);
    try {
      const respons = await fetch("/api/autentikasi/keluar", {
        method: "POST",
      });
      const hasil = await respons.json();

      if (!respons.ok || !hasil.sukses) {
        toast.error(hasil.pesan || "Gagal keluar dari akun.");
        return;
      }

      toast.success(hasil.pesan || "Anda telah berhasil keluar dari akun.");
      router.push("/");
      router.refresh();
    } catch {
      toast.error("Terjadi kesalahan jaringan saat mencoba keluar.");
    } finally {
      setSedangKeluar(false);
    }
  }

  return (
    <Button
      type="button"
      variant={variant}
      size={size}
      onClick={tanganiKeluar}
      disabled={sedangKeluar}
      className={cn(className)}
    >
      {sedangKeluar ? (
        <>
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          Keluar...
        </>
      ) : (
        <>
          <LogOut className="mr-2 h-4 w-4" />
          {label}
        </>
      )}
    </Button>
  );
}
