"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utilitas";

type ArahAnimasi = "atas" | "kanan" | "kiri" | "skala" | "pudar";

interface PropertiAnimasiMuncul {
  children: React.ReactNode;
  className?: string;
  arah?: ArahAnimasi;
  jedaMs?: number;
  durasiMs?: number;
  langsung?: boolean;
}

const KELAS_AWAL: Record<ArahAnimasi, string> = {
  atas: "translate-y-5 opacity-0",
  kanan: "-translate-x-5 opacity-0",
  kiri: "translate-x-5 opacity-0",
  skala: "scale-[0.97] translate-y-3 opacity-0",
  pudar: "opacity-0",
};

/**
 * Pembungkus animasi kemunculan per elemen saat masuk area pandang (scroll-reveal)
 * atau langsung saat halaman dimuat (untuk elemen di atas lipatan layar).
 */
export function AnimasiMuncul({
  children,
  className,
  arah = "atas",
  jedaMs = 0,
  durasiMs = 620,
  langsung = false,
}: PropertiAnimasiMuncul) {
  const referensi = useRef<HTMLDivElement | null>(null);
  const [terlihat, setTerlihat] = useState(false);

  useEffect(() => {
    const kurangiGerak = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (kurangiGerak) {
      setTerlihat(true);
      return;
    }

    if (langsung) {
      const bingkai = requestAnimationFrame(() => {
        setTerlihat(true);
      });
      return () => cancelAnimationFrame(bingkai);
    }

    const elemen = referensi.current;
    if (!elemen) return;

    const pengamat = new IntersectionObserver(
      (entri) => {
        for (const item of entri) {
          if (item.isIntersecting) {
            setTerlihat(true);
            pengamat.unobserve(item.target);
          }
        }
      },
      {
        threshold: 0.12,
        rootMargin: "0px 0px -36px 0px",
      }
    );

    pengamat.observe(elemen);
    return () => pengamat.disconnect();
  }, [langsung]);

  return (
    <div
      ref={referensi}
      style={{
        transitionDuration: `${durasiMs}ms`,
        transitionDelay: `${jedaMs}ms`,
        transitionTimingFunction: "cubic-bezier(0.22, 1, 0.36, 1)",
      }}
      className={cn(
        "transition-[opacity,transform] will-change-[opacity,transform]",
        terlihat
          ? "translate-x-0 translate-y-0 scale-100 opacity-100"
          : KELAS_AWAL[arah],
        className
      )}
    >
      {children}
    </div>
  );
}
