"use client";
import { AddressAutocomplete } from "@/components/calculator/AddressAutocomplete";
import { track } from "@/lib/track";

/** Adressefelt i hero – sender valgt adresse videre til beregneren længere nede på siden. */
export function HeroAddress() {
  return (
    <AddressAutocomplete
      buttonLabel="Beregn pris"
      onFocusStart={() => track("calculator_start", { location: "hero" })}
      onSelect={(a) => window.dispatchEvent(new CustomEvent("fi:address", { detail: a }))}
    />
  );
}
