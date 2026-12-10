# Product Requirements Document (PRD)
## Sistem Donasi & Penggalangan Dana Sosial (Crowdfunding)

---

## 1. Informasi Proyek

| Atribut | Keterangan |
| :--- | :--- |
| **Kelompok** | Kelompok 5 |
| **Kategori Tugas Besar** | Nomor 14: Sistem Donasi & Penggalangan Dana Sosial (Crowdfunding) |
| **Mata Kuliah** | Praktikum Pemrograman Web |
| **Dokumen Acuan** | `Tema_Tugas_Besar_Praktikum_Pemrograman_Web_NextJS_MySQL.pdf` (Halaman 7 & 11) |
| **Jumlah Anggota** | 3 sampai 4 Mahasiswa |
| **Stack Utama** | Next.js (App Router), TypeScript, MySQL, Prisma ORM, Tailwind CSS, shadcn/ui, Lenis |
| **Target Deployment** | VPS Manual (Node.js + MySQL + PM2) + Cloudflare Tunnel (`cloudflared`) |
| **Ketentuan Pengumpulan** | Repositori GitHub aktif (berisi file `.sql` struktur database atau schema migration), demonstrasi aplikasi, dan deployment (nilai tambah) |
| **Konvensi Bahasa** | Bahasa Indonesia penuh pada antarmuka, kode program, rute URL, struktur folder, pesan validasi, serta nama tabel dan kolom database |

---

## 2. Ringkasan Eksekutif & Tujuan Produk

### 2.1 Gambaran Umum
Aplikasi ini adalah platform web penggalangan dana sosial dan kemanusiaan (crowdfunding) yang memungkinkan pengelola (Admin) membuat serta mengelola kampanye donasi, memverifikasi donasi yang masuk, dan menyampaikan kabar penyaluran dana secara transparan. Di sisi lain, masyarakat (Donatur) dapat melihat daftar kampanye, menyalurkan donasi beserta pesan dukungan (termasuk opsi anonim), serta memantau perkembangan dana terkumpul dan riwayat donasinya secara real-time.

### 2.2 Tujuan Utama
1. Menyediakan proses penggalangan dana sosial yang terstruktur, transparan, dan mudah digunakan baik melalui desktop maupun perangkat mobile.
2. Menjamin pencatatan data relasional yang valid pada MySQL antara pengguna, kampanye, donasi, dan kabar penyaluran dana.
3. Menyediakan mekanisme verifikasi donasi oleh Admin sehingga perhitungan total dana terkumpul dan progress bar persentase selalu akurat berdasarkan dana yang telah terverifikasi.
4. Memenuhi 100% seluruh poin **Fitur Wajib (Minimum)** dan **Komponen Teknis Wajib** dari panduan Tugas Besar.

### 2.3 Pembagian Fase Pengembangan
- **Fase 1 (Ruang Lingkup Saat Ini / MVP):** Implementasi penuh seluruh **Fitur Wajib (Minimum)** dan **Komponen Teknis Wajib**.
- **Fase 2 (Ditunda / Backlog):** Fitur pengembangan opsional (unggah bukti transfer donasi, filter kampanye mendesak, dan komponen khusus daftar donatur terbaru per kampanye). Fitur Fase 2 baru dikerjakan setelah Fase 1 selesai, teruji, dan disetujui.

---

## 3. Peran Pengguna & Matriks Hak Akses (RBAC)

Sistem memiliki tiga tingkat akses berdasarkan status login dan kolom `peran` pada tabel `pengguna`:

1. **Pengunjung (Belum Masuk / Publik):**
   - Dapat mengakses beranda daftar kampanye dan halaman detail kampanye (termasuk progress bar, pesan dukungan publik, dan kabar terbaru).
   - Dapat membuka halaman masuk (`/masuk`) dan mendaftar akun baru sebagai Donatur (`/daftar`).
   - Tidak dapat mengirim donasi, mengakses `/donasi-saya`, atau mengakses `/admin/*`.
2. **Donatur (`peran = DONATUR`):**
   - Memiliki seluruh akses Pengunjung.
   - Dapat mengisi dan mengirim form donasi pada kampanye aktif.
   - Dapat melihat riwayat donasinya sendiri beserta status verifikasi di `/donasi-saya`.
   - Tidak dapat mengakses halaman atau endpoint milik `ADMIN`.
