"use client";
import { useState, useTransition } from "react";
import { Loader2, RotateCcw, Save } from "lucide-react";
import type { PricingConfig } from "@/lib/pricing/config";
import { savePricingAction, resetPricingAction } from "./actions";

/** Danske etiketter til felterne i prismodellen */
const L: Record<string, string> = {
  services: "Ydelser (kr. inkl. moms)", hulmur: "Hulmursisolering", loft: "Loftisolering", efterisolering: "Efterisolering",
  label: "Navn", enabled: "Aktiv", materialPerM2: "Materiale pr. m²", laborPerM2: "Arbejdsløn pr. m²", minPrice: "Minimumspris", startFee: "Opstartsgebyr pr. opgave",
  thickness: "Pris ud fra ønsket tykkelse (mm)", pricePerM2Per100mm: "Pris pr. m² pr. 100 mm", laborSharePct: "Arbejdslønsandel (%) – til fradrag", minMm: "Min. tykkelse (mm)", maxMm: "Maks. tykkelse (mm)", defaultMm: "Standardtykkelse (mm)", lambda: "Lambda-værdi (W/mK)",
  surcharges: "Tillæg", oldHouseBeforeYear: "Ældre hus: opført før år", oldHousePct: "Tillæg ældre hus (%)", perExtraFloorPct: "Tillæg pr. ekstra etage (%)", unknownWallRangePct: "Ekstra interval ved ukendt væg (%)", utilizedAtticPct: "Tillæg udnyttet tagetage (%)",
  discounts: "Rabatter", comboPct: "Kombirabat ved flere ydelser (%)", campaignPct: "Kampagnerabat (%)", campaignLabel: "Kampagnetekst",
  range: "Prisinterval", lowPct: "Nedre grænse (%)", highPct: "Øvre grænse (%)", roundTo: "Afrund til nærmeste (kr.)",
  geometry: "Geometri (arealberegning)", wallHeightPerFloor: "Vægghøjde pr. etage (m)", openingsPct: "Vinduer/døre (% af facade)", aspectRatio: "Forhold længde/bredde", exteriorWallShare: "Andel udvendige vægge (0–1)",
  parcelhus: "Parcelhus", raekkehus: "Rækkehus", dobbelthus: "Dobbelthus", etagebolig: "Etagebolig", sommerhus: "Sommerhus", stuehus: "Stuehus", andet: "Andet",
  fradrag: "Håndværkerfradrag", year: "År", maxPerAdult: "Maks. fradrag pr. voksen (kr.)", taxValuePct: "Skatteværdi (%)",
  energy: "Energi og besparelse", degreeDays: "Graddage (normalår)", heatPrice: "Varmepris (kr. pr. kWh)", fjernvarme: "Fjernvarme", naturgas: "Naturgas", olie: "Olie", el: "El", varmepumpe: "Varmepumpe", biobraendsel: "Biobrændsel",
  uWall: "U-værdier væg (W/m²K)", uninsulatedCavity: "Uisoleret hulmur", partlyInsulatedCavity: "Delvist isoleret hulmur", afterCavity: "Efter hulmursisolering", solidWall: "Massiv væg", afterExternal: "Efter udvendig efterisolering",
  uAtticAfter: "U-værdi loft efter (W/m²K)", uAtticByEra: "Loft U-værdi efter byggeår", toYear: "Til og med år", u: "U-værdi", co2PerKwh: "CO₂ (g pr. kWh)",
  disclaimer: "Forbehold (vises under prisen)",
};

type Path = (string | number)[];
function setIn<T>(obj: T, path: Path, value: unknown): T {
  if (path.length === 0) return value as T;
  const [k, ...rest] = path;
  const copy = (Array.isArray(obj) ? [...obj] : { ...(obj as object) }) as Record<string | number, unknown>;
  copy[k] = setIn(copy[k], rest, value);
  return copy as T;
}

