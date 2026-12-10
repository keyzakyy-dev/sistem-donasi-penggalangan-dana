/**
 * Utilitas pemformatan mata uang, tanggal, sisa hari, dan persentase dana.
 */

const pemformatRupiah = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});

const pemformatTanggal = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "long",
  year: "numeric",
});

const pemformatTanggalWaktu = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

/**
 * Memformat angka nominal menjadi teks mata uang Rupiah (contoh: Rp 150.000).
 */
export function formatRupiah(nominal: number | string): string {
  const nilai = typeof nominal === "string" ? Number(nominal) : nominal;
  if (!Number.isFinite(nilai)) {
    return pemformatRupiah.format(0);
  }
  return pemformatRupiah.format(nilai);
}

/**
 * Memformat tanggal ke format lokal Indonesia (contoh: 12 Desember 2026).
 */
export function formatTanggal(tanggal: Date | string): string {
  const objekTanggal = typeof tanggal === "string" ? new Date(tanggal) : tanggal;
  return pemformatTanggal.format(objekTanggal);
}

/**
 * Memformat tanggal beserta jam ke format lokal Indonesia.
 */
export function formatTanggalWaktu(tanggal: Date | string): string {
  const objekTanggal = typeof tanggal === "string" ? new Date(tanggal) : tanggal;
  return pemformatTanggalWaktu.format(objekTanggal);
}

/**
 * Menghitung sisa hari menuju batas waktu kampanye.
 * Mengembalikan 0 jika batas waktu sudah lewat.
 */
export function hitungSisaHari(batasWaktu: Date | string): number {
  const target = typeof batasWaktu === "string" ? new Date(batasWaktu) : batasWaktu;
  const selisihMilidetik = target.getTime() - Date.now();
  if (selisihMilidetik <= 0) {
    return 0;
  }
  return Math.ceil(selisihMilidetik / (1000 * 60 * 60 * 24));
}

/**
 * Memeriksa apakah batas waktu kampanye sudah berakhir.
 */
export function apakahKampanyeBerakhir(batasWaktu: Date | string): boolean {
  const target = typeof batasWaktu === "string" ? new Date(batasWaktu) : batasWaktu;
  return Date.now() > target.getTime();
}

/**
 * Menghitung persentase pencapaian dana terhadap target.
 * Menghindari pembagian dengan nol dan menyediakan nilai terbatasi 0-100 untuk progress bar.
 */
export function hitungPersentaseDana(
  danaTerkumpul: number,
  targetDana: number
): { persentaseAsli: number; lebarProgress: number } {
  if (targetDana <= 0 || danaTerkumpul <= 0) {
    return { persentaseAsli: 0, lebarProgress: 0 };
  }
  const persentaseAsli = Math.floor((danaTerkumpul / targetDana) * 100);
  const lebarProgress = Math.min(100, persentaseAsli);
  return { persentaseAsli, lebarProgress };
}
