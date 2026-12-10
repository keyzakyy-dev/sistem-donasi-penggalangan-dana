import { NextResponse } from "next/server";

export interface ResponsApiSukses<T> {
  sukses: true;
  pesan: string;
  data: T;
}

export interface ResponsApiGagal {
  sukses: false;
  pesan: string;
  galat?: Record<string, string[] | undefined>;
}

/**
 * Mengembalikan respons JSON standar ketika permintaan berhasil.
 */
export function responsSukses<T>(
  data: T,
  pesan = "Permintaan berhasil diproses.",
  status = 200
) {
  return NextResponse.json<ResponsApiSukses<T>>(
    {
      sukses: true,
      pesan,
      data,
    },
    { status }
  );
}

/**
 * Mengembalikan respons JSON standar ketika terjadi kegagalan.
 */
export function responsGagal(
  pesan: string,
  status = 400,
  galat?: Record<string, string[] | undefined>
) {
  const isi: ResponsApiGagal = {
    sukses: false,
    pesan,
  };
  if (galat) {
    isi.galat = galat;
  }
  return NextResponse.json<ResponsApiGagal>(isi, { status });
}
