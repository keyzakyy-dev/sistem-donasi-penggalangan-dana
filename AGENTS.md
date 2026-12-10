# AGENTS.md
# Panduan Inisialisasi & Aturan Kerja Agent AI

Dokumen ini adalah panduan wajib bagi setiap Agent AI (atau kontributor) yang bekerja pada repositori proyek **Kelompok 5: Sistem Donasi & Penggalangan Dana Sosial (Crowdfunding)**. Bacalah dokumen ini secara menyeluruh sebelum menulis, mengubah, atau menghapus kode apa pun.

---

## 1. Konteks Proyek & Dokumen Referensi

- **Nama Proyek:** Sistem Donasi & Penggalangan Dana Sosial (Crowdfunding) - Kelompok 5 (Kategori 14).
- **Dokumen Sumber Kebenaran:**
  1. `PRD.md` (spesifikasi produk, skema database, rute, kontrak API, dan kriteria penerimaan).
  2. `Tema_Tugas_Besar_Praktikum_Pemrograman_Web_NextJS_MySQL.pdf` (pedoman resmi Tugas Besar Praktikum Pemrograman Web, khususnya Halaman 7 dan Halaman 11).
- **Ruang Lingkup Saat Ini (PENTING):**
  - Fokus **100% pada Fase 1 (Fitur Wajib Minimum + Komponen Teknis Wajib)**.
  - **JANGAN** mengimplementasikan fitur opsional Fase 2 (unggah bukti transfer donasi, filter kampanye mendesak, atau fitur tambahan di luar PRD) kecuali diminta secara eksplisit oleh pengguna.

---

## 2. Aturan Wajib & Larangan Keras (Guardrails)

1. **Konvensi Bahasa Indonesia Penuh:**
   - Seluruh teks UI, label, pesan notifikasi, dan pesan kesalahan validasi **wajib Bahasa Indonesia**.
   - Seluruh nama file komponen/utilitas, nama variabel, nama fungsi, nama tipe/interface, komentar kode, rute halaman, rute API, serta **nama tabel, kolom, dan enum di database MySQL** wajib menggunakan **Bahasa Indonesia** yang konsisten.
   - Pengecualian hanya untuk kata kunci/konvensi wajib dari framework atau library (misal `page.tsx`, `layout.tsx`, `route.ts`, `middleware.ts`, `schema.prisma`, `package.json`, `next.config.ts`).
2. **Larangan Karakter Em Dash & En Dash:**
   - **JANGAN** pernah menggunakan tanda em dash atau en dash di dokumentasi, komentar kode, pesan UI, maupun teks respons.
   - Gunakan tanda hubung biasa (`-`), titik dua (`:`), koma (`,`), atau tanda kurung `()` sebagai pengganti.
3. **Otorisasi Berlapis (Defense in Depth):**
   - Jangan hanya mengandalkan `src/middleware.ts`.
   - Setiap API Route / Server Action yang bersifat privat atau memodifikasi data wajib memverifikasi sesi dan peran (`ADMIN` atau `DONATUR`) di sisi server sebelum menyentuh database.
   - Endpoint registrasi publik (`/api/autentikasi/daftar`) **dilarang** menerima atau mempercayai input `peran` dari client; peran harus di-hardcode menjadi `DONATUR`.
4. **Validasi Ganda (Client & Server):**
   - Setiap form wajib menggunakan skema **Zod** dari `src/validasi/` yang dipakai bersama di sisi client (React Hook Form) dan di sisi server (API Route / Server Action).
5. **Keamanan Data & File:**
   - Jangan pernah menyimpan password plaintext; selalu hash dengan `bcryptjs`.
   - Jangan pernah meng-commit `.env`, file rahasia, atau file gambar hasil unggahan runtime ke Git. Selalu perbarui `.env.example` jika menambah variabel lingkungan.
   - Semua file unggahan gambar sampul wajib divalidasi tipe MIME (`image/jpeg`, `image/png`, `image/webp`), ukuran maksimal 2 MB, diberi nama file acak unik, disimpan di folder `uploads/`, dan dilindungi dari *path traversal* pada endpoint `/api/unggahan/[namaFile]`.

---

## 3. Tech Stack & Standar Teknis

