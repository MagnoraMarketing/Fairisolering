import { PrismaClient } from "@prisma/client";

const g = globalThis as unknown as { prisma?: PrismaClient };

export const prisma = g.prisma ?? new PrismaClient({ log: ["error"] });
if (process.env.NODE_ENV !== "production") g.prisma = prisma;

/** Simpel database-cache til eksterne API-opslag (sparer kvote). Fejler stille. */
export async function cached<T>(key: string, ttlSeconds: number, fn: () => Promise<T>, shouldCache: (v: T) => boolean = () => true): Promise<T> {
  try {
    const hit = await prisma.apiCache.findUnique({ where: { key } });
    if (hit && hit.expiresAt > new Date()) return hit.value as T;
  } catch {
    /* database ikke tilgængelig – fortsæt uden cache */
  }
  const value = await fn();
  if (shouldCache(value)) {
    try {
      const expiresAt = new Date(Date.now() + ttlSeconds * 1000);
      await prisma.apiCache.upsert({
        where: { key },
        create: { key, value: value as object, expiresAt },
        update: { value: value as object, expiresAt },
      });
    } catch {
      /* ignorer */
    }
  }
  return value;
}
