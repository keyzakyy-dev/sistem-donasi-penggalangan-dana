import { ambilSesiPengguna } from "@/lib/autentikasi";
import { NavbarKlien } from "@/components/tata-letak/NavbarKlien";

/**
 * Komponen Server Navbar yang membaca sesi pengguna secara aman di server.
 */
export async function Navbar() {
  const sesi = await ambilSesiPengguna();
  return <NavbarKlien sesi={sesi} />;
}
