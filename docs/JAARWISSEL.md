# Jaarwissel: de bedragen van een nieuw jaar invoeren

Een draaiboek voor één keer per jaar, meestal in december. Ook voor een wijziging op 1 juli. Het werkt voor een mens en voor een geautomatiseerde assistent. Volg de stappen op volgorde. Sla geen stap over zonder dat in de pull request te zeggen.

Hieronder staat "2027" als voorbeeld. Lees voor een ander jaar het jaar dat u invoert.

Wat er in algemene zin bij het bijwerken van bedragen hoort, staat in [ONDERHOUD.md](ONDERHOUD.md), hoofdstuk 2 en 3. Dit draaiboek zegt wat er bij een jaarwissel bij komt: de volgorde, de audit en wat de beheerder beslist.

## 0. Voor u begint

- De werkwijze staat in [AGENTS.md](../AGENTS.md).
- Lees in [PLANNING.md](PLANNING.md) wat er voor dit jaar al besloten is. Voorbeeld: de kinderopvangtoeslag van 2027 wacht tot de andere bedragen van 2027 er zijn (besluit van Ian Vriend, 23 november 2026).
- Lees de open issues met het label `bewaking`. Dat is de takenlijst:
  - het issue "Regeldata loopt af op … zonder opvolger" noemt elke parameter die nog een waarde voor het nieuwe jaar nodig heeft;
  - de andere issues noemen een nieuwe publicatie, met de link.
- Draai `npm ci`, `npm test`, `npm run audit` en `npm run audit:leidengeldwijzer`. Alles moet slagen voordat u iets verandert. Dan weet u dat een fout later door uw wijziging komt.

## 1. Eerst: wat nu al geldt

Gaat een issue over regels die **dit** jaar gelden (bijvoorbeeld een nieuwe versie van de Leidse beleidsregels 2026)? Doe dat eerst, in een eigen pull request. Een fout daarin raakt gebruikers nu al. Werkwijze: ONDERHOUD.md, hoofdstuk 3, "Een melding afhandelen".

## 2. Welke bestanden, en waar de bron staat

Maak per onderwerp een nieuw bestand naast het oude (ONDERHOUD.md, hoofdstuk 2, stap 2). Zet in het oude bestand `geldig_tot` op de dag ervoor, als dat nog niet zo is.

De kalender hieronder staat in `regels/bewaking.yaml` (besluit 48). De bewaking houdt elke week in één levend issue bij welke bronstroom binnen is, welke nu verwacht wordt en welke te laat is ("[bewaking] Jaarkalender"). JJJJ is het jaar van de ingang. Bestanden zonder einddatum (zoals `participatiewet/JJJJ-01.yaml`) tellen niet als nieuw bedrag voor de volgende ingang: maak voor elke ingang een eigen bestand.

<!-- kalender:begin -->
<!-- Gegenereerd met `npm run docs` uit regels/bewaking.yaml (kalender). Niet met de hand aanpassen. -->

