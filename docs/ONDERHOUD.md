# Onderhoud

## 1. Werken via pull requests

Niemand pusht rechtstreeks naar `main`. Elke wijziging gaat via een pull request. De CI draait de tests en de audit, en plaatst een overzicht van de gewijzigde parameters en het effect op de proefpersonen.

Er is één beheerder, Ian Vriend, die werkt met twee AI-assistenten: assistent 1 bouwt, assistent 2 controleert (werkwijze: [AGENTS.md](../AGENTS.md)). Een tweede menselijke beoordelaar is er niet. De controle leunt op de tests, de audit en de vergelijking met officiële bronnen ([CONTROLE.md](CONTROLE.md)).

`main` is beschermd met een regel op GitHub (ruleset "main beschermen"): samenvoegen kan alleen via een pull request waarvan de CI-check `test` slaagt. Rechtstreeks pushen, force-pushen en verwijderen van `main` zijn geblokkeerd. `.github/CODEOWNERS` noemt de beheerder als eigenaar van de regeldata, de rekenkern, de proefpersonen, de scripts en de CI. Bij een tweede beheerder: het aantal verplichte goedkeuringen in de regel op 1.

## 2. Bedragen bijwerken

Bedragen veranderen meestal op **1 januari** en **1 juli**, maar niet altijd. De wekelijkse bewaking (hieronder) meldt nieuwe publicaties. Voor de jaarwissel is er een draaiboek met de volgorde, de bronnen per onderwerp en de audit: [JAARWISSEL.md](JAARWISSEL.md).

1. **Zoek de officiële publicatie.**
   - Bijstandsnormen en vrijlatingen: de mededeling in de Staatscourant "gewijzigde bedragen per 1 januari/1 juli" en de wettekst op wetten.overheid.nl (de redactie zet nieuwe bedragen tussen haken: "[Red: per 1 juli 2026: € 289,00]").
   - Belasting: belastingdienst.nl, "Voorlopige aanslag [jaar]: tarieven en heffingskortingen".
   - Toeslagen: de brochures "Berekening zorgtoeslag/huurtoeslag/kindgebonden budget/kinderopvangtoeslag [jaar]" van Dienst Toeslagen (belastingdienst.nl → brochures en publicaties), de Regeling huurtoeslaggrenzen en de standaardpremie in de Staatscourant, het Besluit kinderopvangtoeslag in het Staatsblad.
   - Kinderbijslag: svb.nl, bedragen kinderbijslag.
   - Leiden: het Gemeenteblad (zoek.officielebekendmakingen.nl, Gemeenteblad van Leiden), lokaleregelgeving.overheid.nl (zoeken op "Leiden") en leiden.nl. Leiden.nl loopt vaak achter op een besluit.
2. **Maak een nieuw bestand** naast het oude, bijvoorbeeld `regels/landelijk/participatiewet/2027-07.yaml`. Kopieer het vorige bestand en pas aan: `geldig_van`, `geldig_tot` (laatste dag of leeg), per parameter de `waarde`, `bron` en `status`. Heeft een parameter een `citaat` (de letterlijke tekst die de app in de pop-up bij de bron toont), neem dan de tekst over uit de nieuwe versie, woord voor woord, met de nieuwe bedragen. Zet in het vorige bestand `geldig_tot` op de dag ervoor.
   **Eén citaat, één bron.** Het hele citaat staat letterlijk op de pagina van zijn eigen link. Steunt een regel op twee bronnen, zet de tweede dan in `notitie` of in een eigen citaat. Na een wetswijziging: link naar de geldende tekst (wetten.overheid.nl of lokaleregelgeving.overheid.nl), niet naar de wijzigingswet.
3. **Status:** `geverifieerd` alleen als u de officiële bron zelf hebt geopend en de waarde letterlijk hebt overgenomen. Anders `onbevestigd`. Onbekend: `ontbrekend` zonder waarde.
4. **Sprong van meer dan 10%?** Zet in `notitie` waarom (bijvoorbeeld een wetswijziging). Zonder notitie weigert de CI het.
   **Getal en citaat.** Een `geverifieerd` bedrag, percentage of aantal met een citaat moet letterlijk in dat citaat staan ("1.448,05", "2.716", "8,05" of "twaalf"). Zo valt een tikfout bij het overnemen op. Is het getal berekend uit het citaat, zet dan in `afgeleid` hoe (bijvoorbeeld "804 maanden = 67 jaar × 12"). Schijven en tabellen (zoals de kinderopvangtabel) vallen niet onder deze controle.
