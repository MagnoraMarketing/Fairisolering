import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Calculator as CalcIcon, Clock } from "lucide-react";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { CtaBanner } from "@/components/ui/CtaBanner";
import { JsonLd } from "@/components/ui/JsonLd";
import { Faq, faqSchema, type FaqItem } from "@/components/ui/Faq";
import { categorySlug, getPost, getPublishedPosts } from "@/lib/blog";
import { headings, md, readingTime } from "@/lib/markdown";
import { site } from "@/config/site";

export const revalidate = 300;

export async function generateStaticParams() {
  return (await getPublishedPosts()).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const p = await getPost((await params).slug);
  if (!p) return {};
  return {
    title: { absolute: p.metaTitle || `${p.title} | ${site.name}` },
    description: p.metaDescription || p.excerpt,
    alternates: { canonical: `/viden/${p.slug}` },
    openGraph: { type: "article", title: p.title, description: p.excerpt, publishedTime: p.publishedAt?.toISOString(), modifiedTime: p.updatedAt.toISOString() },
  };
}

const slugify = (s: string) => s.toLowerCase().replace(/æ/g, "ae").replace(/ø/g, "oe").replace(/å/g, "aa").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const p = await getPost((await params).slug);
  if (!p) notFound();
  const html = md(p.content).replace(/<h2>(.*?)<\/h2>/g, (_, t) => `<h2 id="${slugify(t.replace(/<[^>]+>/g, ""))}">${t}</h2>`);
  const toc = headings(p.content);
  const related = (await getPublishedPosts(p.category)).filter((x) => x.slug !== p.slug).slice(0, 3);
  const faq = (p.faq as FaqItem[] | null) ?? [];
  const cat = { name: p.category, href: `/viden/kategori/${categorySlug(p.category)}` };

  return (
    <>
      <article>
        <header className="bg-cream">
          <div className="container-x max-w-4xl py-12 md:py-16">
            <Breadcrumbs items={[{ name: "Viden", href: "/viden" }, cat, { name: p.title, href: `/viden/${p.slug}` }]} />
            <Link href={cat.href} className="chip mt-6">{p.category}</Link>
            <h1 className="mt-4 text-4xl leading-tight text-forest-900 md:text-5xl">{p.title}</h1>
            <p className="mt-4 text-lg text-stone-700">{p.excerpt}</p>
            <p className="mt-5 flex flex-wrap items-center gap-4 text-sm text-stone-700/80">
              <span>{site.name}</span>
              {p.publishedAt && <time dateTime={p.publishedAt.toISOString()}>{p.publishedAt.toLocaleDateString("da-DK", { day: "numeric", month: "long", year: "numeric" })}</time>}
              <span className="inline-flex items-center gap-1"><Clock size={14} /> {readingTime(p.content)} min.</span>
            </p>
          </div>
        </header>
        <div className="container-x grid max-w-6xl gap-12 py-12 md:py-16 lg:grid-cols-[1fr_280px]">
          <div className="prose-fair max-w-3xl" dangerouslySetInnerHTML={{ __html: html }} />
          <aside className="space-y-5 lg:sticky lg:top-24 lg:self-start">
            {toc.length > 2 && (
              <nav aria-label="Indhold" className="card p-5">
                <p className="text-sm font-semibold uppercase tracking-wider text-forest-600">Indhold</p>
                <ol className="mt-3 space-y-2 text-[15px]">
                  {toc.map((h) => <li key={h}><a href={`#${slugify(h)}`} className="text-forest-900 hover:underline">{h}</a></li>)}
                </ol>
              </nav>
            )}
            <div className="rounded-3xl bg-forest-800 p-6 text-white">
              <p className="font-display text-xl">Hvad koster det for dit hus?</p>
              <p className="mt-2 text-sm text-white/75">Beregn en vejledende pris ud fra BBR – inkl. håndværkerfradrag.</p>
              <Link href="/prisberegner" className="btn-primary mt-4 w-full"><CalcIcon size={17} /> Beregn din pris</Link>
            </div>
          </aside>
        </div>
        {faq.length > 0 && (
          <section className="container-x max-w-4xl pb-12">
            <h2 className="mb-6 text-3xl text-forest-900">Ofte stillede spørgsmål</h2>
            <Faq items={faq} />
            <JsonLd data={faqSchema(faq)} />
          </section>
        )}
      </article>
      {related.length > 0 && (
        <section className="container-x pb-8">
          <h2 className="text-2xl text-forest-900">Læs også</h2>
          <div className="mt-6 grid gap-5 md:grid-cols-3">
            {related.map((r) => (
              <Link key={r.slug} href={`/viden/${r.slug}`} className="card p-6 transition hover:-translate-y-1">
                <p className="font-display text-xl text-forest-900">{r.title}</p>
                <p className="mt-2 line-clamp-2 text-sm text-stone-700">{r.excerpt}</p>
              </Link>
            ))}
          </div>
        </section>
      )}
      <CtaBanner title="Få et uforpligtende tilbud" text="Start med adressen – så ser du pris, fradrag og besparelse med det samme." />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Article",
          headline: p.title,
          description: p.excerpt,
          datePublished: p.publishedAt?.toISOString(),
          dateModified: p.updatedAt.toISOString(),
          author: { "@type": "Organization", name: site.name, url: site.url },
          publisher: { "@id": `${site.url}/#organization` },
          mainEntityOfPage: `${site.url}/viden/${p.slug}`,
          inLanguage: "da-DK",
        }}
      />
    </>
  );
}