3. **Admin / Pengelola Kampanye (`peran = ADMIN`):**
   - Memiliki akses penuh ke Dashboard Admin (`/admin`).
   - Dapat melakukan CRUD kampanye donasi beserta unggah gambar sampul.
   - Dapat memverifikasi atau menolak donasi masuk (`MENUNGGU_VERIFIKASI` menjadi `TERVERIFIKASI` atau `DITOLAK`).
   - Dapat melakukan CRUD Kabar Terbaru (`kabar_kampanye`) untuk melaporkan penggunaan dan penyaluran dana.

### Matriks Hak Akses

| Fitur / Rute | Pengunjung (Publik) | Donatur (`DONATUR`) | Admin (`ADMIN`) |
| :--- | :---: | :---: | :---: |
| Daftar (`/daftar`) & Masuk (`/masuk`) | Ya | Diarahkan ke beranda | Diarahkan ke `/admin` |
| Keluar (Logout) | Tidak | Ya | Ya |
| Lihat Beranda Kampanye (`/`) | Ya | Ya | Ya |
| Lihat Detail Kampanye & Kabar (`/kampanye/[id]`) | Ya | Ya | Ya |
| Kirim Donasi (`/kampanye/[id]/donasi`) | Tidak (arahkan ke `/masuk`) | Ya | Opsional / Dibatasi ke Donatur |
| Riwayat Donasi Saya (`/donasi-saya`) | Tidak | Ya | Ya (hanya milik sendiri jika ada) |
| Dashboard Admin (`/admin`) | Tidak | Tidak (403 / redirect) | Ya |
| CRUD Kampanye (`/admin/kampanye/*`) | Tidak | Tidak | Ya |
| CRUD Kabar Terbaru (`/admin/kampanye/[id]/kabar`) | Tidak | Tidak | Ya |
| Verifikasi Donasi (`/admin/donasi`) | Tidak | Tidak | Ya |

---

## 4. Spesifikasi Fitur Wajib (Fase 1)

### F1. Autentikasi & Otorisasi Pengguna
- **Deskripsi:** Pendaftaran akun Donatur, login untuk Admin maupun Donatur, logout, dan proteksi rute berbasis peran.
- **Kebutuhan Fungsional:**
  - Form daftar (`/daftar`): nama lengkap, email (unik), kata sandi (minimal 8 karakter), dan konfirmasi kata sandi. Pendaftaran publik selalu menetapkan peran `DONATUR`.
  - Form masuk (`/masuk`): email dan kata sandi. Setelah berhasil masuk, `ADMIN` diarahkan ke `/admin` dan `DONATUR` diarahkan ke `/` (atau halaman sebelumnya).
  - Kata sandi wajib di-hash menggunakan `bcryptjs` sebelum disimpan ke MySQL.
  - Sesi disimpan menggunakan token JWT (`jose`) di dalam HTTP-only cookie.
  - `src/middleware.ts` memproteksi rute `/admin/*` (khusus `ADMIN`) serta `/donasi-saya` dan `/kampanye/[id]/donasi` (wajib login).
  - Selain middleware, setiap API Route / Server Action wajib memverifikasi sesi dan peran di sisi server.
- **Kriteria Penerimaan:**
  - Registrasi dengan email yang sudah terdaftar ditolak dengan pesan kesalahan yang jelas.
  - Login dengan kata sandi salah menampilkan pesan error informatif tanpa membocorkan apakah email ada atau tidak.
  - Pengguna `DONATUR` yang mengakses `/admin` langsung dicegah dan diarahkan keluar.
  - Logout menghapus cookie sesi dan mengakhiri akses ke rute privat.

### F2. CRUD Kampanye Donasi (Admin)
- **Deskripsi:** Admin dapat membuat, melihat, memperbarui, dan menghapus kampanye galang dana.
- **Data Kampanye:**
  - `judul`: Judul kampanye (wajib, 5 sampai 150 karakter).
  - `deskripsi`: Deskripsi cerita penggalangan dana (wajib, minimal 20 karakter).
  - `kategori`: Kategori sosial (misal: `Bencana Alam`, `Kesehatan`, `Pendidikan`, `Kemanusiaan`, `Infrastruktur Sosial`).
  - `target_dana`: Nominal target dana dalam Rupiah (wajib, bilangan bulat positif, minimal Rp100.000).
  - `batas_waktu`: Tanggal berakhirnya penggalangan dana (wajib, format tanggal valid).
  - `gambar_sampul`: Unggah file gambar (JPG, PNG, atau WebP; ukuran maksimal 2 MB).
- **Kebutuhan Fungsional:**
  - Gambar sampul disimpan di folder lokal `uploads/` dengan nama file unik acak dan disajikan melalui endpoint `/api/unggahan/[namaFile]`.
  - Saat mengubah kampanye, Admin dapat mempertahankan gambar sampul lama atau menggantinya dengan gambar baru.
  - Saat menghapus kampanye, sistem menampilkan konfirmasi terlebih dahulu dan menjaga integritas relasi database.
