/**
 * Definisi tipe TypeScript bersama untuk seluruh aplikasi Sistem Donasi Sosial.
 */

export type PeranPengguna = "ADMIN" | "DONATUR";

export type StatusDonasi =
  | "MENUNGGU_VERIFIKASI"
  | "TERVERIFIKASI"
  | "DITOLAK";

export interface SesiPengguna {
  id: number;
  nama: string;
  email: string;
  peran: PeranPengguna;
}

export interface RingkasanKampanye {
  id: number;
  judul: string;
  deskripsi: string;
  kategori: string;
  targetDana: number;
  danaTerkumpul: number;
  persentaseDana: number;
  jumlahDonatur: number;
  batasWaktu: string;
  gambarSampul: string;
  namaAdmin: string;
  dibuatPada: string;
}

export interface KabarKampanyeItem {
  id: number;
  idKampanye: number;
  judul: string;
  isi: string;
  namaAdmin: string;
  dibuatPada: string;
  diperbaruiPada: string;
}

export interface DukunganPublikItem {
  id: number;
  namaDonatur: string;
  nominal: number;
  pesanDukungan: string | null;
  dibuatPada: string;
}

export interface DetailKampanye extends RingkasanKampanye {
  daftarKabar: KabarKampanyeItem[];
  daftarDukungan: DukunganPublikItem[];
}

export interface RiwayatDonasiItem {
  id: number;
  idKampanye: number;
  judulKampanye: string;
  gambarSampulKampanye: string;
  nominal: number;
  anonim: boolean;
  pesanDukungan: string | null;
  status: StatusDonasi;
  diverifikasiPada: string | null;
  metodeTransfer: string | null;
  buktiTransfer: string | null;
  dibuatPada: string;
}

export interface DonasiAdminItem extends RiwayatDonasiItem {
  idPengguna: number;
  namaDonatur: string;
  emailDonatur: string;
}

export const DAFTAR_KATEGORI_KAMPANYE = [
  "Bencana Alam",
  "Kesehatan",
  "Pendidikan",
  "Kemanusiaan",
  "Infrastruktur Sosial",
] as const;

export type KategoriKampanye = (typeof DAFTAR_KATEGORI_KAMPANYE)[number];
