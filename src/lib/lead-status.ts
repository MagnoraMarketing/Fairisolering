import type { LeadStatus } from "@prisma/client";

export const STATUS: Record<LeadStatus, { label: string; cls: string }> = {
  NY: { label: "Nyt lead", cls: "bg-clay-100 text-clay-700" },
  KONTAKTET: { label: "Kontaktet", cls: "bg-blue-50 text-blue-800" },
  TILBUD_SENDT: { label: "Tilbud sendt", cls: "bg-amber-50 text-amber-800" },
  OPFOELGNING: { label: "Opfølgning", cls: "bg-purple-50 text-purple-800" },
  VUNDET: { label: "Vundet", cls: "bg-forest-100 text-forest-800" },
  TABT: { label: "Tabt", cls: "bg-stone-100 text-stone-700" },
};
export const STATUS_KEYS = Object.keys(STATUS) as LeadStatus[];
export const SERVICE_LABEL: Record<string, string> = { hulmur: "Hulmur", loft: "Loft", efterisolering: "Efterisolering" };
