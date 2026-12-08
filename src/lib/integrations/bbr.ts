import "server-only";
import { cached } from "@/lib/db";
import {
  HEATING_CODES,
  HEATING_MEDIUM_CODES,
  ROOF_CODES,
  USAGE_CODES,
  WALL_MATERIAL_CODES,
  heatSourceFromBbr,
  housingCategory,
  isResidential,
  label,
} from "@/lib/bbr/codes";
import type { BbrLookupResult, BuildingData } from "@/lib/bbr/types";
import { parseWktPoint, utm32ToWgs84 } from "@/lib/geo";

/**
 * Henter BBR-bygningsdata for et husnummer (DAR-id = DAWA adgangsadresse-id).
 * Primær kilde: DanskAdresseAPI (/v1/bbr/bygninger). Fallback: Datafordeleren BBR GraphQL v3.
 * Der opdigtes aldrig data: felter som ikke findes i BBR returneres som null, og kunden udfylder dem.
 */

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const TIMEOUT = 8000;
const CACHE_TTL = 60 * 60 * 24 * 30; // 30 dage – BBR ændrer sig sjældent

const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? v : typeof v === "string" && v.trim() !== "" && !isNaN(Number(v)) ? Number(v) : null);
const str = (v: unknown) => (v === null || v === undefined || v === "" ? null : String(v));
const validYear = (y: number | null) => (y && y > 1600 && y <= new Date().getFullYear() + 1 ? y : null);

function finalize(b: Omit<BuildingData, "category" | "residential" | "usageText" | "wallMaterialText" | "roofText" | "heatingText" | "heatingMediumText" | "heatSource">): BuildingData {
  return {
    ...b,
    category: housingCategory(b.usageCode),
    residential: isResidential(b.usageCode),
    usageText: label(USAGE_CODES, b.usageCode),
    wallMaterialText: label(WALL_MATERIAL_CODES, b.wallMaterialCode),
    roofText: label(ROOF_CODES, b.roofCode),
    heatingText: label(HEATING_CODES, b.heatingCode),
    heatingMediumText: label(HEATING_MEDIUM_CODES, b.heatingMediumCode),
    heatSource: heatSourceFromBbr(b.heatingCode, b.heatingMediumCode),
  };
}

function pickPrimary(list: BuildingData[], preferId?: string): { primary?: BuildingData; others: BuildingData[] } {
  if (!list.length) return { others: [] };
  const residential = list.filter((b) => b.residential);
  const pool = residential.length ? residential : list;
  const primary =
    pool.find((b) => b.buildingId === preferId) ??
    [...pool].sort((a, b) => (b.livingArea ?? b.totalArea ?? 0) - (a.livingArea ?? a.totalArea ?? 0))[0];
  return { primary, others: list.filter((b) => b !== primary) };
}

// ─── DanskAdresseAPI ───────────────────────────────────────────

interface DaaCompact {
  bygning_id: string;
  samlet_bygningsareal: number | null;
  samlet_boligareal: number | null;
  opfoerelsesaar: number | null;
  antal_etager: number | null;
  tagdaekning_kode: string | null;
  varmeinstallation_kode: string | null;
  anvendelse_kode: string | null;
  status: string | null;
  aktiv: boolean;
  kobling: "dar" | "husnummer";
  bygningsnummer: number | null;
}

interface DaaEtage {
  etagebetegnelse?: string;
  tagetage_areal?: number | null;
  udnyttet_areal?: number | null;
  kaelder_areal?: number | null;
  samlet_etage_areal?: number | null;
  etagetype?: string;
  status?: string;
}

type DaaDetail = Record<string, unknown> & { etager?: DaaEtage[] };

class QuotaError extends Error {}

async function daaFetch<T>(path: string): Promise<T> {
  const key = process.env.DANSKADRESSEAPI_KEY!;
  const base = process.env.DANSKADRESSEAPI_URL || "https://api.danskadresseapi.dk";
  const res = await fetch(new URL(path, base), {
    headers: { Authorization: `Bearer ${key}`, Accept: "application/json" },
    signal: AbortSignal.timeout(TIMEOUT),
    cache: "no-store",
  });
  if (res.status === 429 || res.status === 402) throw new QuotaError(`DanskAdresseAPI kvote/rate limit (${res.status})`);
  if (!res.ok) throw new Error(`DanskAdresseAPI HTTP ${res.status}`);
  return res.json() as Promise<T>;
}

