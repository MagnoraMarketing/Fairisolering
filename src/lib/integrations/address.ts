import "server-only";
import type { AddressSuggestion } from "@/lib/bbr/types";

/**
 * Adresse-autocomplete.
 *  - "adressevaelger": Klimadatastyrelsens officielle afløser for DAWA (gratis, delt token).
 *  - "danskadresseapi": DAWA-kompatibel kommerciel tjeneste (bruger kvote på nøglen).
 * Den valgte kilde prøves først; den anden bruges automatisk som fallback.
 */

const TIMEOUT = 6000;

async function fetchJson(url: string, init?: RequestInit) {
  const res = await fetch(url, { ...init, signal: AbortSignal.timeout(TIMEOUT), cache: "no-store" });
  if (!res.ok) throw new Error(`HTTP ${res.status} fra ${new URL(url).host}`);
  return res.json();
}

interface AvFund {
  type: string;
  id: string;
  titel: string;
  vejnavn?: string;
  husnummer?: string;
  postnr?: string;
  postdistrikt?: string;
}

async function adressevaelger(q: string, limit: number): Promise<AddressSuggestion[]> {
  const base = process.env.ADRESSEVAELGER_URL || "https://adressevaelger.dk";
  const token = process.env.ADRESSEVAELGER_TOKEN || "adressevaelger123";
  const url = new URL("/husnumre/soeg", base);
  url.searchParams.set("tekst", q);
  url.searchParams.set("maksimum", String(limit));
  url.searchParams.set("token", token);
  const json = (await fetchJson(url.toString())) as { status: string; fund?: AvFund[]; beskrivelse?: string };
  if (json.status !== "ok") throw new Error(`Adressevælger: ${json.beskrivelse || json.status}`);
  return (json.fund ?? []).map((f) => {
    const m = f.titel.match(/,\s*(\d{4})\s+(.+)$/);
    const isAddress = f.type === "husnummer";
    return {
      id: f.id,
      type: isAddress ? "adresse" : "vej",
      text: f.titel,
      street: f.vejnavn,
      houseNumber: f.husnummer,
      postalCode: f.postnr ?? m?.[1],
      city: f.postdistrikt ?? m?.[2],
    } satisfies AddressSuggestion;
  });
}

interface DawaAc {
  type: string;
  tekst: string;
  forslagstekst?: string;
  data: { id?: string; vejnavn?: string; husnr?: string; postnr?: string; postnrnavn?: string; x?: number; y?: number; navn?: string };
}

async function danskAdresseApi(q: string, limit: number): Promise<AddressSuggestion[]> {
  const key = process.env.DANSKADRESSEAPI_KEY;
  if (!key) throw new Error("DANSKADRESSEAPI_KEY mangler");
  const base = process.env.DANSKADRESSEAPI_URL || "https://api.danskadresseapi.dk";
  const url = new URL("/dawa/autocomplete", base);
  url.searchParams.set("q", q);
  url.searchParams.set("per_side", String(limit));
  url.searchParams.set("fuzzy", "");
  const json = (await fetchJson(url.toString(), { headers: { Authorization: `Bearer ${key}` } })) as DawaAc[];
  return json
    .filter((r) => r.type === "adgangsadresse" || r.type === "adresse" || r.type === "vejnavn")
    .map((r) =>
      r.type === "vejnavn"
        ? { id: `vej:${r.tekst}`, type: "vej", text: r.tekst.trim() }
        : {
            id: r.data.id!,
            type: "adresse",
            text: r.forslagstekst || r.tekst.replace(", ,", ","),
            street: r.data.vejnavn,
            houseNumber: r.data.husnr,
            postalCode: r.data.postnr,
            city: r.data.postnrnavn,
            lon: r.data.x,
            lat: r.data.y,
          },
    );
}

export async function searchAddresses(q: string, limit = 8): Promise<AddressSuggestion[]> {
  const preferred = process.env.ADDRESS_AUTOCOMPLETE_PROVIDER === "danskadresseapi" ? "danskadresseapi" : "adressevaelger";
  const order = preferred === "danskadresseapi" ? [danskAdresseApi, adressevaelger] : [adressevaelger, danskAdresseApi];
  let lastError: unknown;
  for (const provider of order) {
    try {
      return await provider(q, limit);
    } catch (e) {
      lastError = e;
    }
  }
  throw lastError instanceof Error ? lastError : new Error("Adresseopslag fejlede");
}
