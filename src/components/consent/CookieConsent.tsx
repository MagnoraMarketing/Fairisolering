"use client";
import Link from "next/link";
import Script from "next/script";
import { useEffect, useState } from "react";
import { Cookie } from "lucide-react";

/**
 * GDPR-cookiebanner. Statistik- og marketingscripts indlæses FØRST efter aktivt samtykke.
 * Samtykket gemmes i 12 måneder og kan ændres via "Cookieindstillinger" (dispatch "fi:open-consent").
 */

type Consent = { statistics: boolean; marketing: boolean; ts: string; v: 1 };
const KEY = "fi_consent";
const MAX_AGE_DAYS = 365;

function read(): Consent | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const c = JSON.parse(raw) as Consent;
    if (Date.now() - new Date(c.ts).getTime() > MAX_AGE_DAYS * 864e5) return null;
    return c;
  } catch {
    return null;
  }
}

export function CookieConsent() {
  const [consent, setConsent] = useState<Consent | null>(null);
  const [open, setOpen] = useState(false);
  const [details, setDetails] = useState(false);
  const [stats, setStats] = useState(true);
  const [mkt, setMkt] = useState(false);

  useEffect(() => {
    const c = read();
    setConsent(c);
    if (!c) setOpen(true);
    const reopen = () => {
      const cur = read();
      setStats(cur?.statistics ?? true);
      setMkt(cur?.marketing ?? false);
      setDetails(true);
      setOpen(true);
    };
    window.addEventListener("fi:open-consent", reopen);
    return () => window.removeEventListener("fi:open-consent", reopen);
  }, []);

  function save(statistics: boolean, marketing: boolean) {
    const c: Consent = { statistics, marketing, ts: new Date().toISOString(), v: 1 };
    localStorage.setItem(KEY, JSON.stringify(c));
    setConsent(c);
    setOpen(false);
    if (window.gtag) {
      window.gtag("consent", "update", {
        analytics_storage: statistics ? "granted" : "denied",
        ad_storage: marketing ? "granted" : "denied",
        ad_user_data: marketing ? "granted" : "denied",
        ad_personalization: marketing ? "granted" : "denied",
      });
    }
  }

  const GA = process.env.NEXT_PUBLIC_GA_ID;
  const GTM = process.env.NEXT_PUBLIC_GTM_ID;
  const ADS = process.env.NEXT_PUBLIC_GOOGLE_ADS_CONVERSION?.split("/")[0];
  const load = consent && (consent.statistics || consent.marketing);

  return (
    <>
      {load && (GA || ADS) && !GTM && (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA || ADS}`} strategy="afterInteractive" />
          <Script id="gtag-init" strategy="afterInteractive">
            {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}window.gtag=gtag;
gtag('consent','default',{analytics_storage:'${consent.statistics ? "granted" : "denied"}',ad_storage:'${consent.marketing ? "granted" : "denied"}',ad_user_data:'${consent.marketing ? "granted" : "denied"}',ad_personalization:'${consent.marketing ? "granted" : "denied"}'});
gtag('js',new Date());${GA ? `gtag('config','${GA}',{anonymize_ip:true});` : ""}${ADS && consent.marketing ? `gtag('config','${ADS}');` : ""}`}
          </Script>
        </>
      )}
      {load && GTM && (
        <Script id="gtm" strategy="afterInteractive">
          {`window.dataLayer=window.dataLayer||[];window.dataLayer.push({event:'consent_ready',consent_statistics:${consent.statistics},consent_marketing:${consent.marketing}});
(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${GTM}');`}
        </Script>
      )}

      {open && (
        <div role="dialog" aria-modal="false" aria-labelledby="cookie-title" className="fixed inset-x-3 bottom-3 z-[60] mx-auto max-w-xl animate-fade-up rounded-3xl border border-forest-900/10 bg-white p-6 shadow-lift sm:inset-x-6 sm:bottom-6 md:left-6 md:right-auto">
          <div className="flex items-start gap-4">
            <span className="hidden h-10 w-10 shrink-0 place-items-center rounded-full bg-forest-50 text-forest-700 sm:grid"><Cookie size={20} /></span>
            <div>
              <h2 id="cookie-title" className="font-sans text-base font-semibold text-forest-900">Vi bruger cookies – med din tilladelse</h2>
              <p className="mt-1.5 text-sm leading-relaxed text-stone-700">
                Nødvendige cookies får siden til at virke. Med dit samtykke bruger vi også statistik til at forbedre siden og marketing til at måle vores annoncer. Læs mere i vores{" "}
                <Link href="/cookiepolitik" className="underline">cookiepolitik</Link>.
              </p>
            </div>
          </div>
          {details && (
            <div className="mt-4 space-y-3 rounded-2xl bg-sand-50 p-4 text-sm">
              <label className="flex items-center justify-between gap-4"><span><strong>Nødvendige</strong> – altid aktive</span><input type="checkbox" checked disabled className="h-4 w-4" /></label>
              <label className="flex items-center justify-between gap-4"><span><strong>Statistik</strong> – anonymiseret brug af siden</span><input type="checkbox" checked={stats} onChange={(e) => setStats(e.target.checked)} className="h-4 w-4 accent-forest-700" /></label>
              <label className="flex items-center justify-between gap-4"><span><strong>Marketing</strong> – måling af annoncer</span><input type="checkbox" checked={mkt} onChange={(e) => setMkt(e.target.checked)} className="h-4 w-4 accent-forest-700" /></label>
            </div>
          )}
          <div className="mt-5 flex flex-wrap gap-2">
            <button onClick={() => save(true, true)} className="btn-dark !py-2.5 !px-5 text-sm">Accepter alle</button>
            {details ? (
              <button onClick={() => save(stats, mkt)} className="btn-ghost !py-2.5 !px-5 text-sm">Gem valg</button>
            ) : (
              <button onClick={() => setDetails(true)} className="btn-ghost !py-2.5 !px-5 text-sm">Tilpas</button>
            )}
            <button onClick={() => save(false, false)} className="btn-ghost !py-2.5 !px-5 text-sm">Kun nødvendige</button>
          </div>
        </div>
      )}
    </>
  );
}

export function CookieSettingsLink({ className = "" }: { className?: string }) {
  return (
    <button type="button" className={className} onClick={() => window.dispatchEvent(new Event("fi:open-consent"))}>
      Cookieindstillinger
    </button>
  );
}
