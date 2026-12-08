import "server-only";
import { prisma } from "@/lib/db";
import { readBlogFiles } from "@/lib/blog-files";

export const CATEGORIES = [
  { slug: "priser-og-oekonomi", name: "Priser & økonomi" },
  { slug: "hulmur", name: "Hulmur" },
  { slug: "fradrag-og-tilskud", name: "Fradrag & tilskud" },
  { slug: "gode-raad", name: "Gode råd" },
] as const;

export const categorySlug = (name: string) => CATEGORIES.find((c) => c.name === name)?.slug ?? name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
export const categoryBySlug = (slug: string) => CATEGORIES.find((c) => c.slug === slug);

export async function getPublishedPosts(category?: string) {
  try {
    return await prisma.post.findMany({
      where: { published: true, publishedAt: { lte: new Date() }, ...(category ? { category } : {}) },
      orderBy: { publishedAt: "desc" },
      select: { slug: true, title: true, excerpt: true, category: true, publishedAt: true, updatedAt: true, coverImage: true, coverAlt: true, content: true },
    });
  } catch {
    // Ingen database (fx første deploy): vis startartiklerne fra content/blog
    const now = new Date();
    return readBlogFiles()
      .filter((p) => p.publishedAt! <= now && (!category || p.category === category))
      .sort((a, b) => b.publishedAt!.getTime() - a.publishedAt!.getTime());
  }
}

export async function getPost(slug: string) {
  try {
    return await prisma.post.findFirst({ where: { slug, published: true } });
  } catch {
    return readBlogFiles().find((p) => p.slug === slug) ?? null;
  }
}
