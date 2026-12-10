import { StatusDonasi } from "@prisma/client";
import { NextRequest } from "next/server";
import { wajibAdmin } from "@/lib/autentikasi";
import { prisma } from "@/lib/prisma";
import { responsGagal, responsSukses } from "@/lib/respons";
import { skemaVerifikasiDonasi } from "@/validasi/donasi";

interface KonteksRuteVerifikasi {
  params: Promise<{ id: string }>;
}

/**
 * PATCH /api/donasi/[id]/verifikasi
 * Memverifikasi atau menolak transaksi donasi masuk (khusus peran ADMIN).
 */
export async function PATCH(
  permintaan: NextRequest,
  konteks: KonteksRuteVerifikasi
) {
  try {
    const { responsError } = await wajibAdmin();
    if (responsError) {
      return responsError;
    }

    const { id } = await konteks.params;
    const idDonasi = Number(id);
    if (!Number.isInteger(idDonasi) || idDonasi <= 0) {
      return responsGagal("ID donasi tidak valid.", 400);
    }

    let isiPermintaan: unknown;
    try {
      isiPermintaan = await permintaan.json();
    } catch {
      return responsGagal("Format data permintaan harus berupa JSON valid.", 400);
    }

    const hasilValidasi = skemaVerifikasiDonasi.safeParse(isiPermintaan);
    if (!hasilValidasi.success) {
      return responsGagal(
        "Status verifikasi tidak valid.",
        400,
        hasilValidasi.error.flatten().fieldErrors
      );
    }

    const donasiAda = await prisma.donasi.findUnique({
      where: { id: idDonasi },
      select: { id: true },
    });

    if (!donasiAda) {
      return responsGagal("Data donasi tidak ditemukan.", 404);
    }

    const statusBaru =
      hasilValidasi.data.status === "TERVERIFIKASI"
        ? StatusDonasi.TERVERIFIKASI
        : StatusDonasi.DITOLAK;

    const donasiDiperbarui = await prisma.donasi.update({
      where: { id: idDonasi },
      data: {
        status: statusBaru,
        diverifikasiPada:
          statusBaru === StatusDonasi.TERVERIFIKASI ? new Date() : null,
      },
    });

    const pesanSukses =
      statusBaru === StatusDonasi.TERVERIFIKASI
        ? "Donasi berhasil diverifikasi dan masuk ke total dana kampanye."
        : "Donasi berhasil ditandai sebagai ditolak.";

    return responsSukses(
      {
        donasi: {
          id: donasiDiperbarui.id,
          idKampanye: donasiDiperbarui.idKampanye,
          nominal: Number(donasiDiperbarui.nominal),
          status: donasiDiperbarui.status,
          diverifikasiPada:
            donasiDiperbarui.diverifikasiPada?.toISOString() ?? null,
        },
      },
      pesanSukses,
      200
    );
  } catch (galat) {
    console.error("Galat pada PATCH /api/donasi/[id]/verifikasi:", galat);
    return responsGagal(
      "Terjadi kesalahan pada server saat memverifikasi donasi.",
      500
    );
  }
}
