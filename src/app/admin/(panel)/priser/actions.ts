"use server";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/admin";
import { pricingSchema, defaultPricing } from "@/lib/pricing/config";
import { savePricing } from "@/lib/pricing/store";

export async function savePricingAction(json: string): Promise<{ ok: boolean; error?: string; version?: number }> {
  await requireAdmin();
  let raw: unknown;
  try { raw = JSON.parse(json); } catch { return { ok: false, error: "Ugyldige data" }; }
  const parsed = pricingSchema.safeParse(raw);
  if (!parsed.success) {
    const i = parsed.error.issues[0];
    return { ok: false, error: `Ugyldig værdi ved ${i.path.join(" › ")}: ${i.message}` };
  }
  const row = await savePricing(parsed.data, "admin");
  revalidatePath("/", "layout");
  return { ok: true, version: row.version };
}

export async function resetPricingAction() {
  await requireAdmin();
  const row = await savePricing(defaultPricing, "admin (nulstillet)");
  revalidatePath("/", "layout");
  return { ok: true, version: row.version };
}
