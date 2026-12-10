import { CalendarDays, Megaphone, UserCheck } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { formatTanggalWaktu } from "@/lib/format";
import type { KabarKampanyeItem } from "@/tipe/indeks";

interface PropertiDaftarKabar {
  daftarKabar: KabarKampanyeItem[];
}

/**
 * Menampilkan kronologi Kabar Terbaru penyaluran dana dari pengelola kampanye.
 */
export function DaftarKabar({ daftarKabar }: PropertiDaftarKabar) {
  if (daftarKabar.length === 0) {
    return (
      <Card className="border-dashed bg-muted/20">
        <CardContent className="flex flex-col items-center justify-center py-10 text-center">
          <Megaphone className="h-8 w-8 text-muted-foreground/70" />
          <p className="mt-3 text-sm font-semibold text-foreground">
            Belum ada kabar terbaru
          </p>
          <p className="mt-1 max-w-sm text-xs text-muted-foreground">
            Pengelola kampanye akan mempublikasikan laporan perkembangan dan
            penyaluran dana di bagian ini.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {daftarKabar.map((kabar) => (
        <Card key={kabar.id} className="border-border">
          <CardContent className="space-y-3 pt-5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1.5 font-medium text-[#0284c7]">
                <UserCheck className="h-3.5 w-3.5" />
                {kabar.namaAdmin}
              </span>
              <span className="inline-flex items-center gap-1">
                <CalendarDays className="h-3.5 w-3.5" />
                {formatTanggalWaktu(kabar.dibuatPada)}
              </span>
            </div>
            <h3 className="text-base font-bold text-foreground">
              {kabar.judul}
            </h3>
            <p className="whitespace-pre-line text-sm leading-relaxed text-muted-foreground">
              {kabar.isi}
            </p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
