import { NextResponse } from "next/server";
import { getPricing } from "@/lib/pricing/store";

/** Offentlig prismodel til klientens live-beregning. Serveren genberegner altid ved indsendelse. */
export async function GET() {
  const { config, version } = await getPricing();
  return NextResponse.json({ config, version }, { headers: { "Cache-Control": "public, max-age=60, stale-while-revalidate=300" } });
}