- **Kriteria Penerimaan:**
  - Kampanye baru yang dibuat Admin langsung tampil di halaman `/` dan `/admin/kampanye`.
  - Unggah file bukan gambar atau melebihi 2 MB ditolak baik di client maupun di server.
  - Perubahan data kampanye langsung tercermin di halaman publik.

### F3. Beranda & Detail Kampanye
- **Deskripsi:** Pengunjung dan Donatur dapat menelusuri daftar kampanye dan membuka informasi lengkap tiap kampanye.
- **Kebutuhan Fungsional:**
  - Halaman Beranda (`/`) menampilkan ringkasan hero, daftar kartu kampanye (gambar sampul, kategori, judul, total dana terkumpul, target dana, progress bar persentase, sisa hari penggalangan).
  - Menyediakan pencarian judul sederhana dan filter kategori di beranda agar eksplorasi nyaman.
  - Halaman Detail Kampanye (`/kampanye/[id]`) menampilkan:
    - Gambar sampul, kategori, judul, nama pengelola, dan sisa hari (atau status "Berakhir" jika melewati `batas_waktu`).
    - Total dana terkumpul (hanya dari donasi `TERVERIFIKASI`), target dana, jumlah donatur terverifikasi, dan progress bar persentase otomatis.
    - Tombol CTA "Donasi Sekarang" (nonaktif jika batas waktu telah berakhir).
    - Bagian/Tab **Cerita Kampanye** (`deskripsi`).
    - Bagian/Tab **Kabar Terbaru** (`kabar_kampanye`, urut terbaru ke terlama).
    - Bagian/Tab **Pesan Dukungan** (menampilkan pesan dukungan dari donasi berstatus `TERVERIFIKASI`; jika `anonim = true` tampilkan nama `"Anonim"` atau `"Hamba Allah"`).
- **Kriteria Penerimaan:**
  - Informasi dana terkumpul dan progress bar selalu konsisten antara halaman Beranda dan Detail Kampanye.
  - Kampanye yang tidak ditemukan menampilkan halaman 404 yang rapi.

### F4. Form Pengiriman Donasi (Donatur)
- **Deskripsi:** Donatur yang sudah masuk dapat mengirimkan donasi pada kampanye yang masih aktif.
- **Input Form:**
  - `nominal`: Nominal donasi dalam Rupiah (wajib, bilangan bulat positif, minimal Rp10.000; tersedia pilihan cepat misal Rp25.000, Rp50.000, Rp100.000, Rp250.000 atau input manual).
  - `anonim`: Checkbox "Tampilkan sebagai Anonim" (boolean, default `false`).
  - `pesan_dukungan`: Pesan atau doa dukungan (opsional, maksimal 500 karakter).
- **Aturan Bisnis:**
  - Donasi baru otomatis berstatus `MENUNGGU_VERIFIKASI`.
  - Donasi yang masih berstatus `MENUNGGU_VERIFIKASI` **belum** menambah total dana terkumpul pada kampanye.
  - Tidak dapat berdonasi pada kampanye yang sudah melewati `batas_waktu`.
- **Kriteria Penerimaan:**
  - Setelah berhasil mengirim donasi, pengguna menerima notifikasi sukses dan diarahkan ke `/donasi-saya` dengan status `Menunggu Verifikasi`.
  - Input nominal kurang dari Rp10.000 atau negatif ditolak dengan pesan error informatif di client dan server.

### F5. Verifikasi Status Donasi (Admin)
- **Deskripsi:** Admin meninjau daftar donasi masuk dan memverifikasi atau menolaknya.
- **Kebutuhan Fungsional:**
  - Halaman `/admin/donasi` menampilkan tabel seluruh donasi masuk dengan filter status (`Semua`, `Menunggu Verifikasi`, `Terverifikasi`, `Ditolak`).
  - Setiap baris menampilkan: tanggal donasi, nama asli donatur (beserta tanda jika memilih anonim), judul kampanye, nominal, pesan dukungan, status saat ini, dan tombol aksi.
  - Untuk donasi berstatus `MENUNGGU_VERIFIKASI`, Admin dapat menekan tombol **Verifikasi** (mengubah status menjadi `TERVERIFIKASI` dan mengisi `diverifikasi_pada` dengan waktu saat ini) atau **Tolak** (mengubah status menjadi `DITOLAK`).
