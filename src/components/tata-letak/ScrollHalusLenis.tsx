"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";

/**
 * Mengaktifkan guliran halus (smooth scroll) berbasis Lenis secara global
 * dengan dukungan anchor link dan perlindungan scroll untuk modal dialog.
 */
export function ScrollHalusLenis() {
  const jalur = usePathname();
  const referensiLenis = useRef<Lenis | null>(null);

  useEffect(() => {
    const kurangiGerak = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (kurangiGerak) {
      return;
    }

    const lenis = new Lenis({
      autoRaf: true,
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      anchors: true,
      prevent: (elemen) =>
        Boolean(elemen.closest("[data-lenis-prevent], [role='dialog']")),
    });

    referensiLenis.current = lenis;

    return () => {
      lenis.destroy();
      referensiLenis.current = null;
    };
  }, []);

  useEffect(() => {
    if (!referensiLenis.current || window.location.hash) {
      return;
    }
    referensiLenis.current.scrollTo(0, { immediate: true });
  }, [jalur]);

  return null;
}