| Bronstroom | Bestand in `regels/` | Waar | Ingang | Verwacht vanaf | Te laat na |
| --- | --- | --- | --- | --- | --- |
| Bijstandsnormen en bedragen Participatiewet | `landelijk/participatiewet/JJJJ-01.yaml` en `JJJJ-07.yaml` | Staatscourant, mededeling "gewijzigde bedragen" van SZW (zie publicaties), en wetten.overheid.nl | 1 januari | 15 november | 20 december |
| Bijstandsnormen en bedragen Participatiewet | `landelijk/participatiewet/JJJJ-01.yaml` en `JJJJ-07.yaml` | Staatscourant, mededeling "gewijzigde bedragen" van SZW (zie publicaties), en wetten.overheid.nl | 1 juli | 15 mei | 20 juni |
| WGA-premie (uniform verrekenen) | `landelijk/participatiewet/JJJJ-wga.yaml` | Staatscourant, Besluit gedifferentieerde premie Whk van het UWV (juni) | 1 januari | 1 juni | 30 september |
| AOW-bedragen | `landelijk/aow/JJJJ-01.yaml` en `JJJJ-07.yaml` | svb.nl, bedragen AOW (ook in de SZW-mededeling "gewijzigde bedragen", onderdeel AOW) | 1 januari | 15 november | 31 december |
| AOW-bedragen | `landelijk/aow/JJJJ-01.yaml` en `JJJJ-07.yaml` | svb.nl, bedragen AOW (ook in de SZW-mededeling "gewijzigde bedragen", onderdeel AOW) | 1 juli | 15 mei | 30 juni |
| Kinderbijslag | `landelijk/kinderbijslag/JJJJ-01.yaml` en `JJJJ-07.yaml` | svb.nl, bedragen kinderbijslag | 1 januari | 15 november | 31 december |
| Kinderbijslag | `landelijk/kinderbijslag/JJJJ-01.yaml` en `JJJJ-07.yaml` | svb.nl, bedragen kinderbijslag | 1 juli | 15 mei | 30 juni |
| Toeslagenwet (sociaal minimum) | `landelijk/toeslagenwet/JJJJ-01.yaml` en `JJJJ-07.yaml` | uwv.nl, sociaal minimum (ook in de SZW-mededeling "gewijzigde bedragen", onderdeel Toeslagenwet) | 1 januari | 15 november | 31 december |
| Toeslagenwet (sociaal minimum) | `landelijk/toeslagenwet/JJJJ-01.yaml` en `JJJJ-07.yaml` | uwv.nl, sociaal minimum (ook in de SZW-mededeling "gewijzigde bedragen", onderdeel Toeslagenwet) | 1 juli | 15 mei | 30 juni |
| Belasting (tarieven en heffingskortingen) | `landelijk/belasting/JJJJ.yaml` en `JJJJ-aow.yaml` | Belastingplan in het Staatsblad, en de tabellen van belastingdienst.nl | 1 januari | 15 november | 15 januari |
| Bijdrage Zorgverzekeringswet | `landelijk/belasting/JJJJ-zvw.yaml` | Staatscourant, regeling van VWS (november) | 1 januari | 15 oktober | 15 december |
| Zorgtoeslag (standaardpremie, percentages, vermogen) | `landelijk/zorgtoeslag/JJJJ.yaml` | Staatscourant (standaardpremie, vermogenstoets) en wetten.overheid.nl (percentages) | 1 januari | 1 oktober | 15 december |
| Huurtoeslag (Regeling huurtoeslaggrenzen) | `landelijk/huurtoeslag/JJJJ.yaml` | Staatscourant, Regeling huurtoeslaggrenzen, en wetten.overheid.nl | 1 januari | 1 oktober | 15 december |
| Kindgebonden budget (bedragen) | `landelijk/kindgebonden-budget/JJJJ.yaml` | Staatscourant, mededeling "gewijzigde bedragen" van SZW, en wetten.overheid.nl | 1 januari | 15 oktober | 20 december |
| Dienst Toeslagen (drempelinkomen en basishuur) | `landelijk/kindgebonden-budget/`, `zorgtoeslag/` en `huurtoeslag/JJJJ.yaml` | belastingdienst.nl, Toeslagenkaart en de brochures "Berekening zorgtoeslag/huurtoeslag/kindgebonden budget" | 1 januari | 1 november | 15 januari |
| Toeslagen algemeen (vermogen en schulden) | `landelijk/toeslagen/JJJJ.yaml` | belastingdienst.nl, vermogensgrenzen toeslagen en de drempel voor schulden in box 3 (Wet IB 2001, Bijstellingsregeling directe belastingen, eind december) | 1 januari | 15 november | 15 januari |
| Kinderopvangtoeslag | `landelijk/kinderopvang/JJJJ.yaml` | Staatsblad, Besluit kinderopvangtoeslag (soms meer dan één besluit per jaar) | 1 januari | 1 september | 1 december |
| Studiefinanciering (normbedragen) | `landelijk/studiefinanciering/JJJJ.yaml` | wetten.overheid.nl, Wet studiefinanciering 2000, art. 3.18 | 1 januari | 15 november | 31 januari |
| Gemeente Leiden | `gemeenten/leiden/JJJJ.yaml` | Gemeenteblad en CVDR van Leiden (zie lokaal), en gemeente.leiden.nl | 1 januari | 1 december | 15 februari |
| Vaste wetsregels | `landelijk/wml/`, `aow/2026.yaml` (leeftijd) en de vaste regels in `participatiewet/` | wetten.overheid.nl (zie wetten); de AOW-leeftijd ook op svb.nl | alleen bij een wetswijziging | | |

