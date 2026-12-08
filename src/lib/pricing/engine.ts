import type { HeatSource, HousingCategory } from "@/lib/bbr/codes";
import type { PricingConfig, ServiceKey } from "./config";

/**
 * Prisberegning – ren funktion, bruges både i browseren (live-visning) og på serveren
 * (serveren genberegner altid ved indsendelse, så klientens tal aldrig stoles blindt på).
 */

export type WallType = "hulmur" | "massiv" | "trae" | "ukendt";

export interface CalcInput {
  services: ServiceKey[];
  wallType: WallType;
  category: HousingCategory;
  yearBuilt?: number | null;
  floors: number;
  footprintArea?: number | null;
  livingArea?: number | null;
  atticUtilized?: boolean;
  wallAreaOverride?: number | null;
  atticAreaOverride?: number | null;
  heatSource?: HeatSource | null;
  adults: number;
  /** Ønsket isoleringstykkelse i mm pr. ydelse – aktiverer tykkelsesbaseret pris (fx når BBR mangler data) */
  thicknessMm?: Partial<Record<ServiceKey, number | null>>;
}

export interface CalcLine {
  key: ServiceKey;
  label: string;
  eligible: boolean;
  areaM2: number;
  areaLabel: string;
  material: number;
  labor: number;
  surchargePct: number;
  /** Sat når prisen er beregnet ud fra ønsket tykkelse */
  thicknessMm?: number;
  pricePerM2: number;
  subtotal: number;
  low: number;
  high: number;
  note?: string;
  annualKwh: number;
}

export interface CalcResult {
  lines: CalcLine[];
  wallAreaM2: number;
  atticAreaM2: number;
  discountPct: number;
  discountLabel?: string;
  totalMid: number;
  totalLow: number;
  totalHigh: number;
  laborTotal: number;
  fradrag: { enabled: boolean; year: number; adults: number; maxTotal: number; deductible: number; value: number; taxValuePct: number };
  afterFradragLow: number;
  afterFradragHigh: number;
  savings: { annualKwh: number; heatPrice: number; heatSource: HeatSource; annualKr: number; co2Kg: number; paybackYearsLow: number | null; paybackYearsHigh: number | null };
  warnings: string[];
  assumptions: string[];
}

const round = (v: number, to: number) => Math.round(v / to) * to;
const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

export function estimateFootprint(input: Pick<CalcInput, "footprintArea" | "livingArea" | "floors" | "atticUtilized">) {
  if (input.footprintArea && input.footprintArea > 0) return input.footprintArea;
  if (input.livingArea && input.livingArea > 0) {
    const levels = Math.max(1, input.floors) + (input.atticUtilized ? 0.6 : 0);
    return input.livingArea / levels;
  }
  return 0;
}

/** Estimeret netto ydervægsareal (ekskl. vinduer/døre) ud fra grundplan og etager. */
export function estimateWallArea(cfg: PricingConfig, input: CalcInput) {
  const fp = estimateFootprint(input);
  if (!fp) return 0;
  const g = cfg.geometry;
  const shortSide = Math.sqrt(fp / g.aspectRatio);
  const perimeter = 2 * (shortSide + shortSide * g.aspectRatio);
  const height = Math.max(1, input.floors) * g.wallHeightPerFloor + (input.atticUtilized ? 1.0 : 0); // knæfald ved udnyttet tagetage
  const gross = perimeter * height * (g.exteriorWallShare[input.category] ?? 1);
  return Math.round(gross * (1 - g.openingsPct / 100));
}

export function estimateAtticArea(input: CalcInput) {
  const fp = estimateFootprint(input);
  if (!fp) return 0;
  // Ved udnyttet tagetage isoleres typisk hanebåndsloft + skunkrum ≈ 70 % af grundplanen
  return Math.round(input.atticUtilized ? fp * 0.7 : fp);
}

export function atticUBefore(cfg: PricingConfig, year?: number | null) {
  if (!year) return cfg.energy.uAtticByEra[1]?.u ?? 0.4;
  return cfg.energy.uAtticByEra.find((e) => year <= e.toYear)?.u ?? cfg.energy.uAtticAfter;
}

export function wallUBefore(cfg: PricingConfig, wallType: WallType, year?: number | null) {
  const u = cfg.energy.uWall;
  if (wallType === "massiv") return u.solidWall;
  if (wallType === "trae") return 0.6;
  if (!year) return u.partlyInsulatedCavity;
  if (year < 1960) return u.uninsulatedCavity;
  if (year < 1979) return u.partlyInsulatedCavity;
  return u.afterCavity + 0.05;
}

/** U-værdi efter tilføjelse af d mm isolering til en konstruktion med U-værdien uBefore */
export function uAfterAdding(cfg: PricingConfig, uBefore: number, mm: number) {
  return 1 / (1 / uBefore + mm / 1000 / cfg.thickness.lambda);
}

