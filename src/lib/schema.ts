import { site } from "@/config/site";
import { areas } from "@/content/areas";

/** Schema.org – LocalBusiness (HomeAndConstructionBusiness). Kun felter med reelle data medtages. */
export function organizationSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "HomeAndConstructionBusiness",
    "@id": `${site.url}/#organization`,
    name: site.name,
    url: site.url,
    logo: `${site.url}/icon.svg`,
    image: `${site.url}/opengraph-image`,
    description: site.description,
    ...(site.phone && { telephone: site.phone }),
    ...(site.email && { email: site.email }),
    ...(site.cvr && { vatID: `DK${site.cvr}` }),
    ...(site.street && {
      address: { "@type": "PostalAddress", streetAddress: site.street, postalCode: site.postalCode, addressLocality: site.city, addressCountry: "DK" },
    }),
    areaServed: areas.map((a) => ({ "@type": "AdministrativeArea", name: a.name })),
    knowsAbout: ["Hulmursisolering", "Loftisolering", "Efterisolering", "Energirenovering"],
    priceRange: "$$",
  };
}

export function serviceSchema(opts: { name: string; description: string; path: string; serviceType: string }) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: opts.name,
    serviceType: opts.serviceType,
    description: opts.description,
    url: `${site.url}${opts.path}`,
    provider: { "@id": `${site.url}/#organization` },
    areaServed: { "@type": "Country", name: "Danmark" },
  };
}
