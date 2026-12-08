/** BBR-kodelister (Bygnings- og Boligregistret). Kun de koder, der er relevante for boliger. */

export const USAGE_CODES: Record<string, string> = {
  "110": "Stuehus til landbrugsejendom",
  "120": "Fritliggende enfamiliehus",
  "121": "Sammenbygget enfamiliehus",
  "122": "Fritliggende enfamiliehus i tæt-lav bebyggelse",
  "130": "Række-, kæde- eller dobbelthus",
  "131": "Række-, kæde- og klyngehus",
  "132": "Dobbelthus",
  "140": "Etageboligbebyggelse",
  "150": "Kollegium",
  "160": "Boligbygning til døgninstitution",
  "185": "Anneks i tilknytning til helårsbolig",
  "190": "Anden bygning til helårsbeboelse",
  "510": "Sommerhus",
  "585": "Anneks i tilknytning til fritids- og sommerhus",
  "590": "Anden bygning til fritidsformål",
  "910": "Garage",
  "920": "Carport",
  "930": "Udhus",
  "940": "Drivhus",
  "950": "Fritliggende overdækning",
  "960": "Fritliggende udestue",
  "970": "Tiloversbleven landbrugsbygning",
  "990": "Faldefærdig bygning",
  "999": "Ukendt bygning",
};

export const WALL_MATERIAL_CODES: Record<string, string> = {
  "1": "Mursten",
  "2": "Letbetonsten",
  "3": "Fibercement herunder asbest",
  "4": "Bindingsværk",
  "5": "Træ",
  "6": "Betonelementer",
  "8": "Metal",
  "10": "Fibercement uden asbest",
  "11": "Plastmaterialer",
  "12": "Glas",
  "80": "Ingen",
  "90": "Andet materiale",
};

export const ROOF_CODES: Record<string, string> = {
  "1": "Tagpap med lille hældning",
  "2": "Tagpap med stor hældning",
  "3": "Fibercement herunder asbest",
  "4": "Betontagsten",
  "5": "Tegl",
  "6": "Metal",
  "7": "Stråtag",
  "10": "Fibercement uden asbest",
  "11": "PVC",
  "12": "Glas",
  "20": "Grønt tag",
  "80": "Ingen",
  "90": "Andet materiale",
};

export const HEATING_CODES: Record<string, string> = {
  "1": "Fjernvarme/blokvarme",
  "2": "Centralvarme med én fyringsenhed",
  "3": "Ovn til fast og flydende brændsel",
  "5": "Varmepumpe",
  "6": "Centralvarme med to fyringsenheder",
  "7": "Elvarme",
  "8": "Gasradiator",
  "9": "Ingen varmeinstallation",
  "99": "Blandet",
};

export const HEATING_MEDIUM_CODES: Record<string, string> = {
  "1": "Elektricitet",
  "2": "Gasværksgas",
  "3": "Flydende brændsel (olie)",
  "4": "Fast brændsel (træ, piller)",
  "6": "Halm",
  "7": "Naturgas",
  "9": "Andet",
};

export type HousingCategory = "parcelhus" | "raekkehus" | "dobbelthus" | "etagebolig" | "sommerhus" | "stuehus" | "andet";

export function housingCategory(code?: string | null): HousingCategory {
  switch (code) {
    case "120":
    case "122":
    case "190":
      return "parcelhus";
    case "121":
    case "130":
    case "131":
      return "raekkehus";
    case "132":
      return "dobbelthus";
    case "140":
    case "150":
    case "160":
      return "etagebolig";
    case "510":
    case "585":
    case "590":
      return "sommerhus";
    case "110":
      return "stuehus";
    default:
      return "andet";
  }
}

export const HOUSING_LABELS: Record<HousingCategory, string> = {
  parcelhus: "Parcelhus / villa",
  raekkehus: "Rækkehus / kædehus",
  dobbelthus: "Dobbelthus",
  etagebolig: "Etagebolig",
  sommerhus: "Sommerhus",
  stuehus: "Stuehus (landejendom)",
  andet: "Anden bygning",
};

/** Bygninger med anvendelseskode 9xx er garager, udhuse m.m. – ikke opvarmede boliger. */
export function isResidential(code?: string | null) {
  return !!code && /^(1|5)/.test(code) && code !== "185" && code !== "585";
}

/** Varmekilde-gruppe til besparelsesberegning */
export type HeatSource = "fjernvarme" | "naturgas" | "olie" | "el" | "varmepumpe" | "biobraendsel";

export function heatSourceFromBbr(heating?: string | null, medium?: string | null): HeatSource | undefined {
  if (heating === "1") return "fjernvarme";
  if (heating === "5") return "varmepumpe";
  if (heating === "7") return "el";
  if (heating === "8") return "naturgas";
  if (heating === "2" || heating === "6" || heating === "3") {
    if (medium === "7" || medium === "2") return "naturgas";
    if (medium === "3") return "olie";
    if (medium === "4" || medium === "6") return "biobraendsel";
    if (medium === "1") return "el";
  }
  return undefined;
}

export const label = (map: Record<string, string>, code?: string | null) =>
  code ? map[code] ?? `Kode ${code}` : undefined;
