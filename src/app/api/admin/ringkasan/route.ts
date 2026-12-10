import { PeranPengguna, StatusDonasi } from "@prisma/client";
import { wajibAdmin } from "@/lib/autentikasi";
import { prisma } from "@/lib/prisma";
import { responsGagal, responsSukses } from "@/lib/respons";

/**
 * GET /api/admin/ringkasan
 * Mengambil statistik ringkasan untuk halaman Dashboard Admin (khusus ADMIN).
 */
export async function GET() {
  try {
    const { responsError } = await wajibAdmin();
    if (responsError) {
      return responsError;
    }

    const sekarang = new Date();

    const [
      totalKampanye,
      kampanyeAktif,
      agregasiTerverifikasi,
      jumlahMenungguVerifikasi,
      jumlahDitolak,
      totalDonatur,
      donasiMenungguTerbaru,
    ] = await Promise.all([
      prisma.kampanye.count(),
      prisma.kampanye.count({
        where: { batasWaktu: { gte: sekarang } },
      }),
      prisma.donasi.aggregate({
        where: { status: StatusDonasi.TERVERIFIKASI },
        _sum: { nominal: true },
        _count: { id: true },
      }),
      prisma.donasi.count({
        where: { status: StatusDonasi.MENUNGGU_VERIFIKASI },
      }),
      prisma.donasi.count({
        where: { status: StatusDonasi.DITOLAK },
      }),
      prisma.pengguna.count({
        where: { peran: PeranPengguna.DONATUR },
      }),
      prisma.donasi.findMany({
        where: { status: StatusDonasi.MENUNGGU_VERIFIKASI },
        include: {
          kampanye: { select: { judul: true } },
          pengguna: { select: { nama: true } },
        },
        orderBy: { dibuatPada: "desc" },
        take: 5,
      }),
    ]);

    return responsSukses(
      {
        totalKampanye,
        kampanyeAktif,
        totalDanaTerverifikasi: Number(agregasiTerverifikasi._sum.nominal ?? 0),
        jumlahTerverifikasi: agregasiTerverifikasi._count.id,
        jumlahMenungguVerifikasi,
        jumlahDitolak,
        totalDonatur,
        donasiMenungguTerbaru: donasiMenungguTerbaru.map((item) => ({
          id: item.id,
          idKampanye: item.idKampanye,
          judulKampanye: item.kampanye.judul,
          namaDonatur: item.pengguna.nama,
          nominal: Number(item.nominal),
          anonim: item.anonim,
          dibuatPada: item.dibuatPada.toISOString(),
        })),
      },
      "Ringkasan dashboard admin berhasil diambil.",
      200
    );
  } catch (galat) {
    console.error("Galat pada GET /api/admin/ringkasan:", galat);
    return responsGagal(
      "Terjadi kesalahan pada server saat mengambil ringkasan dashboard.",
      500
    );
  }
}
