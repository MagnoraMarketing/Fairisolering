import { Plus } from "lucide-react";

export type FaqItem = { q: string; a: string };

export function Faq({ items, className = "" }: { items: FaqItem[]; className?: string }) {
  return (
    <div className={`divide-y divide-forest-900/10 rounded-3xl border border-forest-900/[0.06] bg-white shadow-soft ${className}`}>
      {items.map((it) => (
        <details key={it.q} className="group px-6 py-5 md:px-8">
          <summary className="flex cursor-pointer items-start justify-between gap-6 text-left text-[17px] font-semibold text-forest-900">
            <span>{it.q}</span>
            <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full bg-forest-50 text-forest-700 transition group-open:rotate-45 group-open:bg-forest-800 group-open:text-white">
              <Plus size={16} />
            </span>
          </summary>
          <p className="mt-3 max-w-3xl leading-relaxed text-stone-700">{it.a}</p>
        </details>
      ))}
    </div>
  );
}

export function faqSchema(items: FaqItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((i) => ({ "@type": "Question", name: i.q, acceptedAnswer: { "@type": "Answer", text: i.a } })),
  };
}
