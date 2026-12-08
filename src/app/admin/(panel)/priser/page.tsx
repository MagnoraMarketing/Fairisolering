import { getPricing } from "@/lib/pricing/store";
import { PricingEditor } from "./PricingEditor";

export default async function Priser() {
  const { config, version } = await getPricing();
  return (
    <div className="max-w-5xl">
      <h1 className="font-sans text-2xl font-semibold text-forest-900">Prisparametre</h1>
      <p className="mt-2 max-w-3xl text-stone-700">Alle priser er inkl. moms. Ændringer slår igennem i prisberegneren med det samme, og hvert lead gemmer hvilken version af prismodellen der blev brugt. Standardværdierne er vejledende og skal kalibreres mod jeres egne tilbud før lancering.</p>
      <div className="mt-6"><PricingEditor initial={config} version={version} /></div>
    </div>
  );
}