- **Kriteria Penerimaan:**
  - Begitu Admin menekan **Verifikasi**, status donasi berubah menjadi `TERVERIFIKASI`, dan total dana terkumpul serta progress bar pada kampanye terkait langsung bertambah secara otomatis.
  - Donasi berstatus `DITOLAK` tidak dihitung ke dalam total dana terkumpul dan tampil sebagai "Ditolak" di halaman `/donasi-saya`.

### F6. Perhitungan Otomatis Dana Terkumpul & Progress Bar
- **Deskripsi:** Sistem menghitung akumulasi dana dan persentase capaian target secara otomatis dari database.
- **Rumus & Aturan:**
  - `danaTerkumpul = SUM(donasi.nominal)` di mana `donasi.id_kampanye = kampanye.id` DAN `donasi.status = 'TERVERIFIKASI'`.
  - `persentaseAsli = target_dana > 0 ? Math.floor((danaTerkumpul / target_dana) * 100) : 0` (atau 1 angka desimal jika diperlukan, konsisten di seluruh UI).
  - Lebar visual progress bar dibatasi `Math.min(100, persentaseAsli)%` agar tidak keluar dari kontainer, sementara label teks tetap boleh menampilkan angka asli (misal `115%`) bila dana melampaui target.
  - Perhitungan dilakukan di sisi server (query agregasi Prisma) agar akurat dan tidak bergantung pada perhitungan client.
- **Kriteria Penerimaan:**
  - Kampanye tanpa donasi terverifikasi menampilkan `Rp 0` dan progress bar `0%`.
  - Penambahan atau verifikasi donasi langsung memperbarui angka terkumpul dan panjang progress bar tanpa input manual oleh Admin.

### F7. Fitur Kabar Terbaru / Update Penyaluran Dana (Admin)
- **Deskripsi:** Admin melaporkan perkembangan penggalangan atau bukti transparansi penggunaan dana pada masing-masing kampanye.
- **Input Form:**
  - `judul`: Judul kabar terbaru (wajib, 5 sampai 150 karakter).
  - `isi`: Isi laporan perkembangan atau rincian penyaluran dana (wajib, minimal 10 karakter).
- **Kebutuhan Fungsional:**
  - Admin dapat menambah, mengubah, dan menghapus kabar terbaru melalui `/admin/kampanye/[id]/kabar`.
  - Kabar terbaru ditampilkan secara kronologis (terbaru di atas) pada halaman `/kampanye/[id]` lengkap dengan tanggal publikasi dan nama pengelola.
- **Kriteria Penerimaan:**
  - Kabar yang ditambahkan Admin langsung terlihat oleh pengunjung dan donatur di halaman detail kampanye.

### F8. Riwayat Donasi Saya (Donatur) & Dashboard Ringkasan (Admin)
- **Riwayat Donasi Saya (`/donasi-saya`):**
  - Menampilkan ringkasan pribadi (total nominal donasi terverifikasi dan jumlah transaksi).
  - Menampilkan daftar riwayat donasi milik pengguna yang sedang login, mencakup judul kampanye (dengan tautan ke detail kampanye), nominal, tanggal, opsi anonim, pesan dukungan, dan badge status (`Menunggu Verifikasi`, `Terverifikasi`, `Ditolak`).
- **Dashboard Admin (`/admin`):**
  - Menampilkan kartu metrik ringkasan: Total Kampanye Aktif, Total Dana Terverifikasi, Jumlah Donasi Menunggu Verifikasi, dan Total Donatur Terdaftar.
  - Menampilkan daftar singkat donasi terbaru yang menunggu verifikasi dengan tombol pintasan menuju halaman `/admin/donasi`.

---

## 5. Fitur Pengembangan / Opsional (Fase 2 - Ditunda)

Sesuai kesepakatan tim, fitur opsional dari PDF berikut **tidak dikerjakan pada Fase 1**, namun struktur arsitektur dan database disiapkan agar mudah ditambahkan pada Fase 2:

1. Unggah bukti transfer donasi (penambahan kolom opsional `bukti_transfer` pada tabel `donasi`).
2. Filter kampanye mendesak (berdasarkan sisa hari terdekat atau tanda mendesak).
3. Komponen/daftar khusus donatur terbaru per kampanye dengan paginasi.

---

## 6. Arsitektur Data & Skema Basis Data (MySQL + Prisma)

Seluruh nama tabel, kolom, dan enum menggunakan **Bahasa Indonesia** dengan relasi `PRIMARY KEY` dan `FOREIGN KEY` yang valid.

### 6.1 Diagram Relasi Tabel