const kwh = (cfg: PricingConfig, deltaU: number, area: number) => Math.max(0, deltaU) * area * cfg.energy.degreeDays * 24 / 1000;

export function calculate(cfg: PricingConfig, raw: CalcInput): CalcResult {
  const input: CalcInput = {
    ...raw,
    floors: clamp(Math.round(raw.floors || 1), 1, 6),
    adults: clamp(Math.round(raw.adults || 1), 1, 6),
  };
  const warnings: string[] = [];
  const assumptions: string[] = [];
  const year = input.yearBuilt ?? null;

  const wallArea = input.wallAreaOverride && input.wallAreaOverride > 0 ? Math.round(input.wallAreaOverride) : estimateWallArea(cfg, input);
  const atticArea = input.atticAreaOverride && input.atticAreaOverride > 0 ? Math.round(input.atticAreaOverride) : estimateAtticArea(input);

  if (!input.wallAreaOverride) assumptions.push(`Ydervægsareal er estimeret ud fra grundplan, ${input.floors} etage(r) og ${cfg.geometry.openingsPct} % vinduer/døre.`);
  if (!input.atticAreaOverride && input.services.includes("loft")) assumptions.push("Loftarealet er sat til bygningens bebyggede areal" + (input.atticUtilized ? " (ca. 70 % ved udnyttet tagetage)." : "."));

  const floorPct = (input.floors - 1) * cfg.surcharges.perExtraFloorPct;
  const oldPct = year && year < cfg.surcharges.oldHouseBeforeYear ? cfg.surcharges.oldHousePct : 0;

  const lines: CalcLine[] = [];
  for (const key of input.services) {
    const s = cfg.services[key];
    if (!s?.enabled) continue;
    let eligible = true;
    let note: string | undefined;
    let area = 0;
    let areaLabel = "";
    let surchargePct = 0;
    let annualKwh = 0;

    if (key === "hulmur") {
      area = wallArea;
      areaLabel = "m² ydervæg";
      surchargePct = floorPct + oldPct;
      if (input.wallType === "massiv" || input.wallType === "trae") {
        eligible = false;
        note = input.wallType === "massiv"
          ? "En massiv mur har intet hulrum. Se efterisolering som alternativ."
          : "Træbeklædte vægge kan ikke hulmursisoleres. Se efterisolering som alternativ.";
      } else if (year && year >= 1979) {
        note = "Huse fra 1979 og senere er som regel isoleret i hulmuren ved opførelsen – vi tjekker gratis, om der er noget at hente.";
        warnings.push("Huse opført efter 1979 har typisk isoleret hulmur. Besparelsen ved hulmursisolering kan være begrænset.");
      }
      annualKwh = eligible ? kwh(cfg, wallUBefore(cfg, input.wallType, year) - cfg.energy.uWall.afterCavity, area) : 0;
    } else if (key === "loft") {
      area = atticArea;
      areaLabel = "m² loft";
      surchargePct = input.atticUtilized ? cfg.surcharges.utilizedAtticPct : 0;
      const before = atticUBefore(cfg, year);
      annualKwh = kwh(cfg, before - cfg.energy.uAtticAfter, area);
      if (before <= cfg.energy.uAtticAfter + 0.02) note = "Nyere huse er ofte allerede godt isoleret på loftet.";
    } else if (key === "efterisolering") {
      area = wallArea;
      areaLabel = "m² ydervæg";
      surchargePct = floorPct + oldPct;
      note = "Udvendig eller indvendig efterisolering af ydervægge kræver altid en besigtigelse, før vi kan give en fast pris.";
      annualKwh = kwh(cfg, wallUBefore(cfg, input.wallType, year) - cfg.energy.uWall.afterExternal, area);
    }

    const mmRaw = input.thicknessMm?.[key];
    const t = cfg.thickness;
    const thicknessMm = t.enabled && mmRaw ? clamp(Math.round(mmRaw), t.minMm, t.maxMm) : undefined;
    const factor = 1 + surchargePct / 100;
    let material: number;
    let labor: number;
    let pricePerM2: number;
    if (thicknessMm) {
      pricePerM2 = (t.pricePerM2Per100mm * thicknessMm) / 100;
      material = area * pricePerM2 * (1 - t.laborSharePct / 100) * factor;
      labor = area * pricePerM2 * (t.laborSharePct / 100) * factor + s.startFee;
      if (eligible) {
        const before = key === "loft" ? atticUBefore(cfg, year) : wallUBefore(cfg, input.wallType, year);
        annualKwh = kwh(cfg, before - uAfterAdding(cfg, before, thicknessMm), area);
      }
      assumptions.push(`${s.label}: prisen er beregnet ud fra ${thicknessMm} mm isolering à ${t.pricePerM2Per100mm} kr./m² pr. 100 mm.`);
    } else {
      pricePerM2 = s.materialPerM2 + s.laborPerM2;
      material = area * s.materialPerM2 * factor;
      labor = area * s.laborPerM2 * factor + s.startFee;
    }
    let subtotal = material + labor;
    if (subtotal < s.minPrice) {
      const scale = s.minPrice / Math.max(subtotal, 1);
      subtotal = s.minPrice;
      lines.push(mkLine());
      // skaler material/labor proportionalt så arbejdsløns-andelen bevares
      const l = lines[lines.length - 1];
      l.material = material * scale;
      l.labor = labor * scale;
      continue;
    }
    lines.push(mkLine());

    function mkLine(): CalcLine {
      return { key, label: s.label, eligible, areaM2: area, areaLabel, material, labor, surchargePct, thicknessMm, pricePerM2, subtotal, low: 0, high: 0, note, annualKwh: Math.round(annualKwh) };
    }
  }

  const billable = lines.filter((l) => l.eligible && l.areaM2 > 0);
  const comboPct = billable.length > 1 ? cfg.discounts.comboPct : 0;
  const discountPct = comboPct + cfg.discounts.campaignPct;
  const discountFactor = 1 - discountPct / 100;
  const extraRange = input.wallType === "ukendt" && billable.some((l) => l.key !== "loft") ? cfg.surcharges.unknownWallRangePct : 0;
  const efterExtra = 10; // efterisolering har større usikkerhed

  for (const l of lines) {
    if (!l.eligible || l.areaM2 <= 0) {
      l.subtotal = 0;
      continue;
    }
    l.subtotal *= discountFactor;
    l.material *= discountFactor;
    l.labor *= discountFactor;
    const hi = cfg.range.highPct + (l.key === "loft" ? 0 : extraRange) + (l.key === "efterisolering" ? efterExtra : 0);
    l.low = round(l.subtotal * (1 + cfg.range.lowPct / 100), cfg.range.roundTo);
    l.high = round(l.subtotal * (1 + hi / 100), cfg.range.roundTo);
  }

  const totalMid = round(billable.reduce((s, l) => s + l.subtotal, 0), cfg.range.roundTo);
  const totalLow = billable.reduce((s, l) => s + l.low, 0);
  const totalHigh = billable.reduce((s, l) => s + l.high, 0);
  const laborTotal = Math.round(billable.reduce((s, l) => s + l.labor, 0));

  const f = cfg.fradrag;
  const maxTotal = f.maxPerAdult * input.adults;
  const deductible = f.enabled ? Math.min(laborTotal, maxTotal) : 0;
  const fradragValue = Math.round((deductible * f.taxValuePct) / 100);

  const heatSource: HeatSource = input.heatSource ?? "fjernvarme";
  const heatPrice = cfg.energy.heatPrice[heatSource];
  const annualKwh = billable.reduce((s, l) => s + l.annualKwh, 0);
  const annualKr = Math.round(annualKwh * heatPrice);
  if (!input.heatSource) assumptions.push("Varmekilde er ukendt – besparelsen er beregnet med fjernvarmepris.");
  if (!wallArea && input.services.some((s) => s !== "loft")) warnings.push("Vi mangler boligens areal for at kunne estimere ydervæggen. Angiv arealet manuelt.");

  return {
    lines,
    wallAreaM2: wallArea,
    atticAreaM2: atticArea,
    discountPct,
    discountLabel: discountPct ? [comboPct ? `${comboPct} % kombirabat` : "", cfg.discounts.campaignPct ? `${cfg.discounts.campaignPct} % ${cfg.discounts.campaignLabel}`.trim() : ""].filter(Boolean).join(" + ") : undefined,
    totalMid,
    totalLow,
    totalHigh,
    laborTotal,
    fradrag: { enabled: f.enabled, year: f.year, adults: input.adults, maxTotal, deductible, value: fradragValue, taxValuePct: f.taxValuePct },
    afterFradragLow: Math.max(0, totalLow - fradragValue),
    afterFradragHigh: Math.max(0, totalHigh - fradragValue),
    savings: {
      annualKwh: Math.round(annualKwh),
      heatPrice,
      heatSource,
      annualKr,
      co2Kg: Math.round((annualKwh * cfg.energy.co2PerKwh) / 1000),
      paybackYearsLow: annualKr > 0 ? Math.round(((totalLow - fradragValue) / annualKr) * 10) / 10 : null,
      paybackYearsHigh: annualKr > 0 ? Math.round(((totalHigh - fradragValue) / annualKr) * 10) / 10 : null,
    },
    warnings,
    assumptions,
  };
}
