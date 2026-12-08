# SEO- og konkurrentanalyse – Fair Isolering

_Udarbejdet: december 2026. Grundlag: Google-søgninger (dansk SERP) på kernesøgeord, gennemgang af rangerende sider og offentligt tilgængelige data. Udviklingsmiljøet havde ikke adgang til betalte SEO-værktøjer (Ahrefs/Semrush). Søgevolumener og backlinkdata er derfor ikke målt her. De skal valideres i Google Search Console og Ahrefs/Semrush, når sitet er live._

## 1. Hvem rangerer i dag?

Søgeresultaterne på kernesøgeordene (_hulmursisolering_, _hulmursisolering pris_, _loftisolering pris_, _efterisolering_, _håndværkerfradrag isolering_) domineres af fire typer aktører:

| Type | Eksempler (observeret i SERP) | Styrker | Svagheder |
|---|---|---|---|
| **Videns-/autoritetssider** | bolius.dk, sparenergi.dk, skat.dk | Meget høj domæneautoritet, grundigt og neutralt indhold | Ingen konvertering. Henviser blot til "få et tilbud" |
| **Energiselskaber og portaler** | nrgi.dk, strømtilbud.dk, energisparebygning.dk, selectra.dk | Brede guides med "2026" i titlen, stærk intern linkning | Generisk indhold, lead sælges videre, ingen faglig vurdering |
| **Markedspladser og bureauer** | handyhand.dk, krak.dk, degulesider.dk | Store mængder pris-data-sider ("hvad koster X m² loft") | Tyndt, autogenereret indhold. Brugeren møder mange tilbud uden kvalitetssikring |
| **Isoleringsfirmaer** | KLH Isolering, DN Isolering, Isolering24, A‑Z Isolering, Skjern Isolering, jeresisolering.dk, isoventi.dk, hovmandenergi.dk | Lokal relevans, Trustpilot-profiler, autorisationer (Rockwool/Paroc) | Forældet design, få eller ingen beregnere, korte servicesider, lange formularer, svag mobiloplevelse |

### Typiske titel- og H1-mønstre

- `Hulmursisolering 2026 – pris, fordele og tilskud` (portaler sætter årstal i titlen for at øge CTR)
- `Hulmursisolering » Alt du bør vide om hulmursisolering – 2026`
- `Hvad er hulmursisolering? Sådan fungerer det` (spørgsmålsform matcher informationssøgninger)
- Firmaer: `Hulmursisolering | [Firmanavn] | Gratis tilbud` (kort, svag differentiering)

H2-strukturen hos de bedste sider dækker typisk: _hvad er det → egnede huse → materialer → pris → besparelse → fradrag/tilskud → FAQ_.

### Leadformularer og CTA'er hos konkurrenterne

- "Få et gratis og uforpligtende tilbud" er standard-CTA'en hos næsten alle.
- Formularerne har ofte 8-12 felter og ingen forventningsafstemning om pris.
- Prisberegnere ses primært hos markedspladser (Handyhand), og de beregner ud fra brugerens egne gæt på m². **Ingen af de observerede isoleringsfirmaer henter bygningsdata fra BBR automatisk.**
- Telefonnummer ligger sjældent som sticky CTA på mobil.

### Lokal SEO

- Firmaerne rangerer lokalt via Google Business Profile og Krak/De Gule Sider-opslag.
- Geografiske landingssider er ofte tynde "doorway"-sider med samme tekst og nyt bynavn. Google straffer det mønster.

### Blogindhold

- Portalerne vinder på informationssøgninger ("hvad koster", "kan det betale sig", "tegn på dårlig isolering").
- Firmaernes blogs er korte (300-500 ord), sjældent opdaterede og uden kilder.

### Backlinks

Kunne ikke måles direkte. Erfaringsmæssigt har firmasiderne få, lokale links (Krak, leverandør-forhandlerlister, Trustpilot). Portalerne har store linkprofiler. Se forslag til linkbuilding i afsnit 5.

## 2. Muligheder for Fair Isolering (gaps)