```text
+------------------+           +----------------------+
|     pengguna     | 1       * |       kampanye       |
+------------------+---------->+----------------------+
| PK id            |           | PK id                |
|    nama          |           | FK id_admin          |
| UQ email         |           |    judul             |
|    kata_sandi    |           |    deskripsi         |
|    peran         |           |    kategori          |
|    dibuat_pada   |           |    target_dana       |
|    diperbarui_.. |           |    batas_waktu       |
+------------------+           |    gambar_sampul     |
   | 1        | 1              |    dibuat_pada       |
   |          |                |    diperbarui_pada   |
   |          |                +----------------------+
   |          |                    | 1          | 1
   | *        | *                  | *          | *
   v          |                    v            v
+------------------+           +----------------------+
|      donasi      |<----------+ |   kabar_kampanye   |
+------------------+             +--------------------+
| PK id            |             | PK id              |
| FK id_kampanye   |             | FK id_kampanye     |
| FK id_pengguna   |             | FK id_admin        |
|    nominal       |             |    judul           |
|    anonim        |             |    isi             |
|    pesan_dukungan|             |    dibuat_pada     |
|    status        |             |    diperbarui_pada |
|    diverifikasi..|             +--------------------+
|    dibuat_pada   |
|    diperbarui_.. |
+------------------+
```

### 6.2 Rincian Kolom & Constraint

#### 1. Tabel `pengguna`
| Kolom | Tipe MySQL | Constraint | Keterangan |
| :--- | :--- | :--- | :--- |
| `id` | `INT` | `PK`, `AUTO_INCREMENT` | ID unik pengguna |
| `nama` | `VARCHAR(100)` | `NOT NULL` | Nama lengkap |
| `email` | `VARCHAR(150)` | `NOT NULL`, `UNIQUE` | Email untuk masuk |
| `kata_sandi` | `VARCHAR(255)` | `NOT NULL` | Hash bcrypt kata sandi |
| `peran` | `ENUM('ADMIN', 'DONATUR')` | `NOT NULL`, `DEFAULT 'DONATUR'` | Peran otorisasi |
| `dibuat_pada` | `DATETIME(3)` | `NOT NULL`, `DEFAULT CURRENT_TIMESTAMP` | Waktu pembuatan |
| `diperbarui_pada` | `DATETIME(3)` | `NOT NULL` | Waktu pembaruan terakhir |

#### 2. Tabel `kampanye`
| Kolom | Tipe MySQL | Constraint | Keterangan |
| :--- | :--- | :--- | :--- |
| `id` | `INT` | `PK`, `AUTO_INCREMENT` | ID unik kampanye |
| `id_admin` | `INT` | `NOT NULL`, `FK -> pengguna.id` (`ON DELETE RESTRICT`) | Pembuat/pengelola kampanye |
| `judul` | `VARCHAR(150)` | `NOT NULL` | Judul kampanye |
| `deskripsi` | `TEXT` | `NOT NULL` | Cerita detail kampanye |
| `kategori` | `VARCHAR(50)` | `NOT NULL` | Kategori sosial |
| `target_dana` | `DECIMAL(15, 0)` | `NOT NULL` | Target dana dalam Rupiah |
| `batas_waktu` | `DATETIME(3)` | `NOT NULL` | Tanggal batas penggalangan |
| `gambar_sampul` | `VARCHAR(255)` | `NOT NULL` | Nama/path file gambar sampul |
| `dibuat_pada` | `DATETIME(3)` | `NOT NULL`, `DEFAULT CURRENT_TIMESTAMP` | Waktu pembuatan |
| `diperbarui_pada` | `DATETIME(3)` | `NOT NULL` | Waktu pembaruan terakhir |

#### 3. Tabel `donasi`
| Kolom | Tipe MySQL | Constraint | Keterangan |
| :--- | :--- | :--- | :--- |
| `id` | `INT` | `PK`, `AUTO_INCREMENT` | ID unik donasi |
| `id_kampanye` | `INT` | `NOT NULL`, `FK -> kampanye.id` (`ON DELETE CASCADE`) | Kampanye tujuan |
| `id_pengguna` | `INT` | `NOT NULL`, `FK -> pengguna.id` (`ON DELETE RESTRICT`) | Donatur pengirim |
| `nominal` | `DECIMAL(15, 0)` | `NOT NULL` | Nominal donasi dalam Rupiah |
| `anonim` | `BOOLEAN` | `NOT NULL`, `DEFAULT FALSE` | Opsi sembunyikan nama |
| `pesan_dukungan` | `TEXT` | `NULL` | Pesan atau doa dukungan |
| `status` | `ENUM('MENUNGGU_VERIFIKASI', 'TERVERIFIKASI', 'DITOLAK')` | `NOT NULL`, `DEFAULT 'MENUNGGU_VERIFIKASI'` | Status verifikasi admin |
| `diverifikasi_pada` | `DATETIME(3)` | `NULL` | Waktu verifikasi oleh admin |
| `dibuat_pada` | `DATETIME(3)` | `NOT NULL`, `DEFAULT CURRENT_TIMESTAMP` | Waktu donasi dikirim |
| `diperbarui_pada` | `DATETIME(3)` | `NOT NULL` | Waktu pembaruan terakhir |

