import { Progress } from "@/components/ui/progress";
import {
  apakahKampanyeBerakhir,
  formatRupiah,
  hitungPersentaseDana,
  hitungSisaHari,
} from "@/lib/format";

interface PropertiProgressDana {
  danaTerkumpul: number;
  targetDana: number;
  jumlahDonatur: number;
  batasWaktu: string;
  ringkas?: boolean;
}

/**
 * Menampilkan ringkasan dana terkumpul, target dana, progress bar otomatis,
 * jumlah donatur terverifikasi, serta sisa hari penggalangan.
 */
export function ProgressDana({
  danaTerkumpul,
  targetDana,
  jumlahDonatur,
  batasWaktu,
  ringkas = false,
}: PropertiProgressDana) {
  const { persentaseAsli, lebarProgress } = hitungPersentaseDana(
    danaTerkumpul,
    targetDana
  );
  const sisaHari = hitungSisaHari(batasWaktu);
  const berakhir = apakahKampanyeBerakhir(batasWaktu);

  return (
    <div className="space-y-4">
      <div className="space-y-1">
        <p className="text-xs font-medium text-slate-500">Dana terkumpul</p>
        <div className="flex items-baseline justify-between gap-2">
          <p
            className={
              ringkas
                ? "truncate text-lg font-semibold tracking-tight tabular-nums text-slate-900"
                : "text-2xl font-semibold tracking-tight tabular-nums text-[#0284c7] sm:text-[28px]"
            }
          >
            {formatRupiah(danaTerkumpul)}
          </p>
          <span className="shrink-0 text-sm font-semibold tabular-nums text-slate-900">
            {persentaseAsli}%
          </span>
        </div>
        <p className="text-xs text-slate-500">
          dari target{" "}
          <span className="font-medium tabular-nums text-slate-700">
            {formatRupiah(targetDana)}
          </span>
        </p>
      </div>

      <Progress value={lebarProgress} className="h-2" />

      <div className="grid grid-cols-2 divide-x divide-slate-100 pt-1">
        <div className="pr-4">
          <p className="text-base font-semibold tabular-nums text-slate-900">
            {jumlahDonatur}
          </p>
          <p className="mt-0.5 text-xs text-slate-500">Donasi terverifikasi</p>
        </div>
        <div className="pl-4">
          <p
            className={
              berakhir
                ? "text-base font-semibold text-rose-600"
                : "text-base font-semibold tabular-nums text-slate-900"
            }
          >
            {berakhir ? "Berakhir" : `${sisaHari} hari`}
          </p>
          <p className="mt-0.5 text-xs text-slate-500">
            {berakhir ? "Status kampanye" : "Waktu tersisa"}
          </p>
        </div>
      </div>
    </div>
  );
}
