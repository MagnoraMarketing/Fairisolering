import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Trash2 } from "lucide-react";
import { prisma } from "@/lib/db";
import { CATEGORIES } from "@/lib/blog";
import { savePost, deletePost } from "../actions";
import { PostForm } from "../PostForm";

export default async function EditPost({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const isNew = id === "ny";
  const p = isNew ? null : await prisma.post.findUnique({ where: { id } });
  if (!isNew && !p) notFound();
  const post = p
    ? { ...p, publishedAt: p.publishedAt ? p.publishedAt.toISOString().slice(0, 10) : null, faq: Array.isArray(p.faq) ? (p.faq as { q: string; a: string }[]) : [] }
    : undefined;
  return (
    <div className="max-w-6xl">
      <Link href="/admin/blog" className="inline-flex items-center gap-1.5 text-sm text-stone-700 hover:text-forest-900"><ArrowLeft size={15} /> Alle artikler</Link>
      <h1 className="mb-5 mt-3 font-sans text-2xl font-semibold text-forest-900">{isNew ? "Ny artikel" : "Redigér artikel"}</h1>
      <PostForm action={savePost.bind(null, p?.id ?? null)} post={post} categories={CATEGORIES.map((c) => c.name)} />
      {p && (
        <form action={deletePost.bind(null, p.id)} className="mt-6">
          <button className="inline-flex items-center gap-2 text-sm font-semibold text-red-700 hover:underline"><Trash2 size={15} /> Slet artikel</button>
        </form>
      )}
    </div>
  );
}