| Lapisan | Teknologi | Catatan Implementasi |
| :--- | :--- | :--- |
| **Framework** | Next.js (App Router) | Gunakan Server Components secara default; tambahkan `"use client"` hanya pada komponen interaktif |
| **Bahasa** | TypeScript (`strict: true`) | Hindari penggunaan `any`; definisikan tipe yang jelas di `src/tipe/` |
| **Database** | MySQL | Lokal via XAMPP/Laragon/MySQL service; produksi via MySQL lokal di VPS |
| **ORM** | Prisma ORM | Gunakan Prisma Client singleton di `src/lib/prisma.ts` untuk mencegah kebocoran koneksi |
| **Autentikasi** | `jose` (JWT) + `bcryptjs` | Simpan JWT pada HTTP-only cookie (`SameSite=Lax`, `Secure` saat produksi) |
| **Validasi** | `zod` + `react-hook-form` + `@hookform/resolvers` | Satu sumber skema validasi di `src/validasi/` |
| **UI / Styling** | Tailwind CSS + `shadcn/ui` + `lucide-react` + `lenis` | Responsif penuh (mobile dan desktop), konsisten, bersih, dengan *smooth scrolling* via Lenis |
| **Deployment** | VPS Manual (PM2 + MySQL) + Cloudflare Tunnel | Layani file unggahan via `/api/unggahan/[namaFile]` agar aman di mode produksi |

---

## 4. Struktur Folder & Konvensi Penamaan

```text
.
├── PRD.md
├── AGENTS.md
├── .env.example
├── database/
│   └── skema_donasi.sql            # Dump / ekspor SQL struktur database untuk pengumpulan GitHub
├── prisma/
│   ├── schema.prisma               # Definisi 4 tabel (pengguna, kampanye, donasi, kabar_kampanye)
│   ├── migrations/                 # Riwayat migrasi SQL dari Prisma
│   └── seed.ts                     # Data awal akun Admin, Donatur, kampanye, donasi, kabar
├── uploads/                        # Penyimpanan gambar sampul (isi di-ignore Git kecuali .gitkeep)
│   └── .gitkeep
└── src/
    ├── middleware.ts               # Proteksi rute berbasis token JWT dan peran
    ├── app/
    │   ├── layout.tsx
    │   ├── page.tsx                # Beranda kampanye
    │   ├── masuk/page.tsx
    │   ├── daftar/page.tsx
    │   ├── kampanye/
    │   │   └── [id]/
    │   │       ├── page.tsx        # Detail kampanye, progress bar, kabar, pesan dukungan
    │   │       └── donasi/page.tsx # Form pengiriman donasi
    │   ├── donasi-saya/page.tsx    # Riwayat donasi pribadi donatur
    │   ├── admin/
    │   │   ├── layout.tsx          # Layout sidebar/navbar khusus Admin
    │   │   ├── page.tsx            # Dashboard ringkasan Admin
    │   │   ├── kampanye/
    │   │   │   ├── page.tsx        # Daftar & hapus kampanye
    │   │   │   ├── tambah/page.tsx # Tambah kampanye baru
    │   │   │   └── [id]/
    │   │   │       ├── ubah/page.tsx  # Edit kampanye
    │   │   │       └── kabar/page.tsx # CRUD kabar terbaru kampanye
    │   │   └── donasi/page.tsx     # Panel verifikasi donasi masuk
    │   └── api/
    │       ├── autentikasi/
    │       │   ├── daftar/route.ts
    │       │   ├── masuk/route.ts
    │       │   ├── keluar/route.ts
    │       │   └── saya/route.ts
    │       ├── kampanye/
    │       │   ├── route.ts
    │       │   └── [id]/
    │       │       ├── route.ts
    │       │       └── kabar/
    │       │           ├── route.ts
    │       │           └── [idKabar]/route.ts
    │       ├── donasi/
    │       │   ├── route.ts
    │       │   ├── saya/route.ts
    │       │   └── [id]/verifikasi/route.ts
    │       ├── admin/
    │       │   └── ringkasan/route.ts
    │       └── unggahan/
    │           ├── route.ts
    │           └── [namaFile]/route.ts
    ├── components/
    │   ├── ui/                     # Komponen dasar shadcn/ui
    │   ├── tata-letak/             # Navbar, Footer, SidebarAdmin
    │   ├── kampanye/               # KartuKampanye, ProgressDana, FormKampanye, DaftarKabar
    │   └── donasi/                 # FormDonasi, TabelVerifikasiDonasi, DaftarRiwayatDonasi
    ├── lib/
    │   ├── prisma.ts               # Singleton Prisma Client
    │   ├── autentikasi.ts          # Helper hash password, buat/verifikasi JWT, baca sesi cookie
    │   ├── format.ts               # formatRupiah, formatTanggal, hitungSisaHari, hitungPersentase
    │   ├── unggahan.ts             # Validasi & simpan file gambar sampul
    │   └── respons.ts              # Helper respons JSON standar (sukses/gagal)
    ├── validasi/
    │   ├── autentikasi.ts          # Skema Zod daftar & masuk
    │   ├── kampanye.ts             # Skema Zod kampanye & kabar terbaru
    │   └── donasi.ts               # Skema Zod kirim donasi & verifikasi donasi
    └── tipe/
        └── indeks.ts               # Definisi tipe TypeScript bersama
```

