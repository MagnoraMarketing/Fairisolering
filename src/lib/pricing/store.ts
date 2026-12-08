import "server-only";
import { prisma } from "@/lib/db";
import { defaultPricing, pricingSchema, type PricingConfig } from "./config";

function deepMerge<T>(base: T, over: unknown): T {
  if (Array.isArray(base) || typeof base !== "object" || base === null) return (over ?? base) as T;
  const out: Record<string, unknown> = { ...(base as Record<string, unknown>) };
  if (over && typeof over === "object" && !Array.isArray(over)) {
    for (const [k, v] of Object.entries(over)) {
      out[k] = k in out ? deepMerge(out[k], v) : v;
    }
  }
  return out as T;
}

/** Henter aktuel prismodel (database → fallback til standardværdier). */
export async function getPricing(): Promise<{ config: PricingConfig; version: number }> {
  try {
    const row = await prisma.pricingConfig.findUnique({ where: { id: "default" } });
    if (row) {
      const parsed = pricingSchema.safeParse(deepMerge(defaultPricing, row.data));
      if (parsed.success) return { config: parsed.data, version: row.version };
      console.error("[pricing] ugyldig konfiguration i databasen – bruger standard", parsed.error.issues.slice(0, 3));
    }
  } catch (e) {
    console.error("[pricing] database utilgængelig – bruger standard", e instanceof Error ? e.message : e);
  }
  return { config: defaultPricing, version: 0 };
}

export async function savePricing(config: PricingConfig, by?: string) {
  const data = pricingSchema.parse(config);
  return prisma.pricingConfig.upsert({
    where: { id: "default" },
    create: { id: "default", data, updatedBy: by },
    update: { data, version: { increment: 1 }, updatedBy: by },
  });
}
