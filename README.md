# PeduliBersama: Sistem Donasi & Penggalangan Dana Sosial (Crowdfunding)

Proyek Tugas Besar Praktikum Pemrograman Web **Kelompok 5** (Kategori 14: Sistem Donasi & Penggalangan Dana Sosial / Crowdfunding).

Platform ini memungkinkan pengelola (Admin) membuat dan mengelola kampanye galang dana sosial, memverifikasi donasi masuk, serta melaporkan penyaluran dana melalui fitur Kabar Terbaru. Donatur dapat menelusuri kampanye, mengirimkan donasi (termasuk opsi Anonim dan pesan dukungan), serta memantau perkembangan dana terkumpul dan riwayat donasinya secara transparan.

---

## Fitur Utama (Fase 1 - Fitur Wajib Minimum)

- **Autentikasi & Otorisasi Berbasis Peran:** Pendaftaran akun Donatur (`/daftar`), masuk akun Admin/Donatur (`/masuk`), keluar akun, sesi HTTP-only JWT (`jose`) + hashing `bcryptjs`, serta proteksi rute melalui `src/middleware.ts` dan verifikasi sisi server pada setiap API Route.
- **CRUD Kampanye Donasi (Admin):** Tambah, lihat, ubah, dan hapus kampanye (judul, deskripsi cerita, kategori, target dana, batas waktu penggalangan, dan unggah gambar sampul JPG/PNG/WebP maksimal 2 MB).
- **Beranda & Detail Kampanye Publik:** Daftar kampanye dengan pencarian judul dan filter kategori, detail cerita kampanye, tab Kabar Terbaru, dan tab Pesan Dukungan (menjaga privasi donatur anonim).
- **Form Pengiriman Donasi (Donatur):** Pilihan nominal cepat atau manual (minimal Rp 10.000), opsi tampilkan sebagai Anonim, dan pesan dukungan. Validasi batas waktu kampanye di sisi server.
- **Verifikasi Status Donasi (Admin):** Panel verifikasi untuk mengubah status donasi dari `MENUNGGU_VERIFIKASI` menjadi `TERVERIFIKASI` atau `DITOLAK`.
- **Perhitungan Otomatis Total Dana & Progress Bar:** Akumulasi dana terkumpul dan persentase target pada setiap kampanye dihitung otomatis dari donasi berstatus `TERVERIFIKASI`.
- **Fitur Kabar Terbaru (Update Penyaluran Dana):** CRUD laporan penggunaan dana oleh Admin per kampanye yang langsung tampil kronologis di halaman detail kampanye.
- **Riwayat Donasi Saya & Dashboard Ringkasan Admin:** Ringkasan transaksi pribadi di `/donasi-saya` serta statistik dan antrean verifikasi di `/admin`.

---

## Tech Stack

- **Framework:** Next.js 15 (App Router) + TypeScript (`strict: true`)
- **Basis Data & ORM:** MySQL + Prisma ORM 6
- **Autentikasi:** `jose` (JWT HS256) + HTTP-only Cookie + `bcryptjs`
- **Validasi:** Zod + React Hook Form (`@hookform/resolvers`) di sisi client & server
- **UI & Styling:** Tailwind CSS v4 + `shadcn/ui` + `lucide-react` + `sonner` + `lenis` (smooth scroll)
- **Unggahan Gambar:** Penyimpanan lokal `uploads/` disajikan aman melalui `/api/unggahan/[namaFile]`

---

## Skema Basis Data MySQL

Struktur database terdiri dari 4 tabel relasional dengan `PRIMARY KEY` dan `FOREIGN KEY`:

1. `pengguna` (Admin & Donatur)
2. `kampanye` (`id_admin` -> `pengguna.id`)
3. `donasi` (`id_kampanye` -> `kampanye.id`, `id_pengguna` -> `pengguna.id`)
4. `kabar_kampanye` (`id_kampanye` -> `kampanye.id`, `id_admin` -> `pengguna.id`)

File SQL dan migrasi untuk pengumpulan tersedia di:
- `database/skema_donasi.sql` (skema SQL mandiri siap import phpMyAdmin / MySQL CLI)
- `prisma/schema.prisma` dan `prisma/migrations/`

---

## Panduan Instalasi Lokal (XAMPP / Laragon / MySQL)

