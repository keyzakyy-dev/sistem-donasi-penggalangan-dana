import { dirname } from "path";
import { fileURLToPath } from "url";
import { FlatCompat } from "@eslint/eslintrc";

const namaFile = fileURLToPath(import.meta.url);
const direktori = dirname(namaFile);

const kompatibilitas = new FlatCompat({
  baseDirectory: direktori,
});

const konfigurasiEslint = [
  ...kompatibilitas.extends("next/core-web-vitals", "next/typescript"),
  {
    ignores: [
      ".next/**",
      "out/**",
      "build/**",
      "next-env.d.ts",
      "node_modules/**",
    ],
  },
];

export default konfigurasiEslint;
