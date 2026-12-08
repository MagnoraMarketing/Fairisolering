import Link from "next/link";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";

export default function NotFound() {
  return (
    <>
      <Header />
      <main className="container-x py-24 text-center">
        <p className="eyebrow justify-center">404</p>
        <h1 className="mt-3 text-4xl text-forest-900 md:text-5xl">Siden findes ikke</h1>
        <p className="mt-4 text-stone-700">Den side, du leder efter, er flyttet eller findes ikke længere.</p>
        <div className="mt-8 flex justify-center gap-3">
          <Link href="/" className="btn-dark">Til forsiden</Link>
          <Link href="/prisberegner" className="btn-primary">Beregn din pris</Link>
        </div>
      </main>
      <Footer />
    </>
  );
}
