import { PrismaClient } from "@prisma/client";

const globalUntukPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

/**
 * Singleton Prisma Client untuk mencegah kebocoran koneksi MySQL
 * saat hot-reload pada mode pengembangan Next.js.
 */
export const prisma =
  globalUntukPrisma.prisma ??
  new PrismaClient({
    log:
      process.env.NODE_ENV === "development"
        ? ["error", "warn"]
        : ["error"],
  });

if (process.env.NODE_ENV !== "production") {
  globalUntukPrisma.prisma = prisma;
}
