import Link from "next/link";
import { Plus } from "lucide-react";
import { prisma } from "@/lib/db";

export default async function BlogAdmin({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  const { saved } = await searchParams;
  const posts = await prisma.post.findMany({ orderBy: [{ published: "asc" }, { publishedAt: "desc" }] });
  return (
    <div className="max-w-5xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-sans text-2xl font-semibold text-forest-900">Blog / videnscenter</h1>
        <Link href="/admin/blog/ny" className="btn-dark !py-2 text-sm"><Plus size={16} /> Ny artikel</Link>
      </div>
      {saved && <p role="status" className="mt-4 rounded-xl bg-forest-100 px-4 py-3 text-sm text-forest-800">Artiklen er gemt.</p>}
      <div className="card mt-5 divide-y divide-forest-900/5">
        {posts.map((p) => (
          <div key={p.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
            <div>
              <Link href={`/admin/blog/${p.id}`} className="font-semibold text-forest-900 hover:underline">{p.title}</Link>
              <p className="text-sm text-stone-700">{p.category} · /viden/{p.slug}</p>
            </div>
            <div className="flex items-center gap-3 text-sm">
              <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${p.published ? "bg-forest-100 text-forest-800" : "bg-sand-200 text-stone-700"}`}>{p.published ? `Publiceret ${p.publishedAt?.toLocaleDateString("da-DK") ?? ""}` : "Kladde"}</span>
              {p.published && <Link href={`/viden/${p.slug}`} target="_blank" className="text-forest-600 hover:underline">Vis</Link>}
            </div>
          </div>
        ))}
        {posts.length === 0 && <p className="p-5 text-stone-700">Ingen artikler endnu. Kør <code>npm run db:seed</code> for at indlæse de 9 startartikler.</p>}
      </div>
    </div>
  );
}
