"use client";

import { useEffect, useRef, useState } from "react";
import { formatRupiah } from "@/lib/format";

interface PropertiAngkaBerjalan {
  nilai: number;
  format?: "angka" | "rupiah";
  durasiMs?: number;
}

/**
 * Menganimasikan angka statistik dari 0 menuju nilai akhir secara halus
 * saat elemen terlihat pada layar.
 */
export function AngkaBerjalan({
  nilai,
  format = "angka",
  durasiMs = 2000,
}: PropertiAngkaBerjalan) {
  const referensi = useRef<HTMLSpanElement | null>(null);
  const [nilaiTampil, setNilaiTampil] = useState(0);
  const sudahMulai = useRef(false);

  useEffect(() => {
    const kurangiGerak = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (kurangiGerak || nilai <= 0) {
      setNilaiTampil(nilai);
      return;
    }

    const elemen = referensi.current;
    if (!elemen) return;

    const pengamat = new IntersectionObserver(
      (entri) => {
        for (const item of entri) {
          if (item.isIntersecting && !sudahMulai.current) {
            sudahMulai.current = true;
            const waktuMulai = performance.now();

            const langkah = (waktuSekarang: number) => {
              const kemajuan = Math.min(
                (waktuSekarang - waktuMulai) / durasiMs,
                1
              );
              const kurva = 1 - Math.pow(1 - kemajuan, 4);
              setNilaiTampil(Math.round(nilai * kurva));

              if (kemajuan < 1) {
                requestAnimationFrame(langkah);
              }
            };

            requestAnimationFrame(langkah);
            pengamat.unobserve(item.target);
          }
        }
      },
      { threshold: 0.2 }
    );

    pengamat.observe(elemen);
    return () => pengamat.disconnect();
  }, [nilai, durasiMs]);

  return (
    <span ref={referensi}>
      {format === "rupiah"
        ? formatRupiah(nilaiTampil)
        : nilaiTampil.toLocaleString("id-ID")}
    </span>
  );
}
