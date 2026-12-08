import { ServicePageView, serviceMetadata } from "@/components/ServicePageView";
import { tilskud } from "@/content/pages-b";

export const metadata = serviceMetadata(tilskud);

export default function Page() {
  return <ServicePageView page={tilskud} />;
}
