"use client";
/** Konverteringsmåling – skubber events til dataLayer (GTM/GA4). Ingen persondata sendes med. */
type Params = Record<string, string | number | boolean | undefined>;

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

export function track(event: string, params: Params = {}) {
  if (typeof window === "undefined") return;
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ event, ...params });
  if (event === "generate_lead") {
    const conv = process.env.NEXT_PUBLIC_GOOGLE_ADS_CONVERSION;
    if (conv && window.gtag) window.gtag("event", "conversion", { send_to: conv, value: params.value, currency: "DKK" });
  }
}
