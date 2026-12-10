import { NextRequest, NextResponse } from "next/server";
import { NAMA_COOKIE_SESI, verifikasiTokenSesi } from "@/lib/jwt";

/**
 * Membuat URL redirect internal dengan tetap mempertahankan origin permintaan
 * agar kompatibel baik di localhost maupun di balik Cloudflare Tunnel.
 */
function buatUrlRedirect(
  permintaan: NextRequest,
  jalurTujuan: string,
  parameterQuery?: Record<string, string>
): URL {
  const url = permintaan.nextUrl.clone();
  url.pathname = jalurTujuan;
  url.search = "";
  if (parameterQuery) {
    for (const [kunci, nilai] of Object.entries(parameterQuery)) {
      url.searchParams.set(kunci, nilai);
    }
  }
  return url;
}

export async function middleware(permintaan: NextRequest) {
  const { pathname } = permintaan.nextUrl;
  const token = permintaan.cookies.get(NAMA_COOKIE_SESI)?.value;
  const sesi = token ? await verifikasiTokenSesi(token) : null;

  const adalahRuteAdmin =
    pathname === "/admin" || pathname.startsWith("/admin/");
  const adalahRuteDonaturPrivat =
    pathname === "/donasi-saya" ||
    pathname.startsWith("/donasi-saya/") ||
    /^\/kampanye\/[^/]+\/donasi(\/|$)/.test(pathname);
  const adalahRuteTamu = pathname === "/masuk" || pathname === "/daftar";

  // 1. Proteksi rute Admin (hanya peran ADMIN)
  if (adalahRuteAdmin) {
    if (!sesi) {
      return NextResponse.redirect(
        buatUrlRedirect(permintaan, "/masuk", { tujuan: pathname })
      );
    }
    if (sesi.peran !== "ADMIN") {
      return NextResponse.redirect(
        buatUrlRedirect(permintaan, "/", { pesan: "akses-ditolak" })
      );
    }
    return NextResponse.next();
  }

  // 2. Proteksi rute Donatur privat (wajib masuk)
  if (adalahRuteDonaturPrivat) {
    if (!sesi) {
      return NextResponse.redirect(
        buatUrlRedirect(permintaan, "/masuk", { tujuan: pathname })
      );
    }
    return NextResponse.next();
  }

  // 3. Rute tamu (/masuk dan /daftar): arahkan pengguna yang sudah masuk
  if (adalahRuteTamu && sesi) {
    const tujuanAwal = sesi.peran === "ADMIN" ? "/admin" : "/";
    return NextResponse.redirect(buatUrlRedirect(permintaan, tujuanAwal));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/admin",
    "/admin/:path*",
    "/donasi-saya",
    "/donasi-saya/:path*",
    "/kampanye/:id/donasi",
    "/kampanye/:id/donasi/pembayaran",
    "/masuk",
    "/daftar",
  ],
};