function fromDaaCompact(c: DaaCompact): BuildingData {
  return finalize({
    source: "danskadresseapi",
    fetchedAt: new Date().toISOString(),
    buildingId: c.bygning_id,
    buildingNumber: c.bygningsnummer,
    usageCode: c.anvendelse_kode,
    yearBuilt: validYear(c.opfoerelsesaar),
    floors: c.antal_etager,
    livingArea: c.samlet_boligareal,
    totalArea: c.samlet_bygningsareal,
    roofCode: c.tagdaekning_kode,
    heatingCode: c.varmeinstallation_kode,
  });
}

function fromDaaDetail(d: DaaDetail, compact?: DaaCompact): BuildingData {
  const etager = (d.etager ?? []).filter((e) => !e.status || e.status === "6" || e.status === "3");
  const attic = etager.reduce((s, e) => s + (num(e.udnyttet_areal) ?? num(e.tagetage_areal) ?? 0), 0);
  const basement = etager
    .filter((e) => e.etagebetegnelse === "kl" || e.etagetype === "2")
    .reduce((s, e) => s + (num(e.kaelder_areal) ?? num(e.samlet_etage_areal) ?? 0), 0);
  const utm = parseWktPoint(str(d.koordinat_wkt));
  const wgs = utm ? utm32ToWgs84(utm.x, utm.y) : undefined;
  return finalize({
    source: "danskadresseapi",
    fetchedAt: new Date().toISOString(),
    buildingId: String(d.id),
    buildingNumber: num(d.bygningsnummer) ?? compact?.bygningsnummer ?? null,
    usageCode: str(d.anvendelse) ?? compact?.anvendelse_kode ?? null,
    yearBuilt: validYear(num(d.opfoerelsesaar)),
    yearRebuilt: validYear(num(d.ombygningsaar)),
    floors: num(d.antal_etager),
    livingArea: num(d.samlet_boligareal),
    totalArea: num(d.samlet_bygningsareal),
    footprintArea: num(d.bebygget_areal),
    atticUtilizedArea: attic || null,
    basementArea: basement || null,
    wallMaterialCode: str(d.ydervaeggens_materiale),
    roofCode: str(d.tagdaekningsmateriale),
    heatingCode: str(d.varmeinstallation),
    heatingMediumCode: str(d.opvarmningsmiddel),
    exteriorInsulationArea: num(d.areal_af_udvendig_efterisolering),
    utmX: utm?.x,
    utmY: utm?.y,
    lat: wgs?.lat,
    lon: wgs?.lon,
  });
}

async function lookupDanskAdresseApi(id: string): Promise<BbrLookupResult> {
  const list = await daaFetch<DaaCompact[]>(`/v1/bbr/bygninger?adgangsadresseId=${id}&limit=20`);
  const active = list.filter((b) => b.aktiv !== false);
  if (!active.length) return { available: false, others: [], reason: "not_found", message: "BBR har ingen aktive bygninger registreret på adressen." };
  const compact = active.map(fromDaaCompact);
  const { primary } = pickPrimary(compact, active.find((b) => b.kobling === "dar" && isResidential(b.anvendelse_kode))?.bygning_id);
  if (!primary) return { available: false, others: [], reason: "not_found" };
  const detail = await daaFetch<DaaDetail>(`/v1/bbr/bygninger/${primary.buildingId}?include=etager`);
  const full = fromDaaDetail(detail, active.find((b) => b.bygning_id === primary.buildingId));
  return { available: true, primary: full, others: compact.filter((b) => b.buildingId !== primary.buildingId) };
}

// ─── Datafordeleren GraphQL (fallback) ─────────────────────────

const DF_FIELDS_FULL = `id_lokalId status byg021BygningensAnvendelse byg026Opfoerelsesaar byg027OmTilbygningsaar byg032YdervaeggensMateriale byg033Tagdaekningsmateriale byg038SamletBygningsareal byg039BygningensSamledeBoligAreal byg041BebyggetAreal byg054AntalEtager byg056Varmeinstallation byg057Opvarmningsmiddel`;
// Verificeret minimum (bruges hvis skemaet afviser et af de udvidede felter)
const DF_FIELDS_MIN = `id_lokalId status byg021BygningensAnvendelse byg026Opfoerelsesaar byg038SamletBygningsareal byg039BygningensSamledeBoligAreal byg056Varmeinstallation byg057Opvarmningsmiddel`;

