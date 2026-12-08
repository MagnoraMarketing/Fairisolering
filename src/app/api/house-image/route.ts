import { fetchHouseImage } from "@/lib/integrations/house-image";
import { clientIp, rateLimit } from "@/lib/rate-limit";

export async function GET(req: Request) {
  const sp = new URL(req.url).searchParams;
  const lat = Number(sp.get("lat"));
  const lon = Number(sp.get("lon"));
  // Kun koordinater inden for Danmark
  if (!(lat > 54.4 && lat < 57.9 && lon > 7.8 && lon < 15.3)) return new Response("Ugyldige koordinater", { status: 400 });
  if (!rateLimit(`img:${clientIp(req)}`, 30, 10 * 60_000)) return new Response("For mange forespørgsler", { status: 429 });
  const img = await fetchHouseImage(lat, lon);
  if (!img) return new Response("Intet billede", { status: 404 });
  return new Response(img.body, {
    headers: { "Content-Type": img.contentType, "Cache-Control": "public, max-age=604800", "X-Image-Kind": img.kind, "X-Attribution": encodeURIComponent(img.attribution) },
  });
}
