"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Leaf, Thermometer, Zap } from "lucide-react";
import { defaultPricing, type PricingConfig } from "@/lib/pricing/config";
import { uAfterAdding } from "@/lib/pricing/engine";
import type { HeatSource } from "@/lib/bbr/codes";

const HEAT: Record<HeatSource, string> = { fjernvarme: "Fjernvarme", naturgas: "Naturgas", olie: "Olie", el: "Elvarme", varmepumpe: "Varmepumpe", biobraendsel: "Træpiller" };
const kr = (n: number) => `${Math.round(n).toLocaleString("da-DK")} kr.`;

/** Besparelsesberegner med gennemsigtige forudsætninger (U-værdier × areal × graddage). */
export function SavingsCalculator() {
  const [cfg, setCfg] = useState<PricingConfig>(defaultPricing);
  const [wallArea, setWallArea] = useState(100);
  const [wallState, setWallState] = useState<"uisoleret" | "delvist" | "ingen">("delvist");
  const [atticArea, setAtticArea] = useState(120);
  const [atticMm, setAtticMm] = useState(100);
  const [targetMm, setTargetMm] = useState(300);
  const [heat, setHeat] = useState<HeatSource>("fjernvarme");
  const [price, setPrice] = useState<number | null>(null);

  useEffect(() => {
    fetch("/api/pricing").then((r) => r.json()).then((j) => j.config && setCfg(j.config)).catch(() => {});
  }, []);

  const r = useMemo(() => {
    const e = cfg.energy;
    const hours = (e.degreeDays * 24) / 1000;
    const uWallBefore = wallState === "uisoleret" ? e.uWall.uninsulatedCavity : wallState === "delvist" ? e.uWall.partlyInsulatedCavity : 0;
    const wallKwh = wallState === "ingen" ? 0 : Math.max(0, uWallBefore - e.uWall.afterCavity) * wallArea * hours;
    // loft: konstruktion uden isolering ≈ U 2,0; læg eksisterende og ny isolering til
    const uBare = 2.0;
    const uBefore = atticMm > 0 ? uAfterAdding(cfg, uBare, atticMm) : uBare;
    const uAfter = uAfterAdding(cfg, uBare, Math.max(targetMm, atticMm));
    const atticKwh = Math.max(0, uBefore - uAfter) * atticArea * hours;
    const kwh = wallKwh + atticKwh;
    const p = price ?? e.heatPrice[heat];
    return { wallKwh, atticKwh, kwh, kr: kwh * p, co2: (kwh * e.co2PerKwh) / 1000, p };
  }, [cfg, wallArea, wallState, atticArea, atticMm, targetMm, heat, price]);

  return (
    <div className="grid gap-6 lg:grid-cols-[1.3fr_1fr]">
      <div className="card grid gap-5 p-6 md:grid-cols-2 md:p-8">
        <div>
          <label className="label" htmlFor="s-wall">Hulmur – areal (m²)</label>
          <input id="s-wall" type="number" min={0} className="input" value={wallArea} onChange={(e) => setWallArea(Number(e.target.value) || 0)} />
        </div>
        <div>
          <label className="label" htmlFor="s-wstate">Hulmurens tilstand i dag</label>
          <select id="s-wstate" className="input" value={wallState} onChange={(e) => setWallState(e.target.value as typeof wallState)}>
            <option value="uisoleret">Uisoleret (typisk før 1960)</option>
            <option value="delvist">Delvist isoleret (1960–1979)</option>
            <option value="ingen">Ingen hulmursisolering ønskes</option>
          </select>
        </div>
        <div>
          <label className="label" htmlFor="s-attic">Loft – areal (m²)</label>
          <input id="s-attic" type="number" min={0} className="input" value={atticArea} onChange={(e) => setAtticArea(Number(e.target.value) || 0)} />
        </div>
        <div>
          <label className="label" htmlFor="s-amm">Isolering på loftet i dag (mm)</label>
          <select id="s-amm" className="input" value={atticMm} onChange={(e) => setAtticMm(Number(e.target.value))}>
            {[0, 50, 100, 150, 200, 250].map((v) => <option key={v} value={v}>{v} mm</option>)}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="s-tmm">Samlet loftisolering efter (mm)</label>
          <select id="s-tmm" className="input" value={targetMm} onChange={(e) => setTargetMm(Number(e.target.value))}>
            {[200, 250, 300, 350, 400].map((v) => <option key={v} value={v}>{v} mm</option>)}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="s-heat">Varmekilde</label>
          <select id="s-heat" className="input" value={heat} onChange={(e) => { setHeat(e.target.value as HeatSource); setPrice(null); }}>
            {(Object.keys(HEAT) as HeatSource[]).map((k) => <option key={k} value={k}>{HEAT[k]}</option>)}
          </select>
        </div>
        <div className="md:col-span-2">
          <label className="label" htmlFor="s-price">Din varmepris (kr. pr. kWh leveret varme)</label>
          <input id="s-price" type="number" step="0.05" min={0} className="input" value={(price ?? cfg.energy.heatPrice[heat]).toFixed(2)} onChange={(e) => setPrice(Number(e.target.value) || 0)} />
          <p className="mt-1 text-xs text-stone-700/75">Standardværdien er et vejledende gennemsnit. Find din egen pris på varmeregningen.</p>
        </div>
      </div>
      <div className="rounded-3xl bg-forest-800 p-6 text-white md:p-8">
        <p className="text-sm font-semibold uppercase tracking-wider text-forest-200">Din estimerede besparelse</p>
        <p className="mt-3 font-display text-5xl">{kr(r.kr)}</p>
        <p className="text-white/70">om året</p>
        <ul className="mt-6 space-y-3 text-[15px]">
          <li className="flex items-center gap-3"><Zap size={18} className="text-clay-500" /> {Math.round(r.kwh).toLocaleString("da-DK")} kWh mindre varmeforbrug</li>
          <li className="flex items-center gap-3"><Thermometer size={18} className="text-clay-500" /> Hulmur: {Math.round(r.wallKwh).toLocaleString("da-DK")} kWh · Loft: {Math.round(r.atticKwh).toLocaleString("da-DK")} kWh</li>
          <li className="flex items-center gap-3"><Leaf size={18} className="text-clay-500" /> ca. {Math.round(r.co2).toLocaleString("da-DK")} kg CO₂ mindre pr. år</li>
        </ul>
        <p className="mt-6 text-xs text-white/60">Forudsætninger: {cfg.energy.degreeDays.toLocaleString("da-DK")} graddage (normalår), U-værdier som angivet i tabellen ovenfor, λ = {cfg.thickness.lambda} W/mK. Det faktiske forbrug afhænger af vaner og vejr.</p>
        <Link href="/prisberegner" className="btn-primary mt-6 w-full">Se pris for dit hus <ArrowRight size={17} /></Link>
      </div>
    </div>
  );
}
