import { ServicePageView, serviceMetadata } from "@/components/ServicePageView";
import { loftisolering } from "@/content/pages-a";

export const metadata = serviceMetadata(loftisolering);

export default function Page() {
  return <ServicePageView page={loftisolering} />;
}
