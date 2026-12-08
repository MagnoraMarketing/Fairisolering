import { ServicePageView, serviceMetadata } from "@/components/ServicePageView";
import { fradrag } from "@/content/pages-b";

export const metadata = serviceMetadata(fradrag);

export default function Page() {
  return <ServicePageView page={fradrag} />;
}
