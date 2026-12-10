import { StatusDonasi } from "@prisma/client";
import { hitungPersentaseDana } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import type { DetailKampanye, RingkasanKampanye } from "@/tipe/indeks";

interface FilterDaftarKampanye {
  pencarian?: string;
  kategori?: string;
}

/**
 * Mengambil seluruh daftar kampanye beserta agregasi otomatis dana terkumpul
 * (hanya menghitung donasi dengan status TERVERIFIKASI).
 */
export async function ambilDaftarKampanye(
  filter: FilterDaftarKampanye = {}
): Promise<RingkasanKampanye[]> {
  const kataKunci = filter.pencarian?.trim() || "";
  const kategori = filter.kategori?.trim() || "";

  const daftarKampanye = await prisma.kampanye.findMany({
    where: {
      ...(kataKunci
        ? {
            OR: [
              { judul: { contains: kataKunci } },
              { deskripsi: { contains: kataKunci } },
            ],
          }
        : {}),
      ...(kategori && kategori !== "SEMUA" ? { kategori } : {}),
    },
    include: {
      admin: {
        select: { nama: true },
      },
    },
    orderBy: {
      dibuatPada: "desc",
    },
  });

  if (daftarKampanye.length === 0) {
    return [];
  }

  const daftarId = daftarKampanye.map((item) => item.id);

  // Agregasi hanya menjumlahkan donasi berstatus TERVERIFIKASI
  const hasilAgregasi = await prisma.donasi.groupBy({
    by: ["idKampanye"],
    where: {
      idKampanye: { in: daftarId },
      status: StatusDonasi.TERVERIFIKASI,
    },
    _sum: {
      nominal: true,
    },
    _count: {
      id: true,
    },
  });

  const petaAgregasi = new Map<
    number,
    { totalNominal: number; jumlahDonatur: number }
  >();

  for (const baris of hasilAgregasi) {
    petaAgregasi.set(baris.idKampanye, {
      totalNominal: Number(baris._sum.nominal ?? 0),
      jumlahDonatur: baris._count.id,
    });
  }

  return daftarKampanye.map((kampanye) => {
    const agregasi = petaAgregasi.get(kampanye.id) ?? {
      totalNominal: 0,
      jumlahDonatur: 0,
    };
    const targetDana = Number(kampanye.targetDana);
    const { persentaseAsli } = hitungPersentaseDana(
      agregasi.totalNominal,
      targetDana
    );

    return {
      id: kampanye.id,
      judul: kampanye.judul,
      deskripsi: kampanye.deskripsi,
      kategori: kampanye.kategori,
      targetDana,
      danaTerkumpul: agregasi.totalNominal,
      persentaseDana: persentaseAsli,
      jumlahDonatur: agregasi.jumlahDonatur,
      batasWaktu: kampanye.batasWaktu.toISOString(),
      gambarSampul: kampanye.gambarSampul,
      namaAdmin: kampanye.admin.nama,
      dibuatPada: kampanye.dibuatPada.toISOString(),
    };
  });
}

/**
 * Mengambil detail lengkap satu kampanye beserta kabar terbaru dan
 * daftar pesan dukungan publik dari donasi berstatus TERVERIFIKASI.
 * Privasi anonim dijaga ketat di sisi server.
 */
export async function ambilDetailKampanye(
  id: number
): Promise<DetailKampanye | null> {
  const kampanye = await prisma.kampanye.findUnique({
    where: { id },
    include: {
      admin: {
        select: { nama: true },
      },
      daftarKabar: {
        include: {
          admin: {
            select: { nama: true },
          },
        },
        orderBy: {
          dibuatPada: "desc",
        },
      },
      daftarDonasi: {
        where: {
          status: StatusDonasi.TERVERIFIKASI,
        },
        include: {
          pengguna: {
            select: { nama: true },
          },
        },
        orderBy: {
          dibuatPada: "desc",
        },
      },
    },
  });

  if (!kampanye) {
    return null;
  }

  const targetDana = Number(kampanye.targetDana);
  const danaTerkumpul = kampanye.daftarDonasi.reduce(
    (total, item) => total + Number(item.nominal),
    0
  );
  const { persentaseAsli } = hitungPersentaseDana(danaTerkumpul, targetDana);

  return {
    id: kampanye.id,
    judul: kampanye.judul,
    deskripsi: kampanye.deskripsi,
    kategori: kampanye.kategori,
    targetDana,
    danaTerkumpul,
    persentaseDana: persentaseAsli,
    jumlahDonatur: kampanye.daftarDonasi.length,
    batasWaktu: kampanye.batasWaktu.toISOString(),
    gambarSampul: kampanye.gambarSampul,
    namaAdmin: kampanye.admin.nama,
    dibuatPada: kampanye.dibuatPada.toISOString(),
    daftarKabar: kampanye.daftarKabar.map((kabar) => ({
      id: kabar.id,
      idKampanye: kabar.idKampanye,
      judul: kabar.judul,
      isi: kabar.isi,
      namaAdmin: kabar.admin.nama,
      dibuatPada: kabar.dibuatPada.toISOString(),
      diperbaruiPada: kabar.diperbaruiPada.toISOString(),
    })),
    daftarDukungan: kampanye.daftarDonasi.map((donasi) => ({
      id: donasi.id,
      // Privasi anonim: jangan pernah mengirim nama asli jika anonim === true
      namaDonatur: donasi.anonim ? "Anonim" : donasi.pengguna.nama,
      nominal: Number(donasi.nominal),
      pesanDukungan: donasi.pesanDukungan,
      dibuatPada: donasi.dibuatPada.toISOString(),
    })),
  };
}
