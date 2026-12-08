/* Seed: standard-prismodel + startartikler. Overskriver ikke eksisterende data. Kør: npm run db:seed */
import { PrismaClient } from "@prisma/client";
import fs from "node:fs";
import path from "node:path";
import { defaultPricing } from "../src/lib/pricing/config";

const prisma = new PrismaClient();

function parse(file: string) {
  const raw = fs.readFileSync(file, "utf8");
  const m = raw.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!m) throw new Error(`Mangler frontmatter: ${file}`);
  const meta: Record<string, string> = {};
  for (const line of m[1].split("\n")) {
    const i = line.indexOf(":");
    if (i > 0) meta[line.slice(0, i).trim()] = line.slice(i + 1).trim();
  }
  return { meta, content: m[2].trim() };
}

async function main() {
  await prisma.pricingConfig.upsert({ where: { id: "default" }, create: { id: "default", data: defaultPricing, updatedBy: "seed" }, update: {} });

  const dir = path.join(__dirname, "..", "content", "blog");
  for (const f of fs.readdirSync(dir).filter((x) => x.endsWith(".md")).sort()) {
    const { meta, content } = parse(path.join(dir, f));
    const exists = await prisma.post.findUnique({ where: { slug: meta.slug } });
    if (exists) continue;
    await prisma.post.create({
      data: {
        slug: meta.slug,
        title: meta.title,
        excerpt: meta.excerpt,
        category: meta.category,
        metaTitle: meta.metaTitle,
        metaDescription: meta.metaDescription,
        content,
        published: true,
        publishedAt: new Date(meta.publishedAt),
      },
    });
    console.log("Oprettet artikel:", meta.slug);
  }
}

main().finally(() => prisma.$disconnect());