function Field({ name, value, path, onChange }: { name: string; value: unknown; path: Path; onChange: (p: Path, v: unknown) => void }) {
  const id = path.join(".");
  if (typeof value === "boolean")
    return (
      <label className="flex items-center gap-2.5 py-1 text-sm font-medium text-forest-900">
        <input type="checkbox" checked={value} onChange={(e) => onChange(path, e.target.checked)} className="h-4 w-4 accent-forest-700" /> {L[name] ?? name}
      </label>
    );
  if (typeof value === "number")
    return (
      <div>
        <label htmlFor={id} className="label !text-xs">{L[name] ?? name}</label>
        <input id={id} type="number" step="any" className="input !py-2" value={Number.isFinite(value) ? value : ""} onChange={(e) => onChange(path, e.target.value === "" ? NaN : Number(e.target.value))} />
      </div>
    );
  if (typeof value === "string")
    return (
      <div className={value.length > 60 ? "sm:col-span-2 lg:col-span-3" : ""}>
        <label htmlFor={id} className="label !text-xs">{L[name] ?? name}</label>
        {value.length > 60 ? <textarea id={id} rows={3} className="input" value={value} onChange={(e) => onChange(path, e.target.value)} /> : <input id={id} className="input !py-2" value={value} onChange={(e) => onChange(path, e.target.value)} />}
      </div>
    );
  if (Array.isArray(value))
    return (
      <fieldset className="rounded-xl border border-forest-900/10 p-4 sm:col-span-2 lg:col-span-3">
        <legend className="px-1 text-sm font-semibold text-forest-900">{L[name] ?? name}</legend>
        <div className="space-y-2">
          {value.map((row, i) => (
            <div key={i} className="grid grid-cols-2 gap-3">
              {Object.entries(row as object).map(([k, v]) => <Field key={k} name={k} value={v} path={[...path, i, k]} onChange={onChange} />)}
            </div>
          ))}
        </div>
      </fieldset>
    );
  if (value && typeof value === "object")
    return (
      <fieldset className="rounded-xl border border-forest-900/10 p-4 sm:col-span-2 lg:col-span-3">
        <legend className="px-1 text-sm font-semibold text-forest-900">{L[name] ?? name}</legend>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {Object.entries(value).map(([k, v]) => <Field key={k} name={k} value={v} path={[...path, k]} onChange={onChange} />)}
        </div>
      </fieldset>
    );
  return null;
}

export function PricingEditor({ initial, version }: { initial: PricingConfig; version: number }) {
  const [cfg, setCfg] = useState(initial);
  const [v, setV] = useState(version);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, start] = useTransition();
  const onChange = (p: Path, val: unknown) => { setCfg((c) => setIn(c, p, val)); setMsg(null); };

  return (
    <div>
      <div className="space-y-5">
        {Object.entries(cfg).map(([k, val]) => (
          <section key={k} className="card p-5">
            <h2 className="mb-4 font-sans text-lg font-semibold text-forest-900">{L[k] ?? k}</h2>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {val && typeof val === "object" && !Array.isArray(val)
                ? Object.entries(val).map(([kk, vv]) => <Field key={kk} name={kk} value={vv} path={[k, kk]} onChange={onChange} />)
                : <Field name={k} value={val} path={[k]} onChange={onChange} />}
            </div>
          </section>
        ))}
      </div>
      <div className="sticky bottom-0 mt-6 flex flex-wrap items-center gap-3 border-t border-forest-900/10 bg-sand-50/95 py-4 backdrop-blur">
        <button disabled={pending} className="btn-dark" onClick={() => start(async () => {
          const r = await savePricingAction(JSON.stringify(cfg));
          if (r.ok) { setV(r.version ?? v); setMsg({ ok: true, text: `Gemt – prismodel version ${r.version}. Beregneren bruger de nye priser med det samme.` }); }
          else setMsg({ ok: false, text: r.error ?? "Kunne ikke gemme" });
        })}>{pending ? <Loader2 size={17} className="animate-spin" /> : <Save size={17} />} Gem priser</button>
        <button disabled={pending} className="btn-ghost" onClick={() => {
          if (!confirm("Nulstil alle prisparametre til standardværdierne?")) return;
          start(async () => { const r = await resetPricingAction(); setV(r.version); window.location.reload(); });
        }}><RotateCcw size={16} /> Nulstil til standard</button>
        <span className="text-sm text-stone-700">Aktuel version: {v}</span>
        {msg && <span role="status" className={`text-sm font-medium ${msg.ok ? "text-forest-700" : "text-red-700"}`}>{msg.text}</span>}
      </div>
    </div>
  );
}
