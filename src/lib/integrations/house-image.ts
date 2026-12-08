import "server-only";
import { wgs84ToUtm32 } from "@/lib/geo";

/**
 * Billede af boligen. Nøgler holdes server-side – klienten kalder /api/house-image.
 *  - "google": Street View Static (facaden) med satellitfoto som fallback. Kræver GOOGLE_MAPS_API_KEY.
 *  - "dataforsyningen": Ortofoto (luftfoto) fra Klimadatastyrelsen via WMS. Kræver DATAFORSYNINGEN_TOKEN.
 * Uden udbyder viser beregneren en tegnet illustration genereret ud fra BBR-data.
 */

export type HouseImageProvider = "google" | "dataforsyningen" | null;

export function houseImageProvider(): HouseImageProvider {
  const p = process.env.HOUSE_IMAGE_PROVIDER;
  if (p === "google" && process.env.GOOGLE_MAPS_API_KEY) return "google";
  if (p === "dataforsyningen" && process.env.DATAFORSYNINGEN_TOKEN) return "dataforsyningen";
  return null;
}

export interface HouseImage {
  body: ArrayBuffer;
  contentType: string;
  kind: "streetview" | "satellite" | "ortofoto";
  attribution: string;
}

async function get(url: string) {
  const res = await fetch(url, { signal: AbortSignal.timeout(8000), cache: "no-store" });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res;
}

async function google(lat: number, lon: number): Promise<HouseImage | null> {
  const key = process.env.GOOGLE_MAPS_API_KEY!;
  const loc = `${lat},${lon}`;
  const meta = await (await get(`https://maps.googleapis.com/maps/api/streetview/metadata?location=${loc}&radius=60&source=outdoor&key=${key}`)).json();
  if (meta.status === "OK") {
    const res = await get(
      `https://maps.googleapis.com/maps/api/streetview?size=800x500&scale=2&location=${loc}&radius=60&source=outdoor&fov=70&key=${key}`,
    );
    return { body: await res.arrayBuffer(), contentType: res.headers.get("content-type") || "image/jpeg", kind: "streetview", attribution: "© Google" };
  }
  const res = await get(`https://maps.googleapis.com/maps/api/staticmap?center=${loc}&zoom=20&size=800x500&scale=2&maptype=satellite&key=${key}`);
  return { body: await res.arrayBuffer(), contentType: res.headers.get("content-type") || "image/png", kind: "satellite", attribution: "© Google" };
}

async function dataforsyningen(lat: number, lon: number): Promise<HouseImage | null> {
  const token = process.env.DATAFORSYNINGEN_TOKEN!;
  const { x, y } = wgs84ToUtm32(lat, lon);
  const half = 28; // meter – udsnit omkring bygningen
  const params = new URLSearchParams({
    service: "WMS",
    version: "1.3.0",
    request: "GetMap",
    layers: "orto_foraar",
    styles: "",
    crs: "EPSG:25832",
    bbox: `${x - half * 1.6},${y - half},${x + half * 1.6},${y + half}`,
    width: "960",
    height: "600",
    format: "image/jpeg",
    token,
  });
  const res = await get(`https://api.dataforsyningen.dk/orto_foraar_DAF?${params}`);
  const type = res.headers.get("content-type") || "";
  if (!type.startsWith("image/")) return null;
  return { body: await res.arrayBuffer(), contentType: type, kind: "ortofoto", attribution: "Ortofoto © Klimadatastyrelsen" };
}

export async function fetchHouseImage(lat: number, lon: number): Promise<HouseImage | null> {
  const provider = houseImageProvider();
  try {
    if (provider === "google") return await google(lat, lon);
    if (provider === "dataforsyningen") return await dataforsyningen(lat, lon);
  } catch (e) {
    console.error("[house-image]", e instanceof Error ? e.message : e);
  }
  return null;
}
