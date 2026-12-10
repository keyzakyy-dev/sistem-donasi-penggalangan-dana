"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { KartuKampanye } from "@/components/kampanye/KartuKampanye";
import { AnimasiMuncul } from "@/components/tata-letak/AnimasiMuncul";
import type { RingkasanKampanye } from "@/tipe/indeks";

interface PropertiDaftarKampanyeBeranda {
  daftarKampanye: RingkasanKampanye[];
}

const JUMLAH_PER_MUAT = 6;

/**
 * Grid daftar kampanye di halaman Beranda dengan pembatasan 6 kampanye per muat,
 * animasi kemunculan berurutan per kartu, dan tombol Muat Lebih Banyak.
 */
export function DaftarKampanyeBeranda({
  daftarKampanye,
}: PropertiDaftarKampanyeBeranda) {
  const [jumlahTampil, setJumlahTampil] = useState(JUMLAH_PER_MUAT);

  const daftarTerpotong = daftarKampanye.slice(0, jumlahTampil);
  const masihAdaLagi = jumlahTampil < daftarKampanye.length;

  function muatLebihBanyak() {
    setJumlahTampil((sebelum) => sebelum + JUMLAH_PER_MUAT);
  }

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3">
        {daftarTerpotong.map((kampanye, indeks) => (
          <AnimasiMuncul
            key={kampanye.id}
            arah="atas"
            jedaMs={(indeks % 3) * 80}
            className="h-full"
          >
            <KartuKampanye kampanye={kampanye} />
          </AnimasiMuncul>
        ))}
      </div>

      {masihAdaLagi && (
        <AnimasiMuncul arah="pudar" jedaMs={100}>
          <div className="flex justify-center">
            <button
              type="button"
              onClick={muatLebihBanyak}
              className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-white px-5 text-sm font-medium text-slate-700 transition-colors hover:border-sky-300 hover:bg-sky-50 hover:text-[#0284c7]"
            >
              Muat Lebih Banyak
              <ChevronDown className="size-4" />
            </button>
          </div>
        </AnimasiMuncul>
      )}
    </div>
  );
}
