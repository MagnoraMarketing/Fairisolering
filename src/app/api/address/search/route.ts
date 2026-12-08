import { NextResponse } from "next/server";
import { searchAddresses } from "@/lib/integrations/address";
import { clientIp, rateLimit } from "@/lib/rate-limit";

export async function GET(req: Request) {
  const q = new URL(req.url).searchParams.get("q")?.trim() ?? "";
  if (q.length < 2 || q.length > 120) return NextResponse.json({ results: [] });
  if (!rateLimit(`addr:${clientIp(req)}`, 120, 60_000)) return NextResponse.json({ error: "For mange forespørgsler" }, { status: 429 });
  try {
    const results = await searchAddresses(q, 8);
    return NextResponse.json({ results }, { headers: { "Cache-Control": "public, max-age=300" } });
  } catch (e) {
    console.error("[address]", e instanceof Error ? e.message : e);
    return NextResponse.json({ results: [], error: "Adressesøgningen er midlertidigt utilgængelig" }, { status: 502 });
  }
}
