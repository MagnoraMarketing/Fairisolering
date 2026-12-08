import { ServicePageView, serviceMetadata } from "@/components/ServicePageView";
import { besparelse } from "@/content/pages-b";

export const metadata = serviceMetadata(besparelse);

export default function Page() {
  return <ServicePageView page={besparelse} />;
}