async function dfQuery(id: string, fields: string) {
  const url = process.env.DATAFORDELER_BBR_URL || "https://graphql.datafordeler.dk/BBR/v3";
  const tid = new Date().toISOString();
  const query = `{ BBR_Bygning(first: 50, registreringstid: "${tid}", virkningstid: "${tid}", where: { husnummer: { eq: "${id}" } }) { nodes { ${fields} } } }`;
  const res = await fetch(`${url}?apiKey=${encodeURIComponent(process.env.DATAFORDELER_API_KEY!)}`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ query }),
    signal: AbortSignal.timeout(TIMEOUT),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Datafordeler HTTP ${res.status}`);
  const json = (await res.json()) as { data?: { BBR_Bygning?: { nodes: Record<string, unknown>[] } }; errors?: unknown[] };
  if (json.errors?.length) throw new Error("Datafordeler GraphQL-fejl");
  return json.data?.BBR_Bygning?.nodes ?? [];
}

async function lookupDatafordeler(id: string): Promise<BbrLookupResult> {
  let nodes: Record<string, unknown>[];
  try {
    nodes = await dfQuery(id, DF_FIELDS_FULL);
  } catch {
    nodes = await dfQuery(id, DF_FIELDS_MIN);
  }
  const seen = new Set<string>();
  const list = nodes
    .filter((n) => {
      const key = String(n.id_lokalId);
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .filter((n) => !n.status || ["3", "6"].includes(String(n.status)))
    .map((n) =>
      finalize({
        source: "datafordeler",
        fetchedAt: new Date().toISOString(),
        buildingId: String(n.id_lokalId),
        usageCode: str(n.byg021BygningensAnvendelse),
        yearBuilt: validYear(num(n.byg026Opfoerelsesaar)),
        yearRebuilt: validYear(num(n.byg027OmTilbygningsaar)),
        floors: num(n.byg054AntalEtager),
        livingArea: num(n.byg039BygningensSamledeBoligAreal),
        totalArea: num(n.byg038SamletBygningsareal),
        footprintArea: num(n.byg041BebyggetAreal),
        wallMaterialCode: str(n.byg032YdervaeggensMateriale),
        roofCode: str(n.byg033Tagdaekningsmateriale),
        heatingCode: str(n.byg056Varmeinstallation),
        heatingMediumCode: str(n.byg057Opvarmningsmiddel),
      }),
    );
  if (!list.length) return { available: false, others: [], reason: "not_found" };
  const { primary, others } = pickPrimary(list);
  return { available: !!primary, primary, others };
}

// ─── Offentlig funktion ────────────────────────────────────────

export function bbrConfigured() {
  return !!(process.env.DANSKADRESSEAPI_KEY || process.env.DATAFORDELER_API_KEY);
}

export async function lookupBbr(addressId: string): Promise<BbrLookupResult> {
  if (!UUID.test(addressId)) return { available: false, others: [], reason: "not_found", message: "Ugyldigt adresse-id" };
  if (!bbrConfigured()) return { available: false, others: [], reason: "not_configured" };

  return cached(
    `bbr:${addressId}`,
    CACHE_TTL,
    async () => {
      const providers: Array<() => Promise<BbrLookupResult>> = [];
      if (process.env.DANSKADRESSEAPI_KEY) providers.push(() => lookupDanskAdresseApi(addressId));
      if (process.env.DATAFORDELER_API_KEY) providers.push(() => lookupDatafordeler(addressId));
      let last: BbrLookupResult = { available: false, others: [], reason: "error" };
      for (const p of providers) {
        try {
          const r = await p();
          if (r.available) return r;
          last = r;
        } catch (e) {
          console.error("[bbr]", e instanceof Error ? e.message : e);
          last = { available: false, others: [], reason: e instanceof QuotaError ? "quota" : "error" };
        }
      }
      return last;
    },
    (r) => r.available || r.reason === "not_found",
  );
}
