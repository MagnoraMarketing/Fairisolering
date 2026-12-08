"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/admin";
import { CATEGORIES, categorySlug } from "@/lib/blog";

const slugify = (s: string) =>
  s.toLowerCase().replace(/æ/g, "ae").replace(/ø/g, "oe").replace(/å/g, "aa").normalize("NFKD").replace(/[^\w\s-]/g, "").trim().replace(/[\s_]+/g, "-").replace(/-+/g, "-").slice(0, 90);

const schema = z.object({
  title: z.string().trim().min(5, "Titel mangler").max(160),
  slug: z.string().trim().max(90).optional(),
  excerpt: z.string().trim().min(20, "Uddrag skal være mindst 20 tegn").max(400),
  content: z.string().min(50, "Indholdet er for kort"),
  category: z.enum(CATEGORIES.map((c) => c.name) as [string, ...string[]]),
  metaTitle: z.string().trim().max(70).optional(),
  metaDescription: z.string().trim().max(170).optional(),
  coverImage: z.string().trim().max(500).optional(),
  coverAlt: z.string().trim().max(200).optional(),
  published: z.boolean(),
  publishedAt: z.string().optional(),
  faq: z.string().optional(),
});

export type PostFormState = { error?: string } | undefined;

export async function savePost(id: string | null, _prev: PostFormState, form: FormData): Promise<PostFormState> {
  await requireAdmin();
  const get = (k: string) => { const v = form.get(k); return v == null || v === "" ? undefined : String(v); };
  const parsed = schema.safeParse({
    title: get("title"), slug: get("slug"), excerpt: get("excerpt"), content: get("content") ?? "", category: get("category"),
    metaTitle: get("metaTitle"), metaDescription: get("metaDescription"), coverImage: get("coverImage"), coverAlt: get("coverAlt"),
    published: form.get("published") === "on", publishedAt: get("publishedAt"), faq: get("faq"),
  });
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const d = parsed.data;

  // FAQ: én pr. blok – "Spørgsmål?" på første linje, svar på de næste, blokke adskilt af tom linje
  const faq = d.faq
    ? d.faq.split(/\n\s*\n/).map((b) => b.trim()).filter(Boolean).map((b) => { const [q, ...a] = b.split("\n"); return { q: q.trim(), a: a.join(" ").trim() }; }).filter((x) => x.q && x.a)
    : [];
  const slug = slugify(d.slug || d.title);
  if (!slug) return { error: "Ugyldig URL (slug)" };
  const clash = await prisma.post.findUnique({ where: { slug } });
  if (clash && clash.id !== id) return { error: `URL'en /viden/${slug} er allerede i brug` };

  const data = {
    title: d.title, slug, excerpt: d.excerpt, content: d.content, category: d.category,
    metaTitle: d.metaTitle ?? null, metaDescription: d.metaDescription ?? null, coverImage: d.coverImage ?? null, coverAlt: d.coverAlt ?? null,
    published: d.published,
    publishedAt: d.publishedAt ? new Date(d.publishedAt) : d.published ? new Date() : null,
    faq: faq.length ? faq : undefined,
  };
  const old = id ? await prisma.post.findUnique({ where: { id } }) : null;
  const saved = id ? await prisma.post.update({ where: { id }, data }) : await prisma.post.create({ data });

  revalidatePath("/viden", "layout");
  revalidatePath(`/viden/${saved.slug}`);
  if (old && old.slug !== saved.slug) revalidatePath(`/viden/${old.slug}`);
  revalidatePath(`/viden/kategori/${categorySlug(saved.category)}`);
  revalidatePath("/sitemap.xml");
  revalidatePath("/");
  redirect(`/admin/blog?saved=${saved.id}`);
}

export async function deletePost(id: string) {
  await requireAdmin();
  const p = await prisma.post.delete({ where: { id } });
  revalidatePath("/viden", "layout");
  revalidatePath(`/viden/${p.slug}`);
  revalidatePath("/");
  redirect("/admin/blog");
}
