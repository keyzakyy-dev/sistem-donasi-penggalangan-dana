import fs from "fs";
import path from "path";
import bcrypt from "bcryptjs";
import { PeranPengguna, PrismaClient, StatusDonasi } from "@prisma/client";

const prisma = new PrismaClient();

const DAFTAR_ASET_SAMPUL = [
  "sampul-bencana-banjir.png",
  "sampul-pendidikan-sekolah.png",
  "sampul-kesehatan-medis.png",
  "sampul-kemanusiaan-sembako.png",
  "sampul-infrastruktur-air.png",
  "sampul-infrastruktur-jembatan.png",
  "sampul-bencana-gempa.png",
  "sampul-bencana-erupsi.png",
  "sampul-pendidikan-beasiswa.png",
  "sampul-pendidikan-perpustakaan.png",
  "sampul-kesehatan-gizi.png",
  "sampul-kemanusiaan-panti.png",
];

/**
 * Menyalin gambar sampul bawaan dari prisma/aset-awal ke folder uploads/
 * agar seluruh kampanye awal langsung menampilkan gambar sampul yang valid.
 */
function salinAsetSampulAwal() {
  const folderSumber = path.join(process.cwd(), "prisma", "aset-awal");
  const folderTujuan = path.join(process.cwd(), "uploads");

  if (!fs.existsSync(folderTujuan)) {
    fs.mkdirSync(folderTujuan, { recursive: true });
  }

  for (const namaFile of DAFTAR_ASET_SAMPUL) {
    const jalurSumber = path.join(folderSumber, namaFile);
    const jalurTujuan = path.join(folderTujuan, namaFile);
    if (fs.existsSync(jalurSumber)) {
      fs.copyFileSync(jalurSumber, jalurTujuan);
    }
  }
}

/**
 * Menghitung objek Date sekian hari ke depan dari waktu saat ini.
 */
function tambahHari(jumlahHari: number): Date {
  const tanggal = new Date();
  tanggal.setDate(tanggal.getDate() + jumlahHari);
  return tanggal;
}

/**
 * Menghitung objek Date sekian hari ke belakang dari waktu saat ini.
 */
function kurangiHari(jumlahHari: number): Date {
  const tanggal = new Date();
  tanggal.setDate(tanggal.getDate() - jumlahHari);
  return tanggal;
}