#### 4. Tabel `kabar_kampanye`
| Kolom | Tipe MySQL | Constraint | Keterangan |
| :--- | :--- | :--- | :--- |
| `id` | `INT` | `PK`, `AUTO_INCREMENT` | ID unik kabar terbaru |
| `id_kampanye` | `INT` | `NOT NULL`, `FK -> kampanye.id` (`ON DELETE CASCADE`) | Kampanye terkait |
| `id_admin` | `INT` | `NOT NULL`, `FK -> pengguna.id` (`ON DELETE RESTRICT`) | Admin penulis kabar |
| `judul` | `VARCHAR(150)` | `NOT NULL` | Judul laporan kabar |
| `isi` | `TEXT` | `NOT NULL` | Isi rincian penggunaan dana |
| `dibuat_pada` | `DATETIME(3)` | `NOT NULL`, `DEFAULT CURRENT_TIMESTAMP` | Waktu publikasi |
| `diperbarui_pada` | `DATETIME(3)` | `NOT NULL` | Waktu pembaruan terakhir |

### 6.3 Indeks yang Disarankan
- `donasi(id_kampanye, status)` untuk mempercepat agregasi total dana terkumpul per kampanye.
- `donasi(id_pengguna, dibuat_pada)` untuk halaman `/donasi-saya`.
- `kabar_kampanye(id_kampanye, dibuat_pada)` untuk menampilkan daftar kabar terbaru secara cepat.
- `kampanye(kategori, batas_waktu)` untuk filter dan pengurutan di beranda.

### 6.4 Data Awal (Seeding)
File `prisma/seed.ts` menyediakan minimal:
- 1 akun `ADMIN` contoh (misal: `admin@donasi.local`).
- 2 akun `DONATUR` contoh (misal: `budi@donasi.local`, `siti@donasi.local`).
- 3 sampai 4 kampanye donasi contoh lintas kategori beserta gambar sampul bawaan.
- Beberapa transaksi donasi (kombinasi `TERVERIFIKASI` dan `MENUNGGU_VERIFIKASI`) serta contoh `kabar_kampanye` agar aplikasi langsung siap didemonstrasikan.

---

## 7. Rancangan Halaman & Rute (Next.js App Router)

| Rute | Komponen / Halaman | Deskripsi Singkat |
| :--- | :--- | :--- |
| `/` | Beranda Kampanye | Hero ringkas, filter kategori & pencarian, grid kartu kampanye dengan progress bar |
| `/masuk` | Halaman Masuk | Form login email & kata sandi |
| `/daftar` | Halaman Daftar | Form registrasi akun Donatur baru |
| `/kampanye/[id]` | Detail Kampanye | Cerita kampanye, total dana, progress bar, tombol donasi, kabar terbaru, pesan dukungan |
| `/kampanye/[id]/donasi` | Form Donasi | Form input nominal, opsi anonim, dan pesan dukungan |
| `/donasi-saya` | Riwayat Donasi Saya | Daftar donasi milik donatur yang login beserta status verifikasi |
| `/admin` | Dashboard Admin | Ringkasan statistik sistem & pintasan verifikasi donasi tertunda |
| `/admin/kampanye` | Manajemen Kampanye | Tabel kampanye dengan tombol tambah, ubah, kelola kabar, dan hapus |
| `/admin/kampanye/tambah` | Tambah Kampanye | Form buat kampanye baru + unggah gambar sampul |
| `/admin/kampanye/[id]/ubah` | Ubah Kampanye | Form edit data kampanye + opsional ganti gambar sampul |
| `/admin/kampanye/[id]/kabar` | Kelola Kabar Terbaru | Daftar, tambah, ubah, dan hapus kabar penyaluran dana untuk kampanye tertentu |
| `/admin/donasi` | Verifikasi Donasi | Tabel donasi masuk dengan filter status dan aksi Verifikasi / Tolak |

---

