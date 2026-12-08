# Sitemap og informationsarkitektur

Princip: hver side ejer én søgeintention (se keyword-mapping i `01-seo-og-konkurrentanalyse.md`). Alle sider fører mod prisberegneren eller tilbudsformularen.

```
/                                   Forside (12 sektioner, adressefelt i hero → beregner)
├── /prisberegner                   BBR-prisberegner (5 trin + leadformular)
├── /hulmursisolering               Hovedside: hulmursisolering            [Service + FAQ schema]
│   └── /hulmursisolering/pris      "pris på hulmursisolering" + beregner  [Service + FAQ]
├── /loftisolering                  Loftisolering
├── /efterisolering                 Udvendig/indvendig efterisolering
├── /isolering-af-aeldre-huse       Ældre huse (før 1960, massive mure)
├── /energioptimering               Samlet energiforbedring / energimærke
├── /tilskud-til-isolering          Tilskud (Bygningspuljen m.fl. – kun faktuelle, kildeangivne oplysninger)
├── /haandvaerkerfradrag-isolering  Håndværkerfradrag 2026 + regneeksempel
├── /besparelse-ved-isolering       Besparelsesberegner (U-værdi × areal × graddage)
├── /isolering                      Områdeoversigt
│   └── /isolering/[omraade]        6 områdesider med unikt lokalt indhold (byggeskik, boligmasse, FAQ)
│                                   – ingen "doorway"-sider pr. postnummer
├── /viden                          Videnscenter (blog)
│   ├── /viden/kategori/[kategori]  Priser & økonomi · Hulmur · Fradrag & tilskud · Gode råd
│   └── /viden/[slug]               Artikler [Article + Breadcrumb + evt. FAQ schema]
├── /om-os · /kontakt
├── /privatlivspolitik · /cookiepolitik
├── /tak                            Tak-side (noindex) – conversion-event
└── /admin/*                        Administration (login, noindex, ikke i sitemap)
```

## Intern linkning
- Header-menu: Løsninger ▾ · Priser & økonomi ▾ · Viden · Om os · Kontakt + CTA "Beregn din pris".
- Footer: alle service-, økonomi- og områdesider.
- Hver serviceside har "Læs også" (3–4 relaterede sider) og en sticky beregner-boks.
- Artikler linker kontekstuelt til service-/prissider (pengesider) – blogindhold bygger autoritet til dem.
- Mobil: sticky bund-CTA (Beregn pris / Ring) på alle offentlige sider.

## Konverteringspunkter (målt via dataLayer)
| Event | Hvor |
|---|---|
| `calculator_start` | Fokus i adressefelt (hero, beregner) |
| `calculator_address_selected` | Adresse valgt – BBR hentes |
| `cta_click` | Klik på primære CTA'er |
| `calculator_result` | Prisvisning |
| `generate_lead` | Lead gemt (beregner, kontakt, servicesider) → Google Ads-konvertering |
| `phone_click` | Klik på telefonnummer |