5. **Controleer:** `npm test`. Daarna `npm run docs` (statustabel en proefpersonen bijwerken) en, als snapshots veranderen, een verklaring in de pull request (`docs/CONTROLE.md`, hoofdstuk 8).
6. **Pull request** openen; na goedkeuring zet de CI de nieuwe versie online.

Een gewijzigde **regel** (voorwaarde, uitzondering, rekenvolgorde) hoort in de rekenkern, met tests. Voor de bijstand: een nieuw regime in `packages/rekenkern/src/regimes.ts` met een ingangsdatum en de regels in `packages/rekenkern/src/modules/vrijlating.ts`.

## 3. Bewaking van wet- en regelgeving

`.github/workflows/bewaking.yml` draait elke maandag (en met de hand via **Actions → Bewaking wet- en regelgeving → Run workflow**). Wat er bewaakt wordt staat in `regels/bewaking.yaml`:

- **Wetten** (Basiswettenbestand, SRU van zoekservice.overheid.nl): Participatiewet, Regeling Participatiewet, Wet en Besluit op de huurtoeslag, Wet op de zorgtoeslag, Wet op het kindgebonden budget, Algemene Kinderbijslagwet, Wet kinderopvang, Besluit kinderopvangtoeslag, Wet IB 2001, Wet LB 1964, Awir, Algemene Ouderdomswet, Toeslagenwet, Wet minimumloon, Zorgverzekeringswet en Wet studiefinanciering 2000. Een test controleert dat elke groep bedragen in `regels/` (het deel van de naam voor de eerste punt, zoals `pw.` of `wsf.`) een bron in de bewaking heeft.
- **Publicaties** (SRU van repository.overheid.nl): bijstandsbedragen, Regeling huurtoeslaggrenzen, standaardpremie, Besluit kinderopvangtoeslag, kindgebonden budget, Belastingplan, Participatiewet in balans.
- **Leiden** (CVDR en Gemeenteblad): titels met woorden als bijstand, inkomenstoeslag, Sleutelpas, kwijtschelding, indexering, bedragen. Het Gemeenteblad geeft ook besluiten die niet in de CVDR komen, zoals een collegebesluit met nieuwe bedragen. Staat hetzelfde besluit in beide (zelfde titel, binnen 30 dagen), dan komt er één issue; een tweede wijziging uit dezelfde bron geeft altijd een eigen issue. Titels met "omgevingsvergunning" of "toezichthouders" tellen niet mee (`titel_niet`).
- **De bronnen zelf** (`scripts/bronnen.ts`): controleert elke link uit de regeldata, `citaten.ts` en de broncode van de apps, en of bij elke webpagina (geen pdf) de letterlijke tekst er nog op staat. Zo valt een gewijzigd bedrag of zin op een pagina op, ook zonder nieuwe regeling. De controle vergelijkt zonder leestekens en per zin. Een bedrag blijft altijd bij zijn zin. Stukken korter dan 40 tekens zonder bedrag slaat de controle over. Komt de tekst op een pagina pas met JavaScript, zet het adres dan in `bronnen_overslaan`: dan wordt alleen de link gecontroleerd. Staat een stukje citaat op de pagina niet als tekst (bijvoorbeeld een formule als plaatje), zet het dan in `tekst_niet_op_pagina`.
- **Jaarkalender** (`kalender` in `regels/bewaking.yaml`, `scripts/kalender.ts`, besluit 48): per bronstroom welke parameters hij raakt, op welke ingangsdatum, vanaf wanneer de nieuwe bedragen verwacht worden en wanneer ze te laat zijn. Eén levend issue, "[bewaking] Jaarkalender", toont elke week per ingangsdatum wat binnen is, wat nu verwacht wordt en wat te laat is (ontbrekend, verlopen of onbevestigd). Een reactie op dat issue komt alleen als een bronstroom "nu verwacht" of "te laat" wordt, of als er een aanwijzing bij komt: een nieuwe publicatie die dezelfde parameters raakt, of een pagina zonder zoekdienst die het nieuwe jaar noemt (`pagina`). Vaste wetsregels hebben `ritme: wet`. Een test controleert dat elke parameter die niet vervalt onder een bronstroom valt. De tabel in JAARWISSEL.md komt uit de kalender (`npm run docs`).
- **Tijdelijke linkfouten** (5xx, time-out, niet bereikbaar) staan in één levend issue, "[bewaking] Links met een tijdelijke fout", met het aantal weken op rij. Een reactie komt pas als een link twee weken op rij faalt. Een link die niet meer bestaat (404, 410) en een veranderd citaat krijgen elk een eigen issue: dat is het logboek dat het is nagelezen.

