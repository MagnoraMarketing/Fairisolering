import type { BuildingData } from "./types";
import type { WallType } from "@/lib/pricing/engine";

/**
 * Kvalificeret vurdering ud fra BBR. BBR registrerer IKKE isoleringstype/-tykkelse,
 * så alt herfra præsenteres som "sandsynligt" og kan rettes af kunden.
 */

export interface Assessment {
  wallGuess: WallType;
  wallConfidence: "høj" | "middel" | "lav";
  wallReason: string;
  cavityInsulation: string;
  atticInsulation: string;
  atticUtilized: boolean;
  flatRoof: boolean;
  alreadyExternallyInsulated: boolean;
  notes: string[];
}

export function assess(b: Partial<BuildingData>): Assessment {
  const y = b.yearBuilt ?? undefined;
  const wall = b.wallMaterialCode ?? undefined;
  const notes: string[] = [];

  let wallGuess: WallType = "ukendt";
  let wallConfidence: Assessment["wallConfidence"] = "lav";
  let wallReason = "Ydervæggens materiale er ikke registreret i BBR.";

  if (wall === "1" || wall === "2") {
    const mat = wall === "1" ? "mursten" : "letbeton";
    if (!y) {
      wallGuess = "ukendt";
      wallReason = `Ydervæggen er registreret som ${mat}, men byggeåret mangler.`;
    } else if (y < 1900) {
      wallGuess = "massiv";
      wallConfidence = "middel";
      wallReason = `Murede huse fra før 1900 er oftest opført med massive mure.`;
    } else if (y < 1930) {
      wallGuess = "ukendt";
      wallConfidence = "lav";
      wallReason = `Huse fra ${y} kan have både massive mure og hulmur – det afgøres ved en besigtigelse.`;
    } else {
      wallGuess = "hulmur";
      wallConfidence = y < 1990 ? "høj" : "middel";
      wallReason = `Huse af ${mat} opført i ${y} har næsten altid hulmur.`;
    }
  } else if (wall === "5") {
    wallGuess = "trae";
    wallConfidence = "høj";
    wallReason = "Ydervæggen er registreret som træ.";
  } else if (wall === "4") {
    wallGuess = "massiv";
    wallConfidence = "middel";
    wallReason = "Bindingsværk kræver særlige løsninger – hulmursisolering er ikke mulig.";
  } else if (wall === "6") {
    wallGuess = "massiv";
    wallConfidence = "middel";
    wallReason = "Betonelementer har typisk indbygget isolering og intet hulrum til indblæsning.";
  } else if (wall === "3" || wall === "10" || wall === "8" || wall === "11") {
    wallGuess = "trae";
    wallConfidence = "lav";
    wallReason = "Facaden er en let beklædning (plader/metal) – typisk en let ydervæg.";
  }

  let cavityInsulation = "Ukendt";
  if (wallGuess === "hulmur" && y) {
    if (y < 1960) cavityInsulation = "Sandsynligvis uisoleret hulmur";
    else if (y < 1979) cavityInsulation = "Sandsynligvis delvist isoleret (ofte 50–75 mm eller mangelfuldt)";
    else cavityInsulation = "Sandsynligvis isoleret ved opførelsen";
  }

  let atticInsulation = "Ukendt";
  if (y) {
    if (y < 1961) atticInsulation = "Typisk 0–50 mm (før krav om isolering)";
    else if (y < 1978) atticInsulation = "Typisk 50–100 mm";
    else if (y < 1998) atticInsulation = "Typisk 100–150 mm";
    else if (y < 2010) atticInsulation = "Typisk ca. 200 mm";
    else atticInsulation = "Typisk 250–300 mm";
  }

  const atticUtilized = !!(b.atticUtilizedArea && b.atticUtilizedArea > 0);
  const flatRoof = b.roofCode === "1";
  const alreadyExternallyInsulated = !!(b.exteriorInsulationArea && b.exteriorInsulationArea > 0);

  if (atticUtilized) notes.push(`Tagetagen er udnyttet (${b.atticUtilizedArea} m²). Isolering sker typisk i skunkrum, skråvægge og hanebåndsloft.`);
  if (flatRoof) notes.push("Taget er registreret som tagpap med lille hældning (fladt tag) – loftisolering sker typisk ved indblæsning i tagkonstruktionen.");
  if (alreadyExternallyInsulated) notes.push(`BBR angiver, at ${b.exteriorInsulationArea} m² af ydervæggen allerede er efterisoleret udvendigt.`);
  if (b.yearRebuilt) notes.push(`Bygningen er om-/tilbygget i ${b.yearRebuilt} – dele af huset kan have nyere isolering.`);
  if (b.category === "etagebolig") notes.push("Etageboliger isoleres typisk i samarbejde med ejer- eller andelsforeningen. Kontakt os for en samlet vurdering.");

  return { wallGuess, wallConfidence, wallReason, cavityInsulation, atticInsulation, atticUtilized, flatRoof, alreadyExternallyInsulated, notes };
}