<!-- kalender:eind -->

Regels:

- Alleen officiële bronnen. Open de bron zelf. Neem de waarde letterlijk over. Alleen dan is de status `geverifieerd`.
- Een `citaat` neemt u woord voor woord over uit de nieuwe versie.
- Is een bedrag nog niet gepubliceerd? Laat het `ontbrekend`. Raad nooit en neem nooit het oude bedrag over. De app rekent dan met de laatste datum waarvoor alles bekend is, en toont een waarschuwing (ONDERHOUD.md, hoofdstuk 4).
- Komen de bedragen in delen binnen? Dat mag. Maak dan een pull request per onderwerp. Elke pull request noemt het issue dat hij sluit, met "Closes #87". Alleen dat Engelse woord sluit het issue vanzelf.
- De Leidse regels komen vaak later dan de landelijke. Tot die er zijn, gelden de regels van het oude jaar niet vanzelf door. Staat op de site van de gemeente dat de regels gelijk blijven? Neem die zin dan als bron op.

## 3. Een gewijzigde regel, niet alleen een bedrag

Lees bij elke nieuwe publicatie of er ook een voorwaarde, uitzondering of rekenvolgorde verandert. Voorbeelden: de Participatiewet in balans per 1 januari 2027, en de wijziging van de Wet op de huurtoeslag die BESLUITEN.md nummer 23 noemt.

- Voor 2027 staat er al een punt klaar in [PLANNING.md](PLANNING.md): de toeslagpartner volgens art. 3 Awir verandert. Beslis met de beheerder of Leidengeldwijzer daar een vraag voor krijgt.
- Een regel die met de wet vervalt (zoals de oude vrijlatingen n, r en y per 2027), krijgt `vervalt: true` in de regeldata. Zonder die markering ziet `RegelSet.rekendatum` hem als ontbrekend en rekent de app met de dag ervoor.
- Verandert de periode van de vrijlating, dan volgen de vragen en de uitkomst van Leidenwerkt die vanzelf (`vrijlatingMaanden` in `leidenwerkt/src/formulier.ts`). Alleen de keuze voor het oude onderdeel n noemt vast "de eerste 6 maanden".
- Kijk of de Belastingdienst een nieuwe brochure "Rekenregels en handleiding loonheffingen over bijstandsuitkeringen" heeft voor het nieuwe jaar. De brochure van 2024 geldt volgens de Belastingdienst voor 2025 en 2026. Klopt Q = max(0, AHK − P) nog (RECHT.md, "Bijstand naast werk")?
- Een gewijzigde regel hoort in de rekenkern, met tests en met een ingangsdatum (zie `packages/rekenkern/src/regimes.ts`).
- Leg de bron vast in [RECHT.md](RECHT.md).
- Verandert daardoor wat gebruikers zien: vraag dan eerst de beheerder (zie AGENTS.md).

## 4. Controleren

1. `npm test`. Een sprong van meer dan 10% heeft een `notitie` nodig, anders weigert de test het.
2. `npm run docs`. Dit maakt PROEFPERSONEN.md en de statustabel in RECHT.md opnieuw.
3. Veranderen snapshots? Verklaar elke wijziging in de pull request ([CONTROLE.md](CONTROLE.md), hoofdstuk 8).
4. `npm run audit` en `npm run audit:leidengeldwijzer`. De uitvoer van het oude jaar mag **niet** veranderen: die audits rekenen met een vaste datum in dat jaar. Verandert er toch iets, dan heeft u een bestand van het oude jaar geraakt.
5. `npm run typecheck` en `npm run test:e2e`.