### 1. Prasyarat
- Node.js v20+ (disarankan LTS / v24)
- MySQL Server aktif (XAMPP, Laragon, atau MariaDB/MySQL service)

### 2. Clone & Pasang Dependensi
```bash
git clone <url-repositori-github>
cd <nama-folder-proyek>
npm install
```

### 3. Konfigurasi Variabel Lingkungan
Salin `.env.example` menjadi `.env`:
```bash
cp .env.example .env
```
Sesuaikan nilai pada `.env`:
```env
DATABASE_URL="mysql://root:@localhost:3306/db_donasi_kelompok5"
RAHASIA_JWT="ganti-dengan-string-acak-minimal-32-karakter"
URL_APLIKASI="http://localhost:3000"
```

### 4. Buat Database, Jalankan Migrasi, & Isi Data Awal (Seed)
Buat database `db_donasi_kelompok5` di MySQL (atau import `database/skema_donasi.sql`), lalu jalankan:
```bash
npx prisma generate
npm run db:deploy
npm run db:seed
```
*(Perintah `npm run db:seed` juga otomatis menyalin 4 gambar sampul awal dari `prisma/aset-awal/` ke folder `uploads/`.)*

### 5. Jalankan Server Pengembangan
```bash
npm run dev
```
Buka `http://localhost:3000` di browser.

### Akun Demo Bawaan (Hasil Seeding)
| Peran | Email | Kata Sandi |
| :--- | :--- | :--- |
| **Admin Pengelola** | `admin@donasi.local` | `Admin123!` |
| **Donatur 1** | `budi@donasi.local` | `Donatur123!` |
| **Donatur 2** | `siti@donasi.local` | `Donatur123!` |

---

## Panduan Deployment: VPS Manual (PM2 + MySQL) + Cloudflare Tunnel

### 1. Persiapan Server VPS (Ubuntu)
- Pasang Node.js LTS, MySQL Server, PM2 (`npm i -g pm2`), dan `cloudflared`.
- Jika RAM VPS <= 2 GB, tambahkan swap file 2 GB agar proses `npm run build` berjalan stabil.
- Pastikan port `3306` hanya mendengarkan `127.0.0.1` dan tidak dibuka ke publik.

### 2. Siapkan Database MySQL di VPS
```sql
CREATE DATABASE db_donasi_kelompok5 CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'pengguna_donasi'@'localhost' IDENTIFIED BY 'kata_sandi_kuat';
GRANT ALL PRIVILEGES ON db_donasi_kelompok5.* TO 'pengguna_donasi'@'localhost';
FLUSH PRIVILEGES;
```

### 3. Build & Jalankan Aplikasi dengan PM2
```bash
git clone <url-repositori-github> /var/www/pedulibersama
cd /var/www/pedulibersama
cp .env.example .env
# Edit .env: arahkan DATABASE_URL ke user MySQL VPS, isi RAHASIA_JWT acak >= 32 karakter,
# dan set URL_APLIKASI="https://domain-anda.com"

npm install
npx prisma generate
npm run db:deploy
npm run db:seed
npm run build

pm2 start npm --name "pedulibersama" -- start
pm2 save
pm2 startup
```

### 4. Hubungkan dengan Cloudflare Tunnel (`cloudflared`)
- Buat tunnel melalui dashboard Cloudflare Zero Trust (`Networks -> Tunnels`).
- Pasang layanan `cloudflared` di VPS sesuai token tunnel dari Cloudflare.
- Tambahkan **Public Hostname** (misal `donasi.domainanda.com`) mengarah ke Service `HTTP` -> `localhost:3000`.
- HTTPS otomatis aktif dan seluruh gambar unggahan di folder `uploads/` langsung disajikan lewat `/api/unggahan/[namaFile]` tanpa perlu konfigurasi Nginx tambahan.

---

## Perintah Penting

| Perintah | Keterangan |
| :--- | :--- |
| `npm run dev` | Menjalankan server pengembangan lokal |
| `npm run cek-tipe` | Memeriksa tipe TypeScript (`tsc --noEmit`) |
| `npm run build` | Membangun bundle produksi Next.js |
| `npm run start` | Menjalankan server produksi di port 3000 |
| `npm run db:deploy` | Menerapkan migrasi SQL Prisma ke MySQL |
| `npm run db:seed` | Mengisi data akun, kampanye, donasi, dan kabar contoh |
| `npm run db:studio` | Membuka antarmuka Prisma Studio |
