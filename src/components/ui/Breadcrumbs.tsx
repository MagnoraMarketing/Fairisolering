import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { JsonLd } from "./JsonLd";
import { site } from "@/config/site";

export type Crumb = { name: string; href: string };

export function Breadcrumbs({ items, light = false }: { items: Crumb[]; light?: boolean }) {
  const all = [{ name: "Forside", href: "/" }, ...items];
  return (
    <>
      <nav aria-label="Brødkrumme" className={`flex flex-wrap items-center gap-1.5 text-sm ${light ? "text-white/70" : "text-stone-700/70"}`}>
        {all.map((c, i) => (
          <span key={c.href} className="inline-flex items-center gap-1.5">
            {i > 0 && <ChevronRight size={14} className="opacity-50" />}
            {i < all.length - 1 ? (
              <Link href={c.href} className="hover:underline">{c.name}</Link>
            ) : (
              <span aria-current="page" className={light ? "text-white" : "text-forest-900"}>{c.name}</span>
            )}
          </span>
        ))}
      </nav>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: all.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, item: `${site.url}${c.href === "/" ? "" : c.href}` })),
        }}
      />
    </>
  );
}
