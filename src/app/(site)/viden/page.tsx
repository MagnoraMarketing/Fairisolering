import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { BlogGrid, CategoryNav } from "@/components/BlogList";
import { CtaBanner } from "@/components/ui/CtaBanner";
import { getPublishedPosts } from "@/lib/blog";

export const revalidate = 300;
export const metadata: Metadata = {
  title: "Videnscenter – guides om isolering, priser og fradrag",
  description: "Grundige guides om hulmursisolering, loftisolering, priser, håndværkerfradrag og tilskud. Skrevet for at hjælpe danske boligejere med at træffe gode valg.",
  alternates: { canonical: "/viden" },
};

export default async function Page() {
  const posts = await getPublishedPosts();
  return (
    <>
      <section className="bg-cream">
        <div className="container-x py-12 md:py-16">
          <Breadcrumbs items={[{ name: "Viden", href: "/viden" }]} />
          <h1 className="mt-5 text-4xl text-forest-900 md:text-5xl">Videnscenter</h1>
          <p className="mt-3 max-w-2xl text-lg text-stone-700">Ærlige og grundige svar på det, boligejere spørger om, før de isolerer.</p>
          <div className="mt-8"><CategoryNav /></div>
        </div>
      </section>
      <section className="container-x py-12 md:py-16"><BlogGrid posts={posts} /></section>
      <CtaBanner title="Klar til at se, hvad det koster?" text="Prisberegneren bruger BBR-data om dit hus og viser pris, fradrag og besparelse." />
    </>
  );
}
