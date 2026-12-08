import Link from "next/link";
import { ArrowRight, Phone } from "lucide-react";
import { phoneHref, site } from "@/config/site";

export function CtaBanner({ title, text, button = "Beregn din pris", href = "/prisberegner" }: { title: string; text: string; button?: string; href?: string }) {
  const tel = phoneHref();
  return (
    <section className="container-x py-16 md:py-24">
      <div className="relative overflow-hidden rounded-[2rem] bg-forest-800 px-6 py-12 text-white md:px-14 md:py-16">
        <div aria-hidden className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-forest-600/50 blur-2xl" />
        <div aria-hidden className="absolute -bottom-32 left-1/3 h-72 w-72 rounded-full bg-clay-600/25 blur-3xl" />
        <div className="relative grid items-center gap-8 md:grid-cols-[1.4fr_1fr]">
          <div>
            <h2 className="text-3xl leading-tight md:text-[2.6rem]">{title}</h2>
            <p className="mt-4 max-w-xl text-lg text-white/75">{text}</p>
          </div>
          <div className="flex flex-col gap-3 md:items-end">
            <Link href={href} className="btn-primary w-full md:w-auto">{button} <ArrowRight size={18} /></Link>
            {tel && <a href={tel} className="btn w-full border border-white/25 text-white hover:bg-white/10 md:w-auto"><Phone size={18} /> Ring {site.phone}</a>}
          </div>
        </div>
      </div>
    </section>
  );
}
