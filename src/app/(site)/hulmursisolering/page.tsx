import { ServicePageView, serviceMetadata } from "@/components/ServicePageView";
import { hulmursisolering } from "@/content/pages-a";

export const metadata = serviceMetadata(hulmursisolering);

export default function Page() {
  return <ServicePageView page={hulmursisolering} />;
}