## 8. Kontrak API (Next.js Route Handlers)

### 8.1 Format Respons Standar
- **Sukses:**
```json
{
  "sukses": true,
  "pesan": "Data berhasil diambil.",
  "data": {}
}
```
- **Gagal / Validasi Error:**
```json
{
  "sukses": false,
  "pesan": "Data yang dikirim tidak valid.",
  "galat": {
    "nominal": ["Nominal donasi minimal Rp10.000."]
  }
}
```

### 8.2 Daftar Endpoint

| Metode | Endpoint | Akses | Fungsi |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/autentikasi/daftar` | Publik | Registrasi akun Donatur baru |
| `POST` | `/api/autentikasi/masuk` | Publik | Login dan membuat HTTP-only cookie sesi |
| `POST` | `/api/autentikasi/keluar` | Login | Logout dan menghapus cookie sesi |
| `GET` | `/api/autentikasi/saya` | Login | Mengambil profil pengguna yang sedang login |
| `GET` | `/api/kampanye` | Publik | Daftar kampanye + total dana terverifikasi & persentase |
| `POST` | `/api/kampanye` | `ADMIN` | Membuat kampanye baru (termasuk validasi sampul) |
| `GET` | `/api/kampanye/[id]` | Publik | Detail kampanye + agregasi dana + kabar terbaru + pesan dukungan |
| `PUT` | `/api/kampanye/[id]` | `ADMIN` | Memperbarui data kampanye |
| `DELETE` | `/api/kampanye/[id]` | `ADMIN` | Menghapus kampanye |
| `GET` | `/api/kampanye/[id]/kabar` | Publik | Mengambil daftar kabar terbaru suatu kampanye |
| `POST` | `/api/kampanye/[id]/kabar` | `ADMIN` | Menambah kabar terbaru kampanye |
| `PUT` | `/api/kampanye/[id]/kabar/[idKabar]` | `ADMIN` | Mengubah kabar terbaru kampanye |
| `DELETE` | `/api/kampanye/[id]/kabar/[idKabar]` | `ADMIN` | Menghapus kabar terbaru kampanye |
| `GET` | `/api/donasi` | `ADMIN` | Mengambil semua daftar donasi (mendukung filter status) |
| `POST` | `/api/donasi` | Login | Mengirim donasi baru (status otomatis `MENUNGGU_VERIFIKASI`) |
| `GET` | `/api/donasi/saya` | Login | Mengambil riwayat donasi pengguna yang sedang login |
| `PATCH` | `/api/donasi/[id]/verifikasi` | `ADMIN` | Mengubah status donasi menjadi `TERVERIFIKASI` atau `DITOLAK` |
| `GET` | `/api/admin/ringkasan` | `ADMIN` | Mengambil statistik ringkasan untuk Dashboard Admin |
| `POST` | `/api/unggahan` | `ADMIN` | Mengunggah gambar sampul ke folder `uploads/` |
| `GET` | `/api/unggahan/[namaFile]` | Publik | Menyajikan file gambar dari folder `uploads/` secara aman |

---

## 9. Kebutuhan Non-Fungsional & Komponen Teknis Wajib

1. **Validasi Ganda (Client & Server):**
   - Seluruh skema validasi didefinisikan di `src/validasi/` menggunakan Zod dan dipakai ulang di form client (React Hook Form) maupun di API Route server.
   - Pesan error wajib informatif dan menggunakan Bahasa Indonesia.
2. **Keamanan:**
   - Password di-hash dengan `bcryptjs` (salt rounds minimal 10).
   - Cookie sesi menggunakan `httpOnly: true`, `sameSite: "lax"`, dan `secure: process.env.NODE_ENV === "production"`.
   - Endpoint `/api/unggahan/[namaFile]` wajib membersihkan/memvalidasi nama file agar bebas dari serangan *path traversal* (`..`, `/`, `\`).
   - File upload divalidasi tipe MIME (`image/jpeg`, `image/png`, `image/webp`) dan ukuran maksimal 2 MB.
3. **Antarmuka Pengguna (UI/UX):**
   - Menggunakan Tailwind CSS, komponen `shadcn/ui`, ikon `lucide-react`, serta `lenis` untuk pengalaman *smooth scrolling*.
   - Responsif penuh pada layar mobile (360px ke atas) hingga desktop lebar.
   - Menyediakan *loading state* (skeleton/spinner), *empty state* yang ramah, dan notifikasi umpan balik (toast) pada setiap aksi CRUD atau verifikasi.
   - Format mata uang menggunakan `Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 })` dan format tanggal lokal Indonesia.
4. **Konfigurasi Lingkungan & Repositori GitHub:**
   - Konfigurasi koneksi MySQL dan secret JWT menggunakan `.env` (dengan template `.env.example` di-commit ke GitHub, sementara `.env` masuk `.gitignore`).
   - Menyertakan folder `prisma/migrations/` dan file dump `database/skema_donasi.sql` di repositori GitHub sesuai ketentuan pengumpulan.

---

## 10. Rencana Deployment (VPS Manual + Cloudflare Tunnel)

1. **Arsitektur Produksi:**
   - Aplikasi Next.js berjalan di VPS Ubuntu pada `http://127.0.0.1:3000` dikelola oleh **PM2**.
   - Database **MySQL Server** berjalan lokal di VPS pada `127.0.0.1:3306` (port 3306 tidak dibuka ke publik).
   - **Cloudflare Tunnel (`cloudflared`)** meneruskan trafik HTTPS dari domain publik langsung ke `http://127.0.0.1:3000` tanpa perlu konfigurasi Nginx atau sertifikat SSL manual.
