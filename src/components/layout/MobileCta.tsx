"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Calculator, Phone } from "lucide-react";
import { phoneHref } from "@/config/site";
import { track } from "@/lib/track";

/** Sticky CTA-bjælke på mobil – vises efter lidt scroll, skjules på beregner- og tak-siden. */
export function MobileCta() {
  const pathname = usePathname();
  const [show, setShow] = useState(false);
  useEffect(() => {
    const on = () => setShow(window.scrollY > 420);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  if (pathname.startsWith("/prisberegner") || pathname.startsWith("/tak") || pathname.startsWith("/admin")) return null;
  const tel = phoneHref();
  return (
    <div
      className={`fixed inset-x-0 bottom-0 z-40 border-t border-forest-900/10 bg-white/95 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-lg transition-transform duration-300 md:hidden ${show ? "translate-y-0" : "translate-y-full"}`}
    >
      <div className="flex gap-2.5">
        {tel && (
          <a href={tel} onClick={() => track("phone_click", { location: "sticky_mobile" })} className="btn-ghost !px-4" aria-label="Ring til os">
            <Phone size={18} />
          </a>
        )}
        <Link href="/prisberegner" onClick={() => track("cta_click", { location: "sticky_mobile" })} className="btn-primary flex-1">
          <Calculator size={18} /> Beregn din pris
        </Link>
      </div>
    </div>
  );
}