### Tabel Konvensi Penamaan
| Elemen | Gaya Penulisan | Contoh |
| :--- | :--- | :--- |
| Tabel & Kolom MySQL | `snake_case` (Bahasa Indonesia) | `kabar_kampanye`, `target_dana`, `batas_waktu` |
| Enum Database | `UPPER_SNAKE_CASE` (Bahasa Indonesia) | `MENUNGGU_VERIFIKASI`, `TERVERIFIKASI`, `DITOLAK` |
| Model Prisma | `PascalCase` dengan `@@map("...")` | `model KabarKampanye { ... @@map("kabar_kampanye") }` |
| Komponen React | `PascalCase` (Bahasa Indonesia) | `KartuKampanye.tsx`, `FormDonasi.tsx` |
| Fungsi, Variabel, Hook | `camelCase` (Bahasa Indonesia) | `hitungPersentaseDana`, `ambilSesiPengguna` |
| Rute URL & API | `kebab-case` (Bahasa Indonesia) | `/donasi-saya`, `/api/autentikasi/masuk` |

---

## 5. Aturan Logika Bisnis Kritis (Jangan Dilanggar)

1. **Tipe Nominal Uang:**
   - Di `schema.prisma`, `target_dana` dan `nominal` menggunakan `Decimal @db.Decimal(15, 0)`.
   - Konversikan nilai Prisma `Decimal` menggunakan `Number(nilai)` sebelum mengirimnya melalui JSON agar tidak memicu masalah serialisasi di Next.js Client Components.
2. **Perhitungan Dana Terkumpul & Progress Bar:**
   - Total dana terkumpul **hanya** menjumlahkan `donasi.nominal` dengan `status === "TERVERIFIKASI"`.
   - Donasi berstatus `MENUNGGU_VERIFIKASI` dan `DITOLAK` tidak boleh masuk dalam total dana terkumpul maupun jumlah donatur terverifikasi.
   - Hindari pembagian dengan nol saat menghitung persentase. Untuk lebar visual progress bar gunakan batas maksimal `100%`, sementara label angka persentase tetap dapat menampilkan persentase aktual.
3. **Privasi Donatur Anonim:**
   - Pada tampilan publik (`/kampanye/[id]`), jika `donasi.anonim === true`, tampilkan nama `"Anonim"` (atau `"Hamba Allah"`), dan **jangan** kirim email atau nama asli donatur tersebut dalam respons publik.
   - Pada halaman `/admin/donasi`, Admin tetap melihat nama asli donatur disertai badge penanda `"Anonim"` untuk keperluan verifikasi.
4. **Status Verifikasi Donasi:**
   - Donasi baru selalu dibuat dengan `status = "MENUNGGU_VERIFIKASI"` dan `diverifikasi_pada = null`.
   - Saat Admin mengubah status menjadi `TERVERIFIKASI`, isi `diverifikasi_pada = new Date()`.
   - Jika status berubah menjadi `DITOLAK`, set `diverifikasi_pada = null`.
5. **Batas Waktu Kampanye:**
   - Validasi di sisi server agar donasi baru ditolak jika `new Date() > kampanye.batas_waktu`.

---

## 6. Standar Respons API & Kode HTTP