2. **Kesiapan Kode untuk VPS + Cloudflare Tunnel:**
   - Gambar sampul yang diunggah setelah proses `npm run build` disimpan di folder `uploads/` pada disk VPS dan dilayani melalui `/api/unggahan/[namaFile]` agar langsung terbaca tanpa restart server.
   - Variabel lingkungan `.env` menyertakan `DATABASE_URL`, `RAHASIA_JWT`, dan `URL_APLIKASI` (diisi domain HTTPS Cloudflare saat produksi).
   - Menambahkan swap minimal 2 GB di VPS apabila RAM VPS <= 2 GB agar proses `npm run build` berjalan stabil.

---

## 11. Saran Pembagian Kerja Kelompok (3 sampai 4 Orang)

| Peran / Anggota | Area Tanggung Jawab |
| :--- | :--- |
| **Anggota 1 (Backend & Database Lead)** | Setup proyek Next.js + Prisma, `schema.prisma`, migrasi `.sql`, `seed.ts`, sistem autentikasi (`jose`, `bcryptjs`), dan `middleware.ts` |
| **Anggota 2 (Fitur Kampanye & Upload)** | API & halaman CRUD Kampanye Admin, sistem upload gambar `/api/unggahan`, serta halaman Beranda (`/`) dan Detail Kampanye (`/kampanye/[id]`) |
| **Anggota 3 (Fitur Donasi, Verifikasi & Kabar)** | Form Donasi (`/kampanye/[id]/donasi`), Riwayat Donasi Saya (`/donasi-saya`), Panel Verifikasi Donasi (`/admin/donasi`), kalkulasi progress bar, dan CRUD Kabar Terbaru |
| **Anggota 4 (UI/UX, Integrasi & Deployment)** | Konsistensi desain `shadcn/ui` & responsivitas mobile, Dashboard Admin (`/admin`), pengujian validasi & hak akses, dokumentasi README, dan deploy VPS + Cloudflare Tunnel |

*(Jika tim berjumlah 3 orang, tanggung jawab Anggota 4 dapat dibagi merata ke Anggota 1, 2, dan 3.)*

---

## 12. Daftar Periksa Penyelesaian (Acceptance Checklist)

- [ ] Register Donatur, Login (Admin & Donatur), Logout, dan proteksi rute middleware berjalan tanpa celah.
- [ ] Admin dapat menambah, melihat, mengubah, dan menghapus kampanye beserta gambar sampul.
- [ ] Donatur dapat mengirim donasi dengan nominal, opsi anonim, dan pesan dukungan.
- [ ] Admin dapat memverifikasi donasi (`MENUNGGU_VERIFIKASI` menjadi `TERVERIFIKASI` atau `DITOLAK`).
- [ ] Total dana terkumpul dan progress bar dihitung otomatis hanya dari donasi `TERVERIFIKASI`.
- [ ] Admin dapat menulis, mengubah, dan menghapus Kabar Terbaru penyaluran dana, dan tampil di detail kampanye.
- [ ] Donatur dapat melihat riwayat donasi dan status verifikasinya di `/donasi-saya`.
- [ ] Validasi input berjalan di sisi client dan server dengan pesan Bahasa Indonesia yang jelas.
- [ ] Tampilan bersih, konsisten, dan responsif di desktop maupun mobile.
- [ ] File `.env.example`, migrasi Prisma, dan file `.sql` tersedia di repositori GitHub.
- [ ] Aplikasi lulus `npm run build` dan siap dijalankan di VPS + Cloudflare Tunnel.
