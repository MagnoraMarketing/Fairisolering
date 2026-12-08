import { NextResponse } from "next/server";
import { lookupBbr } from "@/lib/integrations/bbr";
import { assess } from "@/lib/bbr/assessment";
import { houseImageProvider } from "@/lib/integrations/house-image";
import { clientIp, rateLimit } from "@/lib/rate-limit";

export async function GET(req: Request) {
  const id = new URL(req.url).searchParams.get("id") ?? "";
  if (!rateLimit(`bbr:${clientIp(req)}`, 20, 10 * 60_000)) {
    return NextResponse.json({ available: false, others: [], reason: "error", message: "For mange opslag – prøv igen om lidt, eller udfyld oplysningerne manuelt." }, { status: 429 });
  }
  const result = await lookupBbr(id);
  return NextResponse.json({
    ...result,
    assessment: result.primary ? assess(result.primary) : null,
    imageAvailable: !!(houseImageProvider() && result.primary?.lat),
  });
}
