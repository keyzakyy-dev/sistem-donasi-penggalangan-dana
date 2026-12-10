"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, X } from "lucide-react";
import { cn } from "@/lib/utilitas";
import { DAFTAR_KATEGORI_KAMPANYE } from "@/tipe/indeks";

interface PropertiFilterBeranda {
  pencarianAwal: string;
  kategoriAwal: string;
}

/**
 * Header, pencarian ringkas, dan filter kategori pada bagian Daftar Kampanye.
 */
export function FilterBerandaKampanye({
  pencarianAwal,
  kategoriAwal,
}: PropertiFilterBeranda) {
  const router = useRouter();
  const [pencarian, setPencarian] = useState(pencarianAwal);

  function terapkanFilter(kataBaru: string, kategoriBaru: string) {
    const params = new URLSearchParams();
    if (kataBaru.trim()) {
      params.set("pencarian", kataBaru.trim());
    }
    if (kategoriBaru && kategoriBaru !== "SEMUA") {
      params.set("kategori", kategoriBaru);
    }
    const query = params.toString();
    router.push(query ? `/?${query}` : "/", { scroll: false });
  }

  function tanganiCari(e: FormEvent) {
    e.preventDefault();
    terapkanFilter(pencarian, kategoriAwal);
  }

  function resetPencarian() {
    setPencarian("");
    terapkanFilter("", kategoriAwal);
  }

  const daftarKategori = [
    { nilai: "SEMUA", label: "Semua" },
    ...DAFTAR_KATEGORI_KAMPANYE.map((kategori) => ({
      nilai: kategori,
      label: kategori,
    })),
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-2xl font-semibold tracking-tight text-slate-900">
          Kampanye Penggalangan Dana
        </h2>

        <form onSubmit={tanganiCari} className="relative w-full sm:w-80">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={pencarian}
            onChange={(e) => setPencarian(e.target.value)}
            placeholder="Cari kampanye..."
            className="h-10 w-full rounded-lg border border-slate-200 bg-white pr-9 pl-9 text-sm text-slate-900 outline-none transition-colors placeholder:text-slate-400 focus:border-[#0284c7]"
          />
          {pencarian && (
            <button
              type="button"
              onClick={resetPencarian}
              className="absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer rounded-md p-1 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
              aria-label="Hapus kata pencarian"
            >
              <X className="size-3.5" />
            </button>
          )}
        </form>
      </div>

      <div className="sembunyikan-scrollbar flex w-full items-center gap-1 overflow-x-auto rounded-lg border border-slate-200/80 bg-white p-1 sm:inline-flex sm:w-auto sm:flex-wrap">
        {daftarKategori.map((item) => {
          const aktif = kategoriAwal === item.nilai;
          return (
            <button
              key={item.nilai}
              type="button"
              onClick={() => terapkanFilter(pencarian, item.nilai)}
              className={cn(
                "shrink-0 cursor-pointer rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors sm:text-[13px]",
                aktif
                  ? "bg-sky-50 text-[#0284c7]"
                  : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
              )}
            >
              {item.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
