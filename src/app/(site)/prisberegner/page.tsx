import type { Metadata } from "next";
import { Calculator } from "@/components/calculator/Calculator";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";

export const metadata: Metadata = {
  title: { absolute: "Prisberegner – beregn prisen på isolering ud fra din adresse" },
  description: "Beregn en vejledende pris på hulmursisolering, loftisolering og efterisolering ud fra BBR-data om din bolig – inkl. håndværkerfradrag og besparelse.",
  alternates: { canonical: "/prisberegner" },
};

export default function Page() {
  return (
    <section className="bg-cream">
      <div className="container-x py-10 md:py-14">
        <Breadcrumbs items={[{ name: "Prisberegner", href: "/prisberegner" }]} />
        <h1 className="mt-5 max-w-3xl text-4xl leading-tight text-forest-900 md:text-5xl">Beregn din isoleringspris</h1>
        <p className="mt-3 max-w-2xl text-lg text-stone-700">Indtast adressen – vi henter boligens oplysninger fra BBR og beregner et vejledende prisinterval, dit håndværkerfradrag og din forventede besparelse.</p>
        <div className="mt-10">
          <Calculator sourcePath="/prisberegner" />
        </div>
      </div>
    </section>
  );
}