**Niet stil falen.** De bewaking zoekt vanaf de dag voor de laatste geslaagde geplande run, minstens 8 en hoogstens 90 dagen terug. Een gemiste week gaat zo niet verloren. Een antwoord van een zoekdienst zonder aantal resultaten, of met meer dan 50 resultaten, wordt een fout in het issue "[bewaking] Zoekdienst gaf een fout", en niet "niets nieuws".

**60 dagen:** GitHub zet een geplande workflow zonder melding uit na 60 dagen zonder activiteit in de repository. Na een stille periode: controleren bij **Actions → Bewaking wet- en regelgeving**, en zo nodig weer aanzetten.

Elke vondst wordt een issue met het label `bewaking`. Er komt nooit twee keer een issue voor dezelfde vondst (de sleutel staat onzichtbaar in het issue).

### Een melding afhandelen

1. Open de link in het issue en lees wat er verandert, en per wanneer.
2. Raakt het de app niet (bijvoorbeeld een wijziging over BES-eilanden of jongeren onder 21)? Sluit het issue met een korte reden.
3. Verandert een **bedrag**: werk de regeldata bij (stappen in hoofdstuk 2) en verwijs in de pull request naar het issue met "Closes #12". GitHub sluit het issue dan vanzelf bij het samenvoegen. Een Nederlands woord als "Sluit" werkt daarvoor niet.
4. Verandert een **regel**: noteer het in `docs/RECHT.md` (deel 4, open vragen), bouw het in de rekenkern met tests, en leg de bron vast in `docs/RECHT.md` (deel 1 of 2).
5. Twijfel over de betekenis? Zet het issue op "vraag" en vraag het na bij de gemeente of een sociaal raadsman.
6. Meldt de bewaking een **fout van de zoekdienst**: controleer de bronnen met de hand; is de zoekdienst veranderd, pas dan `regels/bewaking.yaml` of `scripts/bewaking.ts` aan.

## 4. Waarschuwing in de app

Ligt de datum van vandaag na de laatste geldige regeldata (of ontbreekt een bedrag voor vandaag), dan rekent de app met de meest recente datum waarvoor alles bekend is en toont een duidelijke waarschuwing: met welke datum is gerekend en voor welke onderdelen de bedragen van vandaag nog ontbreken.

Dat geldt voor beide rekenhulpen. Leidengeldwijzer gebruikt `RegelSet.rekendatum` in de rekenkern: vandaag, of anders het laatste einde van een maand waarop alle bedragen bekend zijn. Leidenwerkt zoekt de laatste datum waarop de bijstand en het loon te berekenen zijn. Gaat er bij het rekenen toch iets mis, dan toont een vangnet (`Vangnet` in packages/ui) een melding in plaats van een witte pagina. De browsertests "na de jaarwissel zonder nieuwe bedragen" rekenen met een datum ver na de regeldata.

Bedragen gelden altijd per datum. Een oud bestand blijft staan; zo kan de app ook voor een eerdere periode rekenen.

## 5. Gebruikerstest

Een gebruikerstest met personages hoort bij elke nieuwe versie met wijzigingen in vragen, teksten of de uitkomst, en bij het bijwerken van de bedragen voor een nieuw jaar. De werkwijze en de opdracht staan in [CONTROLE.md](CONTROLE.md), hoofdstuk 6.

## 6. Teksten schrijven

**Documentatie** (README, `docs/`, commentaar in de code) is naslag voor beheerders en ontwikkelaars. Schrijf neutraal en kort: feiten, lijsten en tabellen. Geen vragen aan de lezer ("Wilt u …?"), geen uitleg vooraf van wat iets niet is, en niets twee keer. Wat hieronder staat over A2 en de u-vorm geldt voor de teksten in de apps.

Alle teksten in de rekenhulp zijn in A2-Nederlands, in de stijl van ASD-STE100 (besluit 7 in [BESLUITEN.md](BESLUITEN.md)):

- Korte zinnen. Eén boodschap per zin.
- Gewone woorden. Eén woord per begrip (besluit 8).
- "U" en de actieve vorm.
- Geen bijzinnen als het zonder kan. Geen puntkomma.
- Een stuk zin zonder werkwoord ("Hulp bij de kosten van …") wordt een hele zin.

De audit controleert een deel hiervan, zoals de puntkomma ([audit/README.md](../audit/README.md)). Een tekst die in Leidenwerkt en Leidengeldwijzer hetzelfde is, pas je in beide apps tegelijk aan.
