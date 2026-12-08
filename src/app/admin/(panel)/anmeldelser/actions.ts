"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/admin";

const schema = z.object({
  author: z.string().trim().min(2).max(80),
  city: z.string().trim().max(60).optional(),
  rating: z.coerce.number().int().min(1).max(5),
  text: z.string().trim().min(10).max(1500),
  source: z.string().trim().min(2).max(40),
  sourceUrl: z.string().trim().url().optional(),
  reviewDate: z.coerce.date(),
});

export async function addReview(_: unknown, form: FormData): Promise<{ error?: string; ok?: boolean }> {
  await requireAdmin();
  const g = (k: string) => { const v = String(form.get(k) ?? "").trim(); return v || undefined; };
  const p = schema.safeParse({ author: g("author"), city: g("city"), rating: g("rating"), text: g("text"), source: g("source"), sourceUrl: g("sourceUrl"), reviewDate: g("reviewDate") });
  if (!p.success) return { error: `${p.error.issues[0].path.join(".")}: ${p.error.issues[0].message}` };
  await prisma.review.create({ data: { ...p.data, verified: form.get("verified") === "on", published: false } });
  revalidatePath("/admin/anmeldelser");
  return { ok: true };
}

export async function toggleReview(id: string, field: "verified" | "published") {
  await requireAdmin();
  const r = await prisma.review.findUnique({ where: { id } });
  if (!r) return;
  // Kun verificerede anmeldelser med kilde-link må vises på sitet (markedsføringsloven)
  if (field === "published" && !r.published && (!r.verified || !r.sourceUrl)) return;
  await prisma.review.update({ where: { id }, data: field === "verified" ? { verified: !r.verified, published: r.verified ? false : r.published } : { published: !r.published } });
  revalidatePath("/admin/anmeldelser");
  revalidatePath("/");
}

export async function deleteReview(id: string) {
  await requireAdmin();
  await prisma.review.delete({ where: { id } });
  revalidatePath("/admin/anmeldelser");
  revalidatePath("/");
}
