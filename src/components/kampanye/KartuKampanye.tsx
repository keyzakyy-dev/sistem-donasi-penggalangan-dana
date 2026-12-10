import Link from "next/link";
import { Progress } from "@/components/ui/progress";
import {
  apakahKampanyeBerakhir,
  formatRupiah,
  hitungPersentaseDana,
  hitungSisaHari,
} from "@/lib/format";
import type { RingkasanKampanye } from "@/tipe/indeks";

interface PropertiKartuKampanye {
  kampanye: RingkasanKampanye;
}

/**
 * Kartu kampanye donasi berdesain ringkas dan bersih untuk halaman Beranda.
 */
export function KartuKampanye({ kampanye }: PropertiKartuKampanye) {
  const { persentaseAsli, lebarProgress } = hitungPersentaseDana(
    kampanye.danaTerkumpul,
    kampanye.targetDana
  );
  const sisaHari = hitungSisaHari(kampanye.batasWaktu);
  const berakhir = apakahKampanyeBerakhir(kampanye.batasWaktu);

  return (
    <Link
      href={`/kampanye/${kampanye.id}`}
      className="group flex h-full flex-col overflow-hidden rounded-lg border border-slate-200/80 bg-white transition-colors duration-200 hover:border-slate-300"
    >
      <div className="aspect-video w-full overflow-hidden border-b border-slate-100 bg-slate-100">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={kampanye.gambarSampul}
          alt={kampanye.judul}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
        />
      </div>

      <div className="flex flex-1 flex-col justify-between p-3 sm:p-5">
        <div className="space-y-1.5 sm:space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5 text-[10px] sm:text-xs">
            <span className="truncate font-medium text-[#0284c7]">
              {kampanye.kategori}
            </span>
            <span
              className={
                berakhir
                  ? "shrink-0 font-medium text-rose-600"
                  : "shrink-0 tabular-nums text-slate-400"
              }
            >
              {berakhir ? "Berakhir" : `Sisa ${sisaHari} hari`}
            </span>
          </div>

          <h3 className="line-clamp-2 text-xs font-semibold leading-snug text-slate-900 transition-colors group-hover:text-[#0284c7] sm:text-[15px]">
            {kampanye.judul}
          </h3>

          <p className="truncate text-[11px] text-slate-400 sm:text-xs">
            {kampanye.namaAdmin}
          </p>
        </div>

        <div className="mt-3.5 space-y-2 border-t border-slate-100 pt-3 sm:mt-5 sm:space-y-2.5 sm:pt-4">
          <div className="flex items-baseline justify-between gap-1.5 sm:gap-2">
            <p className="truncate text-xs font-semibold tabular-nums text-slate-900 sm:text-base">
              {formatRupiah(kampanye.danaTerkumpul)}
            </p>
            <span className="shrink-0 text-[10px] font-semibold tabular-nums text-[#0284c7] sm:text-xs">
              {persentaseAsli}%
            </span>
          </div>

          <Progress value={lebarProgress} className="h-1.5" />

          <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5 text-[10px] tabular-nums text-slate-500 sm:text-[11px]">
            <span className="truncate">
              Target {formatRupiah(kampanye.targetDana)}
            </span>
            <span className="shrink-0">{kampanye.jumlahDonatur} donasi</span>
          </div>
        </div>
      </div>
    </Link>
  );
}
