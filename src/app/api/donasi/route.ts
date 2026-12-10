import { StatusDonasi } from "@prisma/client";
import { NextRequest } from "next/server";
import { wajibAdmin, wajibMasuk } from "@/lib/autentikasi";
import { prisma } from "@/lib/prisma";
import { responsGagal, responsSukses } from "@/lib/respons";
import { skemaKirimDonasi } from "@/validasi/donasi";

const STATUS_VALID: StatusDonasi[] = [
  StatusDonasi.MENUNGGU_VERIFIKASI,
  StatusDonasi.TERVERIFIKASI,
  StatusDonasi.DITOLAK,
];

/**
 * GET /api/donasi
 * Mengambil seluruh daftar donasi masuk beserta data asli donatur (khusus ADMIN).
 */
export async function GET(permintaan: NextRequest) {
  try {
    const { responsError } = await wajibAdmin();
    if (responsError) {
      return responsError;
    }

    const filterStatus = permintaan.nextUrl.searchParams.get("status");
    const statusValid =
      filterStatus && STATUS_VALID.includes(filterStatus as StatusDonasi)
        ? (filterStatus as StatusDonasi)
        : undefined;

    const daftarDonasi = await prisma.donasi.findMany({
      where: statusValid ? { status: statusValid } : undefined,
      include: {
        kampanye: {
          select: {
            judul: true,
            gambarSampul: true,
          },
        },
        pengguna: {
          select: {
            nama: true,
            email: true,
          },
        },
      },
      orderBy: {
        dibuatPada: "desc",
      },
    });

    const data = daftarDonasi.map((item) => ({
      id: item.id,
      idKampanye: item.idKampanye,
      judulKampanye: item.kampanye.judul,
      gambarSampulKampanye: item.kampanye.gambarSampul,
      idPengguna: item.idPengguna,
      namaDonatur: item.pengguna.nama,
      emailDonatur: item.pengguna.email,
      nominal: Number(item.nominal),
      anonim: item.anonim,
      pesanDukungan: item.pesanDukungan,
      status: item.status,
      diverifikasiPada: item.diverifikasiPada?.toISOString() ?? null,
      metodeTransfer: item.metodeTransfer,
      buktiTransfer: item.buktiTransfer,
      dibuatPada: item.dibuatPada.toISOString(),
    }));

    return responsSukses(
      { daftarDonasi: data },
      "Daftar donasi berhasil diambil.",
      200
    );
  } catch (galat) {
    console.error("Galat pada GET /api/donasi:", galat);
    return responsGagal(
      "Terjadi kesalahan pada server saat mengambil daftar donasi.",
      500
    );
  }
}

/**
 * POST /api/donasi
 * Mengirimkan donasi baru oleh pengguna yang sudah masuk.
 * Status awal selalu MENUNGGU_VERIFIKASI dan diverifikasi_pada bernilai null.
 */
export async function POST(permintaan: NextRequest) {
  try {
    const { sesi, responsError } = await wajibMasuk();
    if (responsError || !sesi) {
      return responsError;
    }

    let isiPermintaan: unknown;
    try {
      isiPermintaan = await permintaan.json();
    } catch {
      return responsGagal("Format data permintaan harus berupa JSON valid.", 400);
    }

    const hasilValidasi = skemaKirimDonasi.safeParse(isiPermintaan);
    if (!hasilValidasi.success) {
      return responsGagal(
        "Data donasi belum valid. Periksa kembali nominal dan pesan dukungan Anda.",
        400,
        hasilValidasi.error.flatten().fieldErrors
      );
    }

    const {
      idKampanye,
      nominal,
      anonim,
      pesanDukungan,
      metodeTransfer,
      buktiTransfer,
    } = hasilValidasi.data;

    const kampanye = await prisma.kampanye.findUnique({
      where: { id: idKampanye },
      select: {
        id: true,
        judul: true,
        batasWaktu: true,
      },
    });

    if (!kampanye) {
      return responsGagal("Kampanye tujuan tidak ditemukan.", 404);
    }

    // Validasi batas waktu di sisi server sesuai aturan bisnis kritis
    if (new Date() > kampanye.batasWaktu) {
      return responsGagal(
        "Maaf, masa penggalangan dana untuk kampanye ini telah berakhir.",
        400
      );
    }

    const donasiBaru = await prisma.donasi.create({
      data: {
        idKampanye: kampanye.id,
        idPengguna: sesi.id,
        nominal,
        anonim,
        pesanDukungan:
          pesanDukungan && pesanDukungan.length > 0 ? pesanDukungan : null,
        metodeTransfer,
        buktiTransfer,
        status: StatusDonasi.MENUNGGU_VERIFIKASI,
        diverifikasiPada: null,
      },
    });

    return responsSukses(
      {
        donasi: {
          id: donasiBaru.id,
          idKampanye: donasiBaru.idKampanye,
          judulKampanye: kampanye.judul,
          nominal: Number(donasiBaru.nominal),
          anonim: donasiBaru.anonim,
          pesanDukungan: donasiBaru.pesanDukungan,
          status: donasiBaru.status,
          diverifikasiPada: null,
          metodeTransfer: donasiBaru.metodeTransfer,
          buktiTransfer: donasiBaru.buktiTransfer,
          dibuatPada: donasiBaru.dibuatPada.toISOString(),
        },
      },
      "Donasi berhasil dikirim dan sedang menunggu verifikasi pengelola.",
      201
    );
  } catch (galat) {
    console.error("Galat pada POST /api/donasi:", galat);
    return responsGagal(
      "Terjadi kesalahan pada server saat mengirimkan donasi.",
      500
    );
  }
}
