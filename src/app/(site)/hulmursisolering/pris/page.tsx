import { ServicePageView, serviceMetadata } from "@/components/ServicePageView";
import { hulmurPris } from "@/content/pages-a";

export const metadata = serviceMetadata(hulmurPris);

export default function Page() {
  return <ServicePageView page={hulmurPris} />;
}
