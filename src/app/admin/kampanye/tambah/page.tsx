import type { Metadata } from "next";
import { FormKampanye } from "@/components/kampanye/FormKampanye";

export const metadata: Metadata = {
  title: "Tambah Kampanye Baru",
};

export default function HalamanTambahKampanye() {
  return <FormKampanye mode="tambah" />;
}
