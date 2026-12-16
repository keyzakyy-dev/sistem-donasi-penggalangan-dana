import { StatusDonasi } from "@prisma/client";
import { wajibMasuk } from "@/lib/autentikasi";
import { prisma } from "@/lib/prisma";
import { responsGagal, responsSukses } from "@/lib/respons";

/**
 * GET /api/donasi/saya
 * Mengambil riwayat donasi pribadi milik pengguna yang sedang masuk.
 */
export async function GET() {
  try {
    const { sesi, responsError } = await wajibMasuk();
    if (responsError || !sesi) {
      return responsError;
    }

    const daftarDonasi = await prisma.donasi.findMany({
      where: {
        idPengguna: sesi.id,
      },
      include: {
        kampanye: {
          select: {
            judul: true,
            gambarSampul: true,
          },
        },
      },
      orderBy: {
        dibuatPada: "desc",
      },
    });

    const riwayat = daftarDonasi.map((item) => ({
      id: item.id,
      idKampanye: item.idKampanye,
      judulKampanye: item.kampanye.judul,
      gambarSampulKampanye: item.kampanye.gambarSampul,
      nominal: Number(item.nominal),
      anonim: item.anonim,
      pesanDukungan: item.pesanDukungan,
      status: item.status,
      diverifikasiPada: item.diverifikasiPada?.toISOString() ?? null,
      metodeTransfer: item.metodeTransfer,
      buktiTransfer: item.buktiTransfer,
      dibuatPada: item.dibuatPada.toISOString(),
    }));

    const totalNominalTerverifikasi = riwayat
      .filter((item) => item.status === StatusDonasi.TERVERIFIKASI)
      .reduce((acc, item) => acc + item.nominal, 0);

    const jumlahMenunggu = riwayat.filter(
      (item) => item.status === StatusDonasi.MENUNGGU_VERIFIKASI
    ).length;

    return responsSukses(
      {
        ringkasan: {
          totalNominalTerverifikasi,
          jumlahTransaksi: riwayat.length,
          jumlahMenunggu,
        },
        daftarDonasi: riwayat,
      },
      "Riwayat donasi pribadi berhasil diambil.",
      200
    );
  } catch (galat) {
    console.error("Galat pada GET /api/donasi/saya:", galat);
    return responsGagal(
      "Terjadi kesalahan pada server saat mengambil riwayat donasi Anda.",
      500
    );
  }
}