async function jalankanSeed() {
  console.log("Memulai proses seeding data awal Sistem Donasi Kelompok 5...");

  salinAsetSampulAwal();

  const sandiAdmin = await bcrypt.hash("Admin123!", 10);
  const sandiDonatur = await bcrypt.hash("Donatur123!", 10);

  // 1. Data awal pengguna (1 Admin + 2 Donatur)
  const admin = await prisma.pengguna.upsert({
    where: { email: "admin@donasi.local" },
    update: {
      nama: "Pengelola PeduliBersama",
      peran: PeranPengguna.ADMIN,
    },
    create: {
      nama: "Pengelola PeduliBersama",
      email: "admin@donasi.local",
      kataSandi: sandiAdmin,
      peran: PeranPengguna.ADMIN,
    },
  });

  const donaturBudi = await prisma.pengguna.upsert({
    where: { email: "budi@donasi.local" },
    update: {
      nama: "Budi Santoso",
      peran: PeranPengguna.DONATUR,
    },
    create: {
      nama: "Budi Santoso",
      email: "budi@donasi.local",
      kataSandi: sandiDonatur,
      peran: PeranPengguna.DONATUR,
    },
  });

  const donaturSiti = await prisma.pengguna.upsert({
    where: { email: "siti@donasi.local" },
    update: {
      nama: "Siti Rahmawati",
      peran: PeranPengguna.DONATUR,
    },
    create: {
      nama: "Siti Rahmawati",
      email: "siti@donasi.local",
      kataSandi: sandiDonatur,
      peran: PeranPengguna.DONATUR,
    },
  });

  // 2. Data awal 12 kampanye merata di seluruh 5 kategori sosial
  const dataKampanyeAwal = [
    {
      judul: "Tanggap Darurat Banjir Bandang & Paket Logistik Warga",
      deskripsi:
        "Curah hujan tinggi selama beberapa hari terakhir menyebabkan banjir bandang yang merendam ratusan rumah warga. Ratusan keluarga saat ini mengungsi di posko darurat dan sangat membutuhkan makanan siap saji, air bersih, selimut, perlengkapan bayi, serta obat-obatan dasar.\n\nMelalui penggalangan dana ini, tim relawan akan menyalurkan paket logistik darurat secara bertahap dan transparan langsung kepada warga terdampak di lokasi pengungsian.",
      kategori: "Bencana Alam",
      targetDana: 50000000,
      batasWaktu: tambahHari(30),
      gambarSampul: "/api/unggahan/sampul-bencana-banjir.png",
    },
    {
      judul: "Renovasi Ruang Kelas & Buku Bacaan SD Pelosok Nusantara",
      deskripsi:
        "Sebanyak tiga ruang kelas di sekolah dasar wilayah pelosok mengalami kerusakan atap dan bangku belajar sehingga kegiatan belajar mengajar sering terganggu saat musim hujan. Selain perbaikan ruang kelas, anak-anak juga membutuhkan buku bacaan layak dan alat tulis baru.\n\nDana yang terkumpul akan digunakan untuk pengadaan bahan bangunan, perbaikan atap dan meja belajar, serta pendirian pojok baca ramah anak.",
      kategori: "Pendidikan",
      targetDana: 35000000,
      batasWaktu: tambahHari(45),
      gambarSampul: "/api/unggahan/sampul-pendidikan-sekolah.png",
    },
    {
      judul: "Bantuan Biaya Pengobatan & Layanan Kesehatan Keliling",
      deskripsi:
        "Banyak warga prasejahtera di daerah terpencil kesulitan menjangkau fasilitas pemeriksaan kesehatan rutin maupun biaya pengobatan lanjutan. Program layanan kesehatan keliling ini menghadirkan pemeriksaan dokter umum, obat-obatan esensial, serta bantuan rujukan medis bagi pasien kurang mampu.\n\nSetiap kontribusi Anda membantu menghadirkan akses layanan kesehatan yang aman, cepat, dan manusiawi.",
      kategori: "Kesehatan",
      targetDana: 40000000,
      batasWaktu: tambahHari(25),
      gambarSampul: "/api/unggahan/sampul-kesehatan-medis.png",
    },
    {
      judul: "Paket Sembako & Dapur Umum untuk Lansia Prasejahtera",
      deskripsi:
        "Program ini menyalurkan paket sembako bulanan berisi beras, minyak goreng, telur, susu lansia, dan bahan pangan bergizi bagi para lansia yang tinggal seorang diri tanpa penghasilan tetap.\n\nRelawan lokal juga mengoperasikan dapur umum mingguan untuk mengantarkan makanan hangat langsung ke rumah penerima manfaat.",
      kategori: "Kemanusiaan",
      targetDana: 20000000,
      batasWaktu: tambahHari(35),
      gambarSampul: "/api/unggahan/sampul-kemanusiaan-sembako.png",
    },
    {
      judul: "Pembangunan Sumur Bor & Pipanisasi Air Bersih Desa Kekeringan",
      deskripsi:
        "Saat musim kemarau panjang, lebih dari 180 kepala keluarga di desa perbukitan harus berjalan kaki hingga tiga kilometer demi mendapatkan air bersih untuk kebutuhan memasak dan minum.\n\nDana donasi akan dialokasikan untuk pengeboran sumur dalam, pemasangan pompa tenaga surya, tangki penampungan, serta jaringan pipa menuju titik keran umum warga.",
      kategori: "Infrastruktur Sosial",
      targetDana: 45000000,
      batasWaktu: tambahHari(40),
      gambarSampul: "/api/unggahan/sampul-infrastruktur-air.png",
    },
    {
      judul: "Perbaikan Jembatan Gantung Penyeberangan Anak Sekolah",
      deskripsi:
        "Jembatan gantung penghubung dua dusun mengalami pelapukan papan kayu dan karat pada kawat penyangga. Setiap pagi, puluhan siswa sekolah dasar dan warga petani harus melintas dengan risiko tinggi saat debit sungai meningkat.\n\nMelalui program ini, kami akan mengganti papan pijakan dengan material baja ringan antiselip dan memperkuat kabel sling agar akses pendidikan kembali aman.",
      kategori: "Infrastruktur Sosial",
      targetDana: 60000000,
      batasWaktu: tambahHari(50),
      gambarSampul: "/api/unggahan/sampul-infrastruktur-jembatan.png",
    },
    {
      judul: "Pemulihan Hunian Sementara & Selimut Korban Gempa Bumi",
      deskripsi:
        "Guncangan gempa bumi mengakibatkan puluhan rumah warga mengalami retak berat sehingga belum aman untuk ditempati kembali. Keluarga terdampak membutuhkan tenda keluarga yang layak, alas tidur, selimut tebal, serta lampu penerangan darurat.\n\nBantuan akan disalurkan secara bertahap bersama relawan setempat untuk memastikan keamanan dan kenyamanan warga di masa pemulihan.",
      kategori: "Bencana Alam",
      targetDana: 55000000,
      batasWaktu: tambahHari(28),
      gambarSampul: "/api/unggahan/sampul-bencana-gempa.png",
    },
    {
      judul: "Distribusi Masker, Air Minum & Evakuasi Warga Erupsi Gunung",
      deskripsi:
        "Hujan abu vulkanik yang menyelimuti permukiman sekitar lereng gunung mengganggu pernapasan warga dan mencemari sumber air terbuka. Kebutuhan mendesak saat ini meliputi masker medis, kacamata pelindung, air minum kemasan, serta operasional posko siaga.\n\nSeluruh penyaluran bantuan akan dilaporkan secara berkala agar donatur dapat memantau perkembangan langsung di lapangan.",
      kategori: "Bencana Alam",
      targetDana: 30000000,
      batasWaktu: tambahHari(20),
      gambarSampul: "/api/unggahan/sampul-bencana-erupsi.png",
    },
    {
      judul: "Beasiswa Perlengkapan Sekolah & Seragam Anak Yatim Dhuafa",
      deskripsi:
        "Memasuki semester baru, masih banyak anak yatim dan dhuafa yang bersekolah menggunakan tas dan sepatu yang sudah rusak karena keterbatasan ekonomi keluarga.\n\nProgram beasiswa perlengkapan ini menyediakan paket seragam lengkap, sepatu, tas, buku tulis, serta bantuan biaya penunjang belajar untuk 120 siswa tingkat SD hingga SMP.",
      kategori: "Pendidikan",
      targetDana: 25000000,
      batasWaktu: tambahHari(38),
      gambarSampul: "/api/unggahan/sampul-pendidikan-beasiswa.png",
    },
    {
      judul: "Pengadaan Perpustakaan Keliling & Komputer Belajar Desa",
      deskripsi:
        "Keterbatasan akses buku bacaan dan perangkat komputer membuat pelajar di wilayah pedesaan tertinggal dalam keterampilan literasi digital. Kami menginisiasi perpustakaan keliling serta pojok komputer belajar bersama untuk mendukung tugas sekolah anak-anak.\n\nDana yang terkumpul digunakan untuk pengadaan lima unit komputer belajar, ratusan buku sains dan cerita, serta rak baca portabel.",
      kategori: "Pendidikan",
      targetDana: 32000000,
      batasWaktu: tambahHari(42),
      gambarSampul: "/api/unggahan/sampul-pendidikan-perpustakaan.png",
    },
    {
      judul: "Bantuan Gizi Tambahan & Pemeriksaan Ibu Hamil serta Balita",
      deskripsi:
        "Pencegahan stunting sejak dini memerlukan asupan nutrisi bergizi dan pemantauan kesehatan rutin bagi ibu hamil serta balita dari keluarga kurang mampu.\n\nMelalui posyandu pendampingan, program ini menyalurkan paket makanan tambahan bergizi, vitamin ibu hamil, susu pertumbuhan, serta pemeriksaan kesehatan bulanan bersama tenaga bidan.",
      kategori: "Kesehatan",
      targetDana: 28000000,
      batasWaktu: tambahHari(32),
      gambarSampul: "/api/unggahan/sampul-kesehatan-gizi.png",
    },
    {
      judul: "Santunan Pangan & Perlengkapan Harian Panti Asuhan Pelosok",
      deskripsi:
        "Sebanyak empat panti asuhan kecil di wilayah pelosok membutuhkan dukungan operasional rutin untuk memenuhi kebutuhan makan bergizi, perlengkapan mandi, serta alat kebersihan bagi lebih dari 90 anak asuh.\n\nSetiap donasi yang terverifikasi akan disalurkan dalam bentuk bahan pangan pokok dan perlengkapan harian secara langsung ke pengurus panti.",
      kategori: "Kemanusiaan",
      targetDana: 24000000,
      batasWaktu: tambahHari(36),
      gambarSampul: "/api/unggahan/sampul-kemanusiaan-panti.png",
    },
  ];

  const petaKampanye = new Map<string, number>();

  for (const item of dataKampanyeAwal) {
    let kampanye = await prisma.kampanye.findFirst({
      where: { judul: item.judul },
    });

    if (!kampanye) {
      kampanye = await prisma.kampanye.create({
        data: {
          idAdmin: admin.id,
          judul: item.judul,
          deskripsi: item.deskripsi,
          kategori: item.kategori,
          targetDana: item.targetDana,
          batasWaktu: item.batasWaktu,
          gambarSampul: item.gambarSampul,
        },
      });
    }

    petaKampanye.set(item.judul, kampanye.id);
  }

  // 3. Data awal donasi per kampanye (hanya diisi untuk kampanye yang belum memiliki donasi)
  const donasiPerKampanye: Record<
    string,
    Array<{
      idPengguna: number;
      nominal: number;
      anonim: boolean;
      pesanDukungan: string;
      status: StatusDonasi;
      diverifikasiPada: Date | null;
      dibuatPada: Date;
    }>
  > = {
    "Tanggap Darurat Banjir Bandang & Paket Logistik Warga": [
      {
        idPengguna: donaturBudi.id,
        nominal: 15000000,
        anonim: false,
        pesanDukungan:
          "Semoga bantuan logistik segera sampai dan warga terdampak diberi ketabahan.",
        status: StatusDonasi.TERVERIFIKASI,
        diverifikasiPada: kurangiHari(3),
        dibuatPada: kurangiHari(4),
      },
      {
        idPengguna: donaturSiti.id,
        nominal: 12500000,
        anonim: true,
        pesanDukungan:
          "Titip doa terbaik untuk seluruh korban banjir dan para relawan di lapangan.",
        status: StatusDonasi.TERVERIFIKASI,
        diverifikasiPada: kurangiHari(2),
        dibuatPada: kurangiHari(2),
      },
      {
        idPengguna: donaturBudi.id,
        nominal: 500000,
        anonim: false,
        pesanDukungan: "Tambahan bantuan untuk kebutuhan selimut dan air bersih.",
        status: StatusDonasi.MENUNGGU_VERIFIKASI,
        diverifikasiPada: null,
        dibuatPada: kurangiHari(1),
      },
    ],
    "Renovasi Ruang Kelas & Buku Bacaan SD Pelosok Nusantara": [
      {
        idPengguna: donaturSiti.id,
        nominal: 14000000,
        anonim: false,
        pesanDukungan:
          "Semangat belajar adik-adik, semoga ruang kelas barunya segera nyaman dipakai.",
        status: StatusDonasi.TERVERIFIKASI,
        diverifikasiPada: kurangiHari(4),
        dibuatPada: kurangiHari(5),
      },
      {
        idPengguna: donaturBudi.id,
        nominal: 250000,
        anonim: true,
        pesanDukungan: "Untuk pembelian buku bacaan anak.",
        status: StatusDonasi.MENUNGGU_VERIFIKASI,
        diverifikasiPada: null,
        dibuatPada: new Date(),
      },
    ],
    "Bantuan Biaya Pengobatan & Layanan Kesehatan Keliling": [
      {
        idPengguna: donaturBudi.id,
        nominal: 10000000,
        anonim: false,
        pesanDukungan:
          "Semoga layanan kesehatan keliling dapat menjangkau lebih banyak warga.",
        status: StatusDonasi.TERVERIFIKASI,
        diverifikasiPada: kurangiHari(2),
        dibuatPada: kurangiHari(3),
      },
      {
        idPengguna: donaturSiti.id,
        nominal: 300000,
        anonim: false,
        pesanDukungan: "Mohon maaf, nominal sempat keliru saat pengiriman pertama.",
        status: StatusDonasi.DITOLAK,
        diverifikasiPada: null,
        dibuatPada: kurangiHari(2),
      },
    ],
    "Paket Sembako & Dapur Umum untuk Lansia Prasejahtera": [
      {
        idPengguna: donaturSiti.id,
        nominal: 9500000,
        anonim: false,
        pesanDukungan: "Semoga paket sembako ini membawa berkah bagi para lansia.",
        status: StatusDonasi.TERVERIFIKASI,
        diverifikasiPada: kurangiHari(1),
        dibuatPada: kurangiHari(2),
      },
    ],
    "Pembangunan Sumur Bor & Pipanisasi Air Bersih Desa Kekeringan": [
      {
        idPengguna: donaturBudi.id,
        nominal: 18000000,
        anonim: false,
        pesanDukungan:
          "Semoga warga desa segera memperoleh akses air bersih yang lancar sepanjang tahun.",
        status: StatusDonasi.TERVERIFIKASI,
        diverifikasiPada: kurangiHari(3),
        dibuatPada: kurangiHari(4),
      },
      {
        idPengguna: donaturSiti.id,
        nominal: 11250000,
        anonim: true,
        pesanDukungan: "Semoga pembangunan sumur bor berjalan lancar tanpa kendala.",
        status: StatusDonasi.TERVERIFIKASI,
        diverifikasiPada: kurangiHari(1),
        dibuatPada: kurangiHari(2),
      },
    ],
    "Perbaikan Jembatan Gantung Penyeberangan Anak Sekolah": [
      {
        idPengguna: donaturSiti.id,
        nominal: 21000000,
        anonim: false,
        pesanDukungan:
          "Semoga anak-anak bisa berangkat ke sekolah dengan jauh lebih aman.",
        status: StatusDonasi.TERVERIFIKASI,
        diverifikasiPada: kurangiHari(2),
        dibuatPada: kurangiHari(3),
      },
    ],
    "Pemulihan Hunian Sementara & Selimut Korban Gempa Bumi": [
      {
        idPengguna: donaturBudi.id,
        nominal: 16500000,
        anonim: false,
        pesanDukungan:
          "Turut berduka atas musibah gempa, semoga keluarga terdampak segera pulih.",
        status: StatusDonasi.TERVERIFIKASI,
        diverifikasiPada: kurangiHari(1),
        dibuatPada: kurangiHari(2),
      },
      {
        idPengguna: donaturSiti.id,
        nominal: 8000000,
        anonim: true,
        pesanDukungan: "Untuk pengadaan tenda keluarga dan selimut hangat.",
        status: StatusDonasi.TERVERIFIKASI,
        diverifikasiPada: kurangiHari(1),
        dibuatPada: kurangiHari(1),
      },
    ],
    "Distribusi Masker, Air Minum & Evakuasi Warga Erupsi Gunung": [
      {
        idPengguna: donaturBudi.id,
        nominal: 9000000,
        anonim: false,
        pesanDukungan:
          "Semoga seluruh warga di lereng gunung selalu dalam lindungan dan keselamatan.",
        status: StatusDonasi.TERVERIFIKASI,
        diverifikasiPada: kurangiHari(1),
        dibuatPada: kurangiHari(2),
      },
    ],
    "Beasiswa Perlengkapan Sekolah & Seragam Anak Yatim Dhuafa": [
      {
        idPengguna: donaturSiti.id,
        nominal: 15000000,
        anonim: false,
        pesanDukungan:
          "Semangat terus meraih cita-cita untuk seluruh adik-adik penerima beasiswa.",
        status: StatusDonasi.TERVERIFIKASI,
        diverifikasiPada: kurangiHari(2),
        dibuatPada: kurangiHari(3),
      },
    ],
    "Pengadaan Perpustakaan Keliling & Komputer Belajar Desa": [
      {
        idPengguna: donaturBudi.id,
        nominal: 12800000,
        anonim: false,
        pesanDukungan:
          "Semoga perpustakaan dan komputer belajar ini membuka wawasan baru bagi anak desa.",
        status: StatusDonasi.TERVERIFIKASI,
        diverifikasiPada: kurangiHari(1),
        dibuatPada: kurangiHari(2),
      },
    ],
    "Bantuan Gizi Tambahan & Pemeriksaan Ibu Hamil serta Balita": [
      {
        idPengguna: donaturSiti.id,
        nominal: 14000000,
        anonim: false,
        pesanDukungan:
          "Semoga para ibu hamil dan balita selalu sehat dan terpenuhi kebutuhan gizinya.",
        status: StatusDonasi.TERVERIFIKASI,
        diverifikasiPada: kurangiHari(1),
        dibuatPada: kurangiHari(2),
      },
    ],
    "Santunan Pangan & Perlengkapan Harian Panti Asuhan Pelosok": [
      {
        idPengguna: donaturBudi.id,
        nominal: 10800000,
        anonim: true,
        pesanDukungan:
          "Titip salam hangat untuk adik-adik di panti asuhan, semoga selalu bahagia.",
        status: StatusDonasi.TERVERIFIKASI,
        diverifikasiPada: kurangiHari(1),
        dibuatPada: kurangiHari(1),
      },
    ],
  };

  for (const [judulKampanye, daftarDonasi] of Object.entries(
    donasiPerKampanye
  )) {
    const idKampanye = petaKampanye.get(judulKampanye);
    if (!idKampanye) continue;

    const sudahAdaDonasi = await prisma.donasi.count({
      where: { idKampanye },
    });

    if (sudahAdaDonasi === 0) {
      await prisma.donasi.createMany({
        data: daftarDonasi.map((d) => ({
          idKampanye,
          idPengguna: d.idPengguna,
          nominal: d.nominal,
          anonim: d.anonim,
          pesanDukungan: d.pesanDukungan,
          status: d.status,
          diverifikasiPada: d.diverifikasiPada,
          dibuatPada: d.dibuatPada,
        })),
      });
    }
  }

  // 4. Data awal kabar terbaru penyaluran dana (hanya diisi untuk kampanye yang belum memiliki kabar)
  const kabarPerKampanye: Record<
    string,
    Array<{ judul: string; isi: string; dibuatPada: Date }>
  > = {
    "Tanggap Darurat Banjir Bandang & Paket Logistik Warga": [
      {
        judul: "Penyaluran Tahap 1: 250 Paket Makanan & Air Bersih",
        isi: "Terima kasih kepada seluruh donatur. Pada tahap pertama, tim relawan telah menyalurkan 250 paket makanan siap saji, 100 galon air bersih, serta 80 lembar selimut di dua titik posko pengungsian utama. Pengadaan perlengkapan bayi dan obat-obatan akan dilanjutkan pada penyaluran tahap kedua.",
        dibuatPada: kurangiHari(2),
      },
      {
        judul: "Pembukaan Posko Dapur Umum & Distribusi Obat Dasar",
        isi: "Posko dapur umum mulai beroperasi sejak pagi hari dan melayani kebutuhan makan siang serta makan malam bagi warga terdampak. Tim medis relawan juga telah mendistribusikan vitamin dan obat gatal untuk anak-anak di pengungsian.",
        dibuatPada: kurangiHari(1),
      },
    ],
    "Renovasi Ruang Kelas & Buku Bacaan SD Pelosok Nusantara": [
      {
        judul: "Survei Lokasi & Pengadaan Bahan Perbaikan Atap Kelas",
        isi: "Tim pengelola bersama pihak sekolah telah menyelesaikan survei kerusakan atap pada 3 ruang kelas. Pengadaan material baja ringan dan kayu penopang telah dipesan agar pengerjaan renovasi bisa segera dimulai pekan depan.",
        dibuatPada: kurangiHari(3),
      },
    ],
    "Paket Sembako & Dapur Umum untuk Lansia Prasejahtera": [
      {
        judul: "Distribusi 60 Paket Sembako Lansia Gelombang Pertama",
        isi: "Sebanyak 60 paket sembako lengkap telah diantarkan langsung ke rumah para lansia penerima manfaat bersama relawan warga setempat. Terima kasih atas kepedulian dan dukungan seluruh donatur.",
        dibuatPada: kurangiHari(1),
      },
    ],
    "Pembangunan Sumur Bor & Pipanisasi Air Bersih Desa Kekeringan": [
      {
        judul: "Survei Geolistrik & Penentuan Titik Pengeboran Utama",
        isi: "Tim teknis telah menyelesaikan pengukuran geolistrik di dusun terdampak kekeringan dan menemukan titik sumber air tanah pada kedalaman 65 meter. Mobilisasi alat pengeboran dijadwalkan mulai awal pekan depan.",
        dibuatPada: kurangiHari(1),
      },
    ],
    "Beasiswa Perlengkapan Sekolah & Seragam Anak Yatim Dhuafa": [
      {
        judul: "Pendataan Ukuran Seragam & Sepatu 120 Siswa Penerima",
        isi: "Relawan pendidikan telah merampungkan pendataan ukuran seragam dan sepatu bagi 120 anak yatim dan dhuafa di tiga kecamatan. Pemesanan perlengkapan sedang diproses agar siap dibagikan sebelum semester baru dimulai.",
        dibuatPada: kurangiHari(1),
      },
    ],
  };

  for (const [judulKampanye, daftarKabar] of Object.entries(kabarPerKampanye)) {
    const idKampanye = petaKampanye.get(judulKampanye);
    if (!idKampanye) continue;

    const sudahAdaKabar = await prisma.kabarKampanye.count({
      where: { idKampanye },
    });

    if (sudahAdaKabar === 0) {
      await prisma.kabarKampanye.createMany({
        data: daftarKabar.map((k) => ({
          idKampanye,
          idAdmin: admin.id,
          judul: k.judul,
          isi: k.isi,
          dibuatPada: k.dibuatPada,
        })),
      });
    }
  }

  const totalKampanye = await prisma.kampanye.count();
  console.log(`Seeding selesai! Total kampanye di database: ${totalKampanye}`);
  console.log("- Admin   : admin@donasi.local / Admin123!");
  console.log("- Donatur : budi@donasi.local / Donatur123!");
  console.log("- Donatur : siti@donasi.local / Donatur123!");
}

jalankanSeed()
  .catch((galat) => {
    console.error("Gagal menjalankan seed:", galat);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
