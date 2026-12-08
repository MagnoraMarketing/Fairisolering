import { Star, Trash2 } from "lucide-react";
import { prisma } from "@/lib/db";
import { toggleReview, deleteReview } from "./actions";
import { ReviewForm } from "./ReviewForm";

export default async function Reviews() {
  const reviews = await prisma.review.findMany({ orderBy: { reviewDate: "desc" } });
  return (
    <div className="max-w-5xl">
      <h1 className="font-sans text-2xl font-semibold text-forest-900">Anmeldelser</h1>
      <p className="mt-2 max-w-3xl text-stone-700">Forsiden viser kun anmeldelser, der er markeret som verificerede, har et link til kilden og er publiceret. Sektionen skjules helt, hvis der ingen er. Gengiv altid anmeldelser ordret, og udvælg dem ikke kun blandt de bedste (forbrugerombudsmandens retningslinjer).</p>
      <h2 className="mt-8 font-sans text-lg font-semibold text-forest-900">Tilføj anmeldelse</h2>
      <div className="mt-3"><ReviewForm /></div>
      <h2 className="mt-10 font-sans text-lg font-semibold text-forest-900">Alle anmeldelser ({reviews.length})</h2>
      <div className="card mt-3 divide-y divide-forest-900/5">
        {reviews.length === 0 && <p className="p-5 text-stone-700">Ingen anmeldelser endnu.</p>}
        {reviews.map((r) => (
          <div key={r.id} className="flex flex-wrap items-start justify-between gap-4 p-4">
            <div className="max-w-2xl">
              <p className="flex items-center gap-1 text-clay-600">{Array.from({ length: r.rating }, (_, i) => <Star key={i} size={14} fill="currentColor" />)}</p>
              <p className="mt-1 text-sm">“{r.text}”</p>
              <p className="mt-1 text-xs text-stone-700">{r.author}{r.city ? `, ${r.city}` : ""} · {r.source} · {r.reviewDate.toLocaleDateString("da-DK")}{r.sourceUrl ? "" : " · mangler kilde-link"}</p>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <form action={toggleReview.bind(null, r.id, "verified")}><button className={`rounded-full px-3 py-1 text-xs font-medium ${r.verified ? "bg-forest-100 text-forest-800" : "bg-sand-200 text-stone-700"}`}>{r.verified ? "Verificeret" : "Ikke verificeret"}</button></form>
              <form action={toggleReview.bind(null, r.id, "published")}><button disabled={!r.verified || !r.sourceUrl} className={`rounded-full px-3 py-1 text-xs font-medium disabled:opacity-40 ${r.published ? "bg-forest-800 text-white" : "bg-sand-200 text-stone-700"}`}>{r.published ? "Vises på sitet" : "Skjult"}</button></form>
              <form action={deleteReview.bind(null, r.id)}><button aria-label="Slet" className="p-1 text-red-700"><Trash2 size={15} /></button></form>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
