import { ServicePageView, serviceMetadata } from "@/components/ServicePageView";
import { efterisolering } from "@/content/pages-a";

export const metadata = serviceMetadata(efterisolering);

export default function Page() {
  return <ServicePageView page={efterisolering} />;
}