1. **BBR-baseret prisberegner**: konkret, personlig pris på 60 sekunder. Det er en klar differentiering, som ingen af de observerede firmaer tilbyder, og et stærkt linkbart aktiv.
2. **Ærlig, kildebaseret økonomi**: tydelig skelnen mellem håndværkerfradrag, Energirenoveringspuljen og energiselskabernes ordninger. Flere konkurrenter blander dem sammen eller lover tilskud, der ikke findes (fx den nedlagte "Bygningspulje").
3. **Besparelsesberegner med gennemsigtige forudsætninger** (U-værdier, graddage, varmepris) i stedet for løse "spar op til 70 %"-påstande.
4. **Egnethed før salg**: indhold om, hvornår hulmursisolering _ikke_ er den rigtige løsning (massive mure, fugt, træfacader). Det skaber tillid og matcher E-E-A-T.
5. **Geo-sider med reelt lokalt indhold**: typisk byggeskik i området, frem for bynavn-udskiftning.
6. **Mobil-først konverteringsrejse**: sticky CTA, klik-for-at-ringe og korte formularer.

## 3. Søgeordsstrategi

Søgeordene er grupperet efter intention. Volumen skal valideres i Google Keyword Planner/Ahrefs ved lancering.

| Klynge | Primært søgeord | Sekundære søgeord | Intention | Landingsside |
|---|---|---|---|---|
| Hulmur | hulmursisolering | isolering af hulmur, hulmursisolering granulat, hulmursisolering papiruld | Kommerciel/info | `/hulmursisolering` |
| Hulmur pris | hulmursisolering pris | hvad koster hulmursisolering, hulmursisolering pris pr m2 | Transaktionel | `/hulmursisolering/pris` |
| Loft | loftisolering | isolering af loft, efterisolering loft, loftisolering pris | Kommerciel | `/loftisolering` |
| Efterisolering | efterisolering | efterisolering af hus, efterisolering af ydervægge | Kommerciel/info | `/efterisolering` |
| Ældre huse | isolering af gammelt hus | isolering murermestervilla, isolering af 30'er hus | Info/kommerciel | `/isolering-af-aeldre-huse` |
| Energi | energioptimering af bolig | energirenovering hus, energiforbedring | Info | `/energioptimering` |
| Tilskud | tilskud til isolering | energitilskud 2026, energirenoveringspuljen | Info | `/tilskud-til-isolering` |
| Fradrag | håndværkerfradrag isolering | håndværkerfradrag 2026, grøn håndværkerfradrag | Info | `/haandvaerkerfradrag-isolering` |
| Besparelse | hvor meget kan man spare ved isolering | besparelse hulmursisolering, kan isolering betale sig | Info | `/besparelse-ved-isolering` |
| Lokal | hulmursisolering [by], isolering [by] | isoleringsfirma [by] | Lokal transaktionel | `/isolering/[omraade]` |
| Long tail | tegn på dårlig isolering, hvor lang tid tager hulmursisolering … | – | Info | `/viden/[artikel]` |

### On-page principper

- Én primær søgeordsklynge pr. URL, så siderne ikke kannibaliserer hinanden.
- Title ≤ 60 tegn med søgeord forrest og "2026" kun hvor indholdet faktisk er årsspecifikt.
- Meta description 140-155 tegn med konkret værdi og CTA.
- H1 = sidens løfte. H2'erne følger brugerens beslutningsrejse.
- Hver side linker til beregneren og til 2-4 relaterede sider (hub-and-spoke).
- FAQ med `FAQPage`-schema kun hvor spørgsmålene står synligt på siden.

## 4. Konverteringsstrategi (CRO)

- Primær konvertering: **beregning → lead** (adresse → BBR → pris → kontaktinfo).
- Sekundær: kontaktformular (3 felter + valgfri besked) og klik på telefonnummer.
- Mikrokonverteringer, der måles: `calculator_start`, `calculator_address_selected`, `calculator_result`, `generate_lead`, `phone_click`.
- Tillidselementer tæt på CTA: vejledende pris uden binding, ingen videresalg af data og kun verificerede anmeldelser.

## 5. Off-page og lokal SEO (efter lancering)

1. Opret og optimér Google Business Profile med kategori "Isoleringsfirma", serviceområder, billeder af egne opgaver og anmeldelser.
2. Ensartet NAP (navn, adresse, telefon) på Krak, De Gule Sider, Trustpilot, Proff og leverandørernes forhandlersøgere (Rockwool/Paroc/Knauf, hvis autoriseret).
3. Del prisberegneren med lokale grundejerforeninger og boligbloggere. Den er et linkbart værktøj.
4. Månedlig artikel baseret på egne data (fx "gennemsnitlig vægareal for murermestervillaer i vores beregner").
