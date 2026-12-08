import Image from "next/image";
import { HouseScene } from "@/components/illustrations/HouseScene";
import { photos } from "@/config/images";
import type { IllustrationKey } from "@/content/types";

const focusFor: Record<IllustrationKey, "both" | "wall" | "attic" | "none"> = {
  hulmur: "wall", pris: "wall", loft: "attic", efter: "wall", aeldre: "both", energi: "both", fradrag: "none", besparelse: "both",
};

export function Visual({ k, priority = false, className = "" }: { k: IllustrationKey | "hero" | "about"; priority?: boolean; className?: string }) {
  const p = photos[k];
  if (p) return <Image src={p.src} alt={p.alt} fill priority={priority} sizes="(min-width: 1024px) 50vw, 100vw" className={`object-cover ${className}`} />;
  return <HouseScene focus={k === "hero" || k === "about" ? "both" : focusFor[k]} className={`h-full w-full object-cover ${className}`} />;
}
