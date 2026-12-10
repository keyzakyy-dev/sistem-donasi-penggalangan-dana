import { redirect } from "next/navigation";
import { StatusDonasi } from "@prisma/client";
import { SidebarAdmin } from "@/components/tata-letak/SidebarAdmin";
import { ambilSesiPengguna } from "@/lib/autentikasi";
import { prisma } from "@/lib/prisma";

/**
 * Layout workspace khusus area Admin dengan pemeriksaan sesi dan peran di server
 * sebagai lapisan otorisasi tambahan selain middleware.ts.
 */
export default async function TataLetakAdmin({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const sesi = await ambilSesiPengguna();

  if (!sesi) {
    redirect("/masuk?tujuan=/admin");
  }

  if (sesi.peran !== "ADMIN") {
    redirect("/?pesan=akses-ditolak");
  }

  const jumlahMenunggu = await prisma.donasi.count({
    where: { status: StatusDonasi.MENUNGGU_VERIFIKASI },
  });

  return (
    <div className="min-h-screen bg-[#f8fafc]">
      <SidebarAdmin sesi={sesi} jumlahMenunggu={jumlahMenunggu} />
      <div className="lg:pl-64">
        <main className="mx-auto w-full max-w-6xl px-4 py-7 sm:px-8 sm:py-9">
          {children}
        </main>
      </div>
    </div>
  );
}