Gunakan helper terpusat di `src/lib/respons.ts`:
- `200 OK`: Ambil data, ubah data, verifikasi, logout.
- `201 Created`: Registrasi berhasil, buat kampanye/donasi/kabar baru.
- `400 Bad Request`: Gagal validasi Zod, file unggahan tidak sesuai, kampanye sudah berakhir.
- `401 Unauthorized`: Belum login atau token sesi tidak valid/kedaluwarsa.
- `403 Forbidden`: Sudah login tetapi peran tidak memiliki izin (misal `DONATUR` mengakses endpoint `ADMIN`).
- `404 Not Found`: ID kampanye, donasi, kabar, atau file unggahan tidak ditemukan.
- `409 Conflict`: Email sudah terdaftar saat registrasi.
- `500 Internal Server Error`: Galat tak terduga (log detail di server, kirim pesan Bahasa Indonesia yang aman ke client).

---

## 7. Variabel Lingkungan (`.env.example`)

Pastikan proyek selalu menyertakan `.env.example` minimal dengan variabel berikut:

```env
DATABASE_URL="mysql://root:@localhost:3306/db_donasi_kelompok5"
RAHASIA_JWT="ganti-dengan-string-acak-minimal-32-karakter"
URL_APLIKASI="http://localhost:3000"
```

Saat deployment di VPS + Cloudflare Tunnel:
- `DATABASE_URL` diarahkan ke MySQL lokal di VPS (`127.0.0.1:3306`).
- `URL_APLIKASI` diarahkan ke domain HTTPS Cloudflare Tunnel (misal `https://donasi.domainanda.com`).
- `RAHASIA_JWT` wajib diisi nilai acak kuat minimal 32 karakter.

---

## 8. Urutan Kerja Bertahap untuk Agent AI

Saat membangun proyek dari awal, ikuti urutan tahap berikut secara berurutan dan verifikasi setiap tahap sebelum lanjut:

1. **Tahap 1 (Inisialisasi):** Setup Next.js App Router (TypeScript), Tailwind CSS, `shadcn/ui`, `lucide-react`, Prisma, Zod, React Hook Form, `jose`, `bcryptjs`, dan `.env.example`.
2. **Tahap 2 (Database):** Buat `prisma/schema.prisma`, jalankan migrasi MySQL, buat `prisma/seed.ts`, dan ekspor struktur ke `database/skema_donasi.sql`.
3. **Tahap 3 (Autentikasi):** Implementasikan `src/lib/autentikasi.ts`, endpoint `/api/autentikasi/*`, halaman `/masuk` dan `/daftar`, serta `src/middleware.ts`.
4. **Tahap 4 (Kampanye & Upload):** Implementasikan `/api/unggahan/*`, CRUD `/api/kampanye/*`, halaman Admin kampanye, serta halaman publik `/` dan `/kampanye/[id]`.
5. **Tahap 5 (Donasi & Verifikasi):** Implementasikan `/api/donasi/*`, form `/kampanye/[id]/donasi`, panel `/admin/donasi`, dan kalkulasi otomatis total dana + progress bar.
6. **Tahap 6 (Kabar & Ringkasan):** Implementasikan CRUD `/api/kampanye/[id]/kabar/*`, halaman `/admin/kampanye/[id]/kabar`, halaman `/donasi-saya`, dan Dashboard `/admin`.
7. **Tahap 7 (Verifikasi Akhir & Dokumentasi):** Periksa validasi client/server, responsivitas mobile & desktop, jalankan `npx tsc --noEmit` dan `npm run build`, serta lengkapi `README.md` (termasuk panduan instalasi lokal dan deploy VPS + Cloudflare Tunnel).

---

## 9. Definition of Done (Checklist Sebelum Menyelesaikan Tugas)

Sebelum menyatakan sebuah fitur atau tahap selesai, Agent AI wajib memverifikasi seluruh poin berikut:
- [ ] Seluruh kode baru (variabel, fungsi, file, rute, pesan error, komentar) menggunakan Bahasa Indonesia.
- [ ] Tidak ada satu pun karakter em dash maupun en dash pada kode, teks UI, maupun dokumentasi.
- [ ] Tidak ada error TypeScript (`npx tsc --noEmit`) dan proses build (`npm run build`) berhasil.
- [ ] Validasi input berjalan di client (React Hook Form + Zod) dan di server (Zod).
- [ ] Pengecekan autentikasi dan peran (`ADMIN` / `DONATUR`) diterapkan di middleware dan di sisi server API.
- [ ] Jika `prisma/schema.prisma` berubah, migrasi dan file `database/skema_donasi.sql` ikut diperbarui.
- [ ] Tidak ada fitur Fase 2 yang ditambahkan secara sepihak di luar instruksi pengguna.
