import fs from "node:fs";
import path from "node:path";
import type { Post } from "@prisma/client";

/** Startartikler fra content/blog/*.md – bruges til seed og som fallback, når databasen ikke er tilgængelig. */
export function parseBlogFile(raw: string) {
  const m = raw.replace(/\r\n/g, "\n").match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!m) return null;
  const meta: Record<string, string> = {};
  for (const line of m[1].split("\n")) {
    const i = line.indexOf(":");
    if (i > 0) meta[line.slice(0, i).trim()] = line.slice(i + 1).trim();
  }
  return { meta, content: m[2].trim() };
}

export function readBlogFiles(): Post[] {
  const dir = path.join(process.cwd(), "content", "blog");
  let files: string[] = [];
  try {
    files = fs.readdirSync(dir).filter((x) => x.endsWith(".md")).sort();
  } catch {
    return [];
  }
  return files.flatMap((f) => {
    const parsed = parseBlogFile(fs.readFileSync(path.join(dir, f), "utf8"));
    if (!parsed?.meta.slug) return [];
    const { meta, content } = parsed;
    const date = new Date(meta.publishedAt || "2026-01-01");
    return [{
      id: `file:${meta.slug}`, slug: meta.slug, title: meta.title, excerpt: meta.excerpt, content, category: meta.category,
      metaTitle: meta.metaTitle ?? null, metaDescription: meta.metaDescription ?? null, coverImage: null, coverAlt: null,
      published: true, publishedAt: date, createdAt: date, updatedAt: date, faq: null,
    } satisfies Post];
  });
}
