import type { HousingCategory, HeatSource } from "./codes";

/** Normaliseret bygning – uafhængig af hvilken dataleverandør der er brugt. */
export interface BuildingData {
  source: "danskadresseapi" | "datafordeler";
  fetchedAt: string;
  buildingId: string;
  buildingNumber?: number | null;
  usageCode?: string | null;
  usageText?: string;
  category: HousingCategory;
  residential: boolean;
  yearBuilt?: number | null;
  yearRebuilt?: number | null;
  floors?: number | null;
  livingArea?: number | null;
  totalArea?: number | null;
  footprintArea?: number | null;
  atticUtilizedArea?: number | null;
  basementArea?: number | null;
  wallMaterialCode?: string | null;
  wallMaterialText?: string;
  roofCode?: string | null;
  roofText?: string;
  heatingCode?: string | null;
  heatingText?: string;
  heatingMediumCode?: string | null;
  heatingMediumText?: string;
  heatSource?: HeatSource;
  exteriorInsulationArea?: number | null;
  /** WGS84 */
  lat?: number;
  lon?: number;
  /** ETRS89 / UTM32 (EPSG:25832) */
  utmX?: number;
  utmY?: number;
}

export interface BbrLookupResult {
  available: boolean;
  /** Primær (opvarmet bolig-)bygning, hvis den kunne bestemmes */
  primary?: BuildingData;
  /** Øvrige bygninger på adressen (garage, udhus, anneks, …) */
  others: BuildingData[];
  reason?: "not_configured" | "not_found" | "error" | "quota";
  message?: string;
}

export interface AddressSuggestion {
  id: string; // DAR husnummer-id (= DAWA adgangsadresse-id)
  type: "adresse" | "vej";
  text: string;
  street?: string;
  houseNumber?: string;
  postalCode?: string;
  city?: string;
  lat?: number;
  lon?: number;
}