## 5. De audit voor het nieuwe jaar

Besluit (BESLUITEN.md nummer 38): elk jaar heeft een eigen set proefpersonen met officiële bedragen. De set van het oude jaar blijft staan. Zo blijft het oude jaar gecontroleerd en wordt het nieuwe jaar apart getoetst.

Zodra Dienst Toeslagen de proefberekening voor het nieuwe jaar online heeft:

1. **Leidengeldwijzer** (`audit/leidengeldwijzer/personen.ts`). Vul voor dezelfde personen de proefberekening van het nieuwe jaar in. Gebruik dezelfde gegevens, met het toetsingsinkomen dat Leidengeldwijzer zelf schat. Leg de bedragen vast met een eigen bron ("Dienst Toeslagen, proefberekening toeslagen 2027", met de datum). Neem de grenzen uit de nieuwe tabellen van de gemeente (120%, 130% en 140%) als bron voor de Leidse regelingen.
2. **Leidenwerkt** (`audit/personen.ts` en `testgevallen/`). Maak voor een paar proefpersonen een kopie met `rekendatum` in het nieuwe jaar en de officiële bedragen van dat jaar.
3. **De eerste keer** moet de audit nog leren met twee rekendata te werken. Bouw dat zo:
   - een vaste rekendatum per jaar, bijvoorbeeld `REKENDATA = { 2026: "2026-11-21", 2027: "2027-01-15" }`;
   - de uitvoer per jaar in een eigen map, bijvoorbeeld `audit/uitvoer/2026/` en `audit/uitvoer/2027/`, en een rapport per jaar;
   - de verwachtingen per persoon per jaar;
   - de CI controleert alle jaren.
   Leg dit vast in `audit/README.md` en `audit/leidengeldwijzer/README.md`, en pas dit draaiboek aan als het anders is gebouwd.
4. Alle bedragen moeten binnen de tolerantie kloppen. Klopt iets niet? Zoek de oorzaak. Pas nooit de verwachting aan om de test te laten slagen.

## 6. Afronden

1. Werk bij:
   - [PLANNING.md](PLANNING.md): wat af is en wat nog wacht;
   - [RECHT.md](RECHT.md): bronnen en status;
   - [CHANGELOG.md](../CHANGELOG.md), onder "Nog niet uitgebracht";
   - de zin over 2027 in [README.md](../README.md), bij "Status".
2. Doe een gebruikerstest met personages ([CONTROLE.md](CONTROLE.md), hoofdstuk 6). Dat is de afspraak na het bijwerken van de bedragen voor een nieuw jaar.
3. Een nieuwe versie maakt de beheerder zelf. Zie AGENTS.md, "Een nieuwe versie".
4. Kijk op 2 januari of de CI nog slaagt. De browsertests rekenen met de datum van vandaag. Ontbreekt er dan nog een bedrag, dan toont de app een waarschuwing.

## Valkuilen

- **Het oude bestand vergeten af te sluiten.** Twee bestanden die allebei op 1 januari gelden, geeft een fout bij `npm run regels`.
- **Bedragen zonder vakantiegeld of met vakantiegeld.** De bijstandsnormen in `regels/` zijn met vakantietoeslag. De tabellen van de gemeente Leiden zijn zonder vakantiegeld. De rekenkern rekent dat om. Neem de waarde over zoals de bron hem geeft, en controleer de `omschrijving` van de parameter.
- **Een jaarbedrag als maandbedrag.** Kijk naar de `eenheid` van de parameter.
- **Een nieuw besluit dat een eerder besluit van hetzelfde jaar wijzigt.** Bij de kinderopvangtoeslag gebeurt dat vaak. Gebruik de laatste versie, en noem beide in de bron.
- **De audit van het oude jaar verandert.** Dat mag niet (zie stap 4).
