import { ServicePageView, serviceMetadata } from "@/components/ServicePageView";
import { energioptimering } from "@/content/pages-b";

export const metadata = serviceMetadata(energioptimering);

export default function Page() {
  return <ServicePageView page={energioptimering} />;
}
