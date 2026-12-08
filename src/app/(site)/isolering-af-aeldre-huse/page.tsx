import { ServicePageView, serviceMetadata } from "@/components/ServicePageView";
import { aeldreHuse } from "@/content/pages-b";

export const metadata = serviceMetadata(aeldreHuse);

export default function Page() {
  return <ServicePageView page={aeldreHuse} />;
}
