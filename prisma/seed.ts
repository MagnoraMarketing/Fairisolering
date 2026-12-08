/* Seed: standard-prismodel + startartikler. Overskriver ikke eksisterende data. Kør: npm run db:seed */
import { PrismaClient } from "@prisma/client";
import fs from "node:fs";
import path from "node:path";
import { defaultPricing } from "../src/lib/pricing/config";
import { parseBlogFile } from "../src/lib/blog-files";

const prisma = new PrismaClient();

function parse(file: string) {
  const r = parseBlogFile(fs.readFileSync(file, "utf8"));
  if (!r) throw new Error(`Mangler frontmatter: ${file}`);
  return r;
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
