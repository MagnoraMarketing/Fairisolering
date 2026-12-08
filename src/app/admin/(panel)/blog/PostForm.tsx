"use client";
import { useActionState } from "react";
import { Loader2, Save } from "lucide-react";
import type { PostFormState } from "./actions";

type PostLike = {
  title: string; slug: string; excerpt: string; content: string; category: string;
  metaTitle: string | null; metaDescription: string | null; coverImage: string | null; coverAlt: string | null;
  published: boolean; publishedAt: string | null; faq: { q: string; a: string }[];
};

export function PostForm({ action, post, categories }: { action: (s: PostFormState, f: FormData) => Promise<PostFormState>; post?: PostLike; categories: string[] }) {
  const [state, formAction, pending] = useActionState(action, undefined);
  return (
    <form action={formAction} className="grid gap-5 lg:grid-cols-[1fr_320px]">
      <div className="card space-y-4 p-5">
        <div><label className="label" htmlFor="title">Titel (H1)</label><input id="title" name="title" required className="input" defaultValue={post?.title} /></div>
        <div><label className="label" htmlFor="excerpt">Uddrag (vises i oversigter)</label><textarea id="excerpt" name="excerpt" rows={2} required className="input" defaultValue={post?.excerpt} /></div>
        <div>
          <label className="label" htmlFor="content">Indhold (Markdown: ## Overskrift, **fed**, - punkt, [link](/side))</label>
          <textarea id="content" name="content" rows={24} required className="input font-mono text-sm" defaultValue={post?.content} />
        </div>
        <div>
          <label className="label" htmlFor="faq">FAQ (giver FAQ-schema). Spørgsmål på første linje, svar herunder – tom linje mellem hvert spørgsmål.</label>
          <textarea id="faq" name="faq" rows={8} className="input text-sm" defaultValue={post?.faq.map((f) => `${f.q}\n${f.a}`).join("\n\n")} />
        </div>
      </div>
      <aside className="space-y-5">
        <div className="card space-y-4 p-5">
          <label className="flex items-center gap-2.5 text-sm font-semibold text-forest-900"><input type="checkbox" name="published" defaultChecked={post?.published} className="h-4 w-4 accent-forest-700" /> Publiceret</label>
          <div><label className="label" htmlFor="publishedAt">Publiceringsdato</label><input id="publishedAt" name="publishedAt" type="date" className="input" defaultValue={post?.publishedAt ?? ""} /></div>
          <div>
            <label className="label" htmlFor="category">Kategori</label>
            <select id="category" name="category" className="input" defaultValue={post?.category ?? categories[0]}>{categories.map((c) => <option key={c}>{c}</option>)}</select>
          </div>
          <div><label className="label" htmlFor="slug">URL (/viden/…) – tom = ud fra titel</label><input id="slug" name="slug" className="input" defaultValue={post?.slug} /></div>
          {state?.error && <p role="alert" className="text-sm font-medium text-red-700">{state.error}</p>}
          <button disabled={pending} className="btn-dark w-full">{pending ? <Loader2 size={17} className="animate-spin" /> : <Save size={17} />} Gem artikel</button>
        </div>
        <div className="card space-y-4 p-5">
          <p className="text-sm font-semibold text-forest-900">SEO</p>
          <div><label className="label" htmlFor="metaTitle">Meta-titel (maks. 60–70 tegn)</label><input id="metaTitle" name="metaTitle" maxLength={70} className="input" defaultValue={post?.metaTitle ?? ""} /></div>
          <div><label className="label" htmlFor="metaDescription">Meta-beskrivelse (maks. 155–170 tegn)</label><textarea id="metaDescription" name="metaDescription" maxLength={170} rows={3} className="input" defaultValue={post?.metaDescription ?? ""} /></div>
          <div><label className="label" htmlFor="coverImage">Coverbillede (URL eller /images/…)</label><input id="coverImage" name="coverImage" className="input" defaultValue={post?.coverImage ?? ""} /></div>
          <div><label className="label" htmlFor="coverAlt">Alt-tekst til billede</label><input id="coverAlt" name="coverAlt" className="input" defaultValue={post?.coverAlt ?? ""} /></div>
        </div>
      </aside>
    </form>
  );
}
