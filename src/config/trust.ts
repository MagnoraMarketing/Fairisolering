/**
 * Tillidsoplysninger. Vises KUN når de er udfyldt – angiv kun det, Fair Isolering kan dokumentere.
 * (Ingen opdigtede garantier, certificeringer eller anmeldelser.)
 */
export const trust = {
  /** Fx 10 – vises som "X års garanti" når udfyldt */
  guaranteeYears: null as number | null,
  /** Fx ["Autoriseret ROCKWOOL-partner"] */
  certifications: [] as string[],
  /** Fx "Byg Garantiordning" eller forsikringsselskab */
  insurance: null as string | null,
  /** Links til profiler med verificerede anmeldelser */
  trustpilotUrl: process.env.NEXT_PUBLIC_TRUSTPILOT_URL || null,
  googleReviewsUrl: process.env.NEXT_PUBLIC_GOOGLE_REVIEWS_URL || null,
};
