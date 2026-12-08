import { describe, expect, it } from "vitest";
import { defaultPricing as cfg } from "@/lib/pricing/config";
import { calculate, estimateWallArea, type CalcInput } from "@/lib/pricing/engine";
import { assess } from "@/lib/bbr/assessment";
import { utm32ToWgs84, wgs84ToUtm32 } from "@/lib/geo";

const villa: CalcInput = { services: ["hulmur"], wallType: "hulmur", category: "parcelhus", yearBuilt: 1965, floors: 1, footprintArea: 127, adults: 2, heatSource: "fjernvarme" };

describe("prisberegning", () => {
  it("estimerer et realistisk ydervægsareal for en 127 m² villa", () => {
    const a = estimateWallArea(cfg, villa);
    expect(a).toBeGreaterThan(80);
    expect(a).toBeLessThan(130);
  });

  it("giver et hulmurspris-interval i markedsniveau", () => {
    const r = calculate(cfg, villa);
    expect(r.totalLow).toBeGreaterThan(10000);
    expect(r.totalHigh).toBeLessThan(45000);
    expect(r.totalLow).toBeLessThan(r.totalHigh);
    expect(r.totalLow % cfg.range.roundTo).toBe(0);
  });

  it("afviser hulmursisolering på massive mure og træ", () => {
    const r = calculate(cfg, { ...villa, wallType: "massiv" });
    expect(r.lines[0].eligible).toBe(false);
    expect(r.totalMid).toBe(0);
  });

  it("begrænser håndværkerfradraget til loft pr. voksen og arbejdsløn", () => {
    const one = calculate(cfg, { ...villa, adults: 1 });
    const two = calculate(cfg, { ...villa, adults: 2 });
    expect(one.fradrag.deductible).toBeLessThanOrEqual(cfg.fradrag.maxPerAdult);
    expect(two.fradrag.deductible).toBeLessThanOrEqual(Math.min(two.laborTotal, 2 * cfg.fradrag.maxPerAdult));
    expect(two.fradrag.value).toBe(Math.round((two.fradrag.deductible * cfg.fradrag.taxValuePct) / 100));
    expect(two.afterFradragLow).toBe(two.totalLow - two.fradrag.value);
  });

  it("beregner pris ud fra ønsket tykkelse (160 kr/m² pr. 100 mm)", () => {
    const base = { ...villa, services: ["loft" as const], wallType: "ukendt" as const, footprintArea: 100 };
    const r100 = calculate(cfg, { ...base, thicknessMm: { loft: 100 } });
    const r200 = calculate(cfg, { ...base, thicknessMm: { loft: 200 } });
    expect(r100.lines[0].pricePerM2).toBe(160);
    expect(r200.lines[0].pricePerM2).toBe(320);
    expect(r200.totalMid).toBeGreaterThan(r100.totalMid);
    expect(r200.savings.annualKwh).toBeGreaterThan(r100.savings.annualKwh);
  });

  it("giver kombirabat ved flere ydelser", () => {
    const r = calculate(cfg, { ...villa, services: ["hulmur", "loft"] });
    expect(r.discountPct).toBe(cfg.discounts.comboPct);
  });

  it("besparelse er positiv og tilbagebetalingstid fornuftig for et 60'er hus", () => {
    const r = calculate(cfg, villa);
    expect(r.savings.annualKr).toBeGreaterThan(1500);
    expect(r.savings.paybackYearsHigh!).toBeLessThan(20);
  });
});

describe("BBR-vurdering", () => {
  it("murstenshus fra 1965 → hulmur", () => {
    expect(assess({ wallMaterialCode: "1", yearBuilt: 1965 }).wallGuess).toBe("hulmur");
  });
  it("murstenshus fra 1890 → massiv", () => {
    expect(assess({ wallMaterialCode: "1", yearBuilt: 1890 }).wallGuess).toBe("massiv");
  });
  it("manglende materiale → ukendt", () => {
    expect(assess({ yearBuilt: 1970 }).wallGuess).toBe("ukendt");
  });
});

describe("koordinater", () => {
  it("UTM32 ↔ WGS84 rundtur", () => {
    const { lat, lon } = utm32ToWgs84(714744.48, 6221424.86);
    expect(lat).toBeGreaterThan(55.5);
    expect(lat).toBeLessThan(56.5);
    const back = wgs84ToUtm32(lat, lon);
    expect(Math.abs(back.x - 714744.48)).toBeLessThan(0.5);
    expect(Math.abs(back.y - 6221424.86)).toBeLessThan(0.5);
  });
});
