import Link from "next/link";
import { ArrowRight, Clock } from "lucide-react";
import { CATEGORIES, categorySlug } from "@/lib/blog";
import { readingTime } from "@/lib/markdown";

type P = { slug: string; title: string; excerpt: string; category: string; publishedAt: Date | null; content: string };

export function CategoryNav({ active }: { active?: string }) {
  return (
    <nav aria-label="Kategorier" className="flex flex-wrap gap-2">
      <Link href="/viden" className={`rounded-full px-4 py-2 text-sm font-medium transition ${!active ? "bg-forest-800 text-white" : "bg-white text-forest-900 ring-1 ring-forest-900/10 hover:bg-forest-50"}`}>Alle</Link>
      {CATEGORIES.map((c) => (
        <Link key={c.slug} href={`/viden/kategori/${c.slug}`} className={`rounded-full px-4 py-2 text-sm font-medium transition ${active === c.slug ? "bg-forest-800 text-white" : "bg-white text-forest-900 ring-1 ring-forest-900/10 hover:bg-forest-50"}`}>{c.name}</Link>
      ))}
    </nav>
  );
}

export function BlogGrid({ posts }: { posts: P[] }) {
  if (!posts.length) return <p className="text-stone-700">Der er endnu ingen artikler i denne kategori.</p>;
  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {posts.map((p, i) => (
        <article key={p.slug} className={`card group flex flex-col p-7 transition hover:-translate-y-1 ${i === 0 ? "md:col-span-2 lg:col-span-2" : ""}`}>
          <Link href={`/viden/kategori/${categorySlug(p.category)}`} className="chip w-fit">{p.category}</Link>
          <h2 className={`mt-4 text-forest-900 ${i === 0 ? "text-3xl md:text-4xl" : "text-2xl"}`}>
            <Link href={`/viden/${p.slug}`} className="after:absolute after:inset-0 relative">{p.title}</Link>
          </h2>
          <p className="mt-3 flex-1 text-stone-700">{p.excerpt}</p>
          <div className="mt-6 flex items-center justify-between text-sm text-stone-700/80">
            <span className="inline-flex items-center gap-1.5"><Clock size={14} /> {readingTime(p.content)} min. læsning</span>
            <span className="inline-flex items-center gap-1 font-semibold text-forest-700">Læs <ArrowRight size={15} className="transition group-hover:translate-x-1" /></span>
          </div>
        </article>
      ))}
    </div>
  );
}
