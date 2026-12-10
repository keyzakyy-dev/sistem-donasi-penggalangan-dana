import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { TabelKampanyeAdmin } from "@/components/kampanye/TabelKampanyeAdmin";
import { Button } from "@/components/ui/button";
import { ambilDaftarKampanye } from "@/lib/kampanye";

export const metadata: Metadata = {
  title: "Kampanye | Ruang Pengelola",
};

export default async function HalamanAdminKampanye() {
  const daftarKampanye = await ambilDaftarKampanye();

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
          Kampanye Donasi
        </h1>

        <Button asChild className="h-10 rounded-lg px-4">
          <Link href="/admin/kampanye/tambah">
            <Plus className="size-4" />
            Tambah Kampanye
          </Link>
        </Button>
      </div>

      <TabelKampanyeAdmin daftarKampanye={daftarKampanye} />
    </div>
  );
}
