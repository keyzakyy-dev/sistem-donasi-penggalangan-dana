import fs from "fs/promises";
import { NextRequest, NextResponse } from "next/server";
import { responsGagal } from "@/lib/respons";
import {
  ambilMimeDariNamaFile,
  validasiNamaFileAman,
} from "@/lib/unggahan";

interface KonteksRuteUnggahan {
  params: Promise<{ namaFile: string }>;
}

/**
 * GET /api/unggahan/[namaFile]
 * Menyajikan file gambar sampul dari folder uploads/ secara aman
 * dengan perlindungan path traversal dan dukungan mode produksi VPS.
 */
export async function GET(
  _permintaan: NextRequest,
  konteks: KonteksRuteUnggahan
) {
  try {
    const { namaFile } = await konteks.params;
    const jalurAman = validasiNamaFileAman(namaFile);

    if (!jalurAman) {
      return responsGagal("Nama file unggahan tidak valid.", 400);
    }

    let isiBerkas: Buffer;
    try {
      isiBerkas = await fs.readFile(jalurAman);
    } catch {
      return responsGagal("File gambar tidak ditemukan.", 404);
    }

    const tipeMime = ambilMimeDariNamaFile(namaFile);

    return new NextResponse(new Uint8Array(isiBerkas), {
      status: 200,
      headers: {
        "Content-Type": tipeMime,
        "Content-Length": String(isiBerkas.length),
        "X-Content-Type-Options": "nosniff",
        "Cache-Control":
          process.env.NODE_ENV === "development"
            ? "no-cache"
            : "public, max-age=3600",
      },
    });
  } catch (galat) {
    console.error("Galat pada GET /api/unggahan/[namaFile]:", galat);
    return responsGagal(
      "Terjadi kesalahan pada server saat mengambil file gambar.",
      500
    );
  }
}
