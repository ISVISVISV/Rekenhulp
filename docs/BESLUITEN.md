# Besluiten

De keuzes die het hele project vormen, met de reden. Wie iets wil veranderen, leest hier eerst waarom het is zoals het is.

**Wat hier hoort:** een keuze die het hele project raakt en die u over een jaar nog wilt weten. Een keuze over één scherm, één tekst of één regeling hoort in de pull request en de CHANGELOG, of bij een rekenregel in [RECHT.md](RECHT.md). Die staan hieronder kort, zodat de nummers in de code blijven kloppen. Nieuwe besluiten komen onderaan, met het volgende nummer.

| # | Besluit | Reden |
| --- | --- | --- |
| 1 | **Alles draait in de browser.** Geen server, geen cookies, geen verzoeken naar buiten. | De gebruiker vult inkomen en gezinssituatie in. Wat het apparaat niet verlaat, kan niet lekken. Een test bewaakt het. Ook kost een server beheer en geld; gratis statische hosting volstaat. Gevolg: de rekenkern is in TypeScript, en een nieuwe regel vraagt een nieuwe bouw. |
| 2 | **Bedragen staan in `regels/`, niet in de code.** Elke parameter heeft een bron, een geldigheidsperiode en een status. | Bedragen veranderen twee keer per jaar. Zo is bijwerken een wijziging in data, en is elk bedrag terug te volgen tot zijn bron. Een verkeerd of verouderd bedrag is het grootste risico. De rekenkern weigert te rekenen met `ontbrekend` en markeert `onbevestigd` in de uitkomst. Iemand zonder kennis van programmeren kan zo ook een wijziging voorstellen. |
| 3 | **Alleen officiële bronnen.** De bouw weigert andere domeinen. | Rekensites spreken elkaar tegen. Een bedrag dat niet officieel te bevestigen is, hoort er niet in. |
| 4 | **Liever "niet berekend" dan een schatting.** Ontbreekt een bedrag, dan zegt de rekenhulp dat. | Een verzonnen bedrag ziet eruit als een echt bedrag. |
| 5 | **Geld als decimale getallen** (decimal.js), nooit als zwevendekommagetal. | Afrondfouten van centen zijn in een berekening van een uitkering niet uit te leggen. |
| 6 | **De rekenkern staat los van de app** en levert bij elk bedrag zijn rekenstappen en gebruikte regels. | De uitleg in de app kan dan niet afwijken van de berekening, en de kern is zonder browser te testen. |
| 7 | **Taalniveau A2, u-vorm, bedragen per maand.** Korte uitleg staat altijd onder de vraag. Langere uitleg staat achter de tekstknop "Meer uitleg". (Bijgewerkt op 23 november 2026. Eerst was het B1, met uitleg achter een i-knop. De regels voor teksten staan in ONDERHOUD.md, hoofdstuk 6.) | De doelgroep moet de vraag kunnen lezen zonder de uitleg; wie meer wil weten, klikt. Een tekstknop is duidelijker dan een i-knop. |
| 8 | **Eén term per begrip.** Huisgenoten, rekenhulp, kinderopvang, inkomen per jaar, instelling, "uw contactpersoon bij de gemeente". | Twee woorden voor hetzelfde ding lezen als twee dingen. |
| 9 | **Eén antwoord bovenaan, per periode.** Geen overzicht per maand van het eerste jaar. | Het overzicht per maand gaf meer nuance dan de gebruiker nodig heeft en leidde af van het antwoord. |
| 10 | **Leidse regelingen als melding, niet als bedrag** (behalve de vergoeding van de eigen bijdrage kinderopvang). | De gemeente beslist per aanvraag; de rekenhulp kan het recht niet vaststellen. Een melding met bron zegt wat er kan veranderen. |
| 11 | **Werkkosten gaan niet van het inkomen voor de bijstand af.** Ze staan als aparte post onder "Wat eraf gaat". | Art. 31 en 32 Participatiewet kennen geen aftrek van kosten. Zie RECHT.md, deel 1. |
| 12 | **De vrijlating per periode tonen**, met de zin dat de gemeente beslist. | De vrijlating is tijdelijk en de gemeente heeft beleidsvrijheid; één bedrag zou te gunstig of te ongunstig zijn. |
| 13 | **Toeslagen op basis van een geschat jaarinkomen**, met de bijstand teruggerekend naar bruto. | Dienst Toeslagen rekent met het bruto jaarinkomen; de bijstand is netto. De schatting staat als aanname bij de uitkomst. |
| 14 | **Wijzigingen via pull requests, met tests en een overzicht van gewijzigde parameters.** | Een fout in een bedrag moet opvallen voordat ze online staat. |
| 15 | **Alleen verzonnen gegevens** in tests, proefpersonen en officiële rekenhulpen. | Er horen geen persoonsgegevens in een openbare repository of in een test. |
| 30 | **Licentie EUPL-1.2.** (Vastgelegd bij de start, november 2026.) | Copyleft: verbeteringen blijven open, ook bij een aangepaste webversie. Er is een officiële Nederlandse tekst, de licentie is gangbaar bij Nederlandse overheden, en verenigbaar met onder meer GPL en AGPL. **Overwogen:** AGPL-3.0 (vergelijkbaar, minder gangbaar bij overheden), GPL-3.0 (dekt gebruik via het web minder goed af), Apache-2.0 (geen copyleft). |
| 31 | **Netto loon via de jaarberekening** van de inkomstenbelasting (schijven min algemene heffingskorting en arbeidskorting), niet via de loonheffingstabellen. (Vastgelegd bij de start, november 2026.) | De tabellen zijn groot en zijn geen open data. De jaarberekening komt voor een heel jaar op hetzelfde uit en is uit te leggen. Een test vergelijkt de uitkomst met de tabellen (verschil hoogstens € 0,18 per maand). De app zegt dat de loonstrook een paar euro kan afwijken. |
| 34 | **De documentatie zegt eerlijk hoe er wordt gecontroleerd: er is één beheerder en nog geen tweede beoordelaar.** (23 november 2026) | Er stond dat een beheerder elke wijziging goedkeurt. De regel op GitHub vraagt 0 goedkeuringen, en wie alleen is, kan zijn eigen pull request niet goedkeuren. Wat er staat, moet kloppen. **Uitbreiden:** komt er een tweede beheerder, zet dan het aantal verplichte goedkeuringen op 1 en pas ONDERHOUD.md aan. |
| 38 | **Een draaiboek voor de jaarwissel, en een audit per jaar.** De bedragen van een nieuw jaar volgen [JAARWISSEL.md](JAARWISSEL.md). Elk jaar krijgt een eigen set proefpersonen met officiële bedragen, naast die van het oude jaar. De afspraken voor commits en pull requests staan in AGENTS.md. AGENTS.md wijst de weg voor wie werk overneemt. (24 november 2026) | De jaarwissel gebeurt één keer per jaar, en dus vergeet je hoe het moet. Er is één beheerder: het werk moet over te dragen zijn, ook aan een geautomatiseerde assistent zonder voorkennis. De audit rekende met een vaste datum in 2026. Zonder eigen set voor 2027 zou niets de nieuwe bedragen toetsen aan een officiële berekening. Met een set per jaar blijft het oude jaar gecontroleerd. AGENTS.md is een gangbare, tool-neutrale naam voor zo'n wegwijzer. Er staat geen naam van een AI-hulpmiddel in. **Terugdraaien:** de inhoud staat ook in de gewone documenten; AGENTS.md kan weg zonder dat er iets verloren gaat. |

## Kleinere keuzes

Kort, met waar het meer staat. De volledige tekst staat in de geschiedenis van dit bestand (tot 29 november 2026).

- **16.** Kinderalimentatie staat bij de kinderen, als ja/nee-vraag met daarna het bedrag. Ander inkomen staat in stap 3 (besluit 46).
- **17.** Staat de urenschuif op een ander aantal uren dan het ingevulde loon, dan noemt de zin onder de tabel beide urenaantallen.
- **18.** Een stap in delen heeft een kop met een streep over de hele breedte erboven ("Kinderen", "Uw werk"). Begint een stap met een deel, dan heeft die eerste kop geen streep.
- **19.** Leidengeldwijzer werkt ook met de AOW-leeftijd: grenzen uit art. 22 Pw, en de AIO-aanvulling van de SVB in plaats van bijstand. Zie RECHT.md.
- **20.** Toeslagen met de AOW-leeftijd: bruto teruggerekend uit het netto bedrag, met de tarieven voor AOW-gerechtigden. Met ander inkomen erbij: "misschien".
- **21.** Individuele inkomenstoeslag: een stel telt als één geheel. Heeft één van beiden de AOW-leeftijd, dan: nee. Zie RECHT.md.
- **22.** Leidengeldwijzer vraagt niet of iemand met AOW samenwoont met een andere volwassene. Alleenstaand is: zonder partner.
- **23.** Huurtoeslag met de AOW-leeftijd: dezelfde berekening als voor iedereen. Zie RECHT.md.
- **24.** De toeslag van UWV zegt nooit "ja", alleen "misschien" of "nee": Leidengeldwijzer vraagt niet alle uitzonderingen.
- **25.** Sleutelpas met een AIO-aanvulling: aanvragen, met de laatste maandspecificatie. Niet "vanzelf".
- **26.** De uitkomst van Leidenwerkt heeft een korte tekst en de knop om af te drukken in het rode vlak, zoals Leidengeldwijzer.
- **27.** Leidengeldwijzer vraagt of iemand kinderbijslag krijgt, alleen bij kinderen jonger dan 18.
- **28.** Hulp van buiten de overheid alleen als de gemeente Leiden die zelf noemt. Daarom staat Stichting Babyspullen er niet in.
- **29.** De rekenkern van Leidengeldwijzer heeft één bestand per organisatie (`packages/rekenkern/src/regelingen/`).
- **32.** De documentatie staat in een klein aantal documenten in `docs/`. Een test controleert de links en oude namen.
- **33.** "Wat heeft u nodig?" staat in het venster van een regeling, alleen als de bron het zegt en niet bij "waarschijnlijk niet".
- **35.** Kinderopvangtoeslag zonder werk of studie: "waarschijnlijk niet", met de uitzonderingen erbij.
- **36.** "Als u het nodig heeft": hulp bij uw aanvraag, bijzondere bijstand, hulp bij schulden en de Voedselbank.
- **37.** Elke uitslag zegt wat de regeling is en waarom de uitslag zo is ("Waarom waarschijnlijk wel?").
- **39.** Leidengeldwijzer is geen proefversie meer, maar blijft buiten zoekmachines. Versie 1.0.0 komt met de regels van 2027.
- **40.** Tekst 16 pixels op een computer, 18 op een telefoon. Het rode vlak is lager op een laag scherm.
- **41.** Kinderopvang bij sociale of medische problemen staat bij "Als u het nodig heeft", alleen met een kind jonger dan 13.
- **42.** Hulp bij schulden: met schulden bij de gemeente, anders bij "Als u het nodig heeft". Nooit op twee plekken.
- **43.** Geen "geraadpleegd op" bij een bron op het scherm. Bij een wet blijft de versie ("geldend vanaf …").
- **44.** Eindejaarsuitkering in Leidenwerkt (4 december 2026, #239). Eén woord: "eindejaarsuitkering", met de uitleg "Sommige werkgevers noemen dit een 13e maand." Eerst ja, nee of weet ik niet; alleen bij ja: een hele maand loon of een percentage. Geen bedrag in euro's. Alleen bij nieuw werk, en bij meer uren in "Nu" en "Met dit werk". Verdeeld over 12 maanden in het netto loon, over het loon zonder vakantiegeld. Niet voor de grenzen van de Leidse regelingen. Weet ik niet: rekenen zonder, en dat zeggen. Niet in Leidengeldwijzer. Aangevuld op 4 december 2026 (#239, review van assistent 2):
  - Bron: "De eju is geen wettelijk recht, maar de aanspraak hierop kan voortvloeien uit het individuele arbeidscontract of de CAO. Waar wordt gesproken over eju geldt dit ook voor soortgelijke uitbetalingen van bijzondere beloningen, zoals een 13e maand." ([Stcrt. 2025, 33979](https://zoek.officielebekendmakingen.nl/stcrt-2025-33979.html), § 2.3). Het keuzebudget staat apart in art. 7f (het deel vakantiebijslag) en art. 7h (de rest).
  - All-in loon: onder de vraag de hint "Zit de eindejaarsuitkering al in uw all-in uurloon? Kies dan Nee." Is het antwoord toch ja, dan gaat het percentage over het uurloon gedeeld door 1 + het vakantiegeldpercentage.
  - Keuzebudget (IKB): niet in de vraag. Bij "Meer uitleg" één zin tegen dubbeltelling: "Krijgt u een keuzebudget waar ook uw vakantiegeld in zit? Vul dan alleen het deel in dat bovenop uw vakantiegeld komt."
  - Aanname in de uitslag: "In het eerste jaar krijgt u vaak een deel. Dat hangt af van wanneer u begint."
  - Officiële toetsing (besluit 38): een proefpersoon met een eindejaarsuitkering, met het jaarinkomen door de proefberekening van Dienst Toeslagen.
- **45.** Het jaar waarin iemand gaat werken (4 december 2026, #239). Geen startdatum: het werk begint de maand na het invullen. Eén klein blok bij de melding over Dienst Toeslagen, geen tweede berekening (besluit 9). Alleen het jaarinkomen voor de toeslagen en wat dat betekent: terugbetalen of geld terugkrijgen. Geen belasting en geen kinderopvangtoeslag. Met de voorwaarde dat het inkomen eerder dit jaar ongeveer hetzelfde was. In december geen blok. Aangevuld op 4 december 2026 (#239):
  - De maand van invullen is een apart gegeven, los van `invoer.datum` (de rekendatum, die kan terugvallen op 31 december). In de audit vast, zoals `zetVandaag`. Nooit `new Date()` in de rekenkern.
  - Officiële toetsing (besluit 38): een proefpersoon met werk vanaf halverwege het jaar, met een vaste maand van invullen.
- **46.** Stap 3 van Leidenwerkt heet "Werk en inkomen" (4 december 2026, #251). Stap 1 gaat over wie er in het huishouden is, stap 3 over het inkomen. Volgorde in stap 3: uw werk nu, "Werk van uw partner", "Ander inkomen", dan het werk dat u overweegt. Het loon van de partner wordt gevraagd zoals het eigen loon (bruto of netto, per maand, week, 4 weken of uur). De uren van de partner alleen bij een uurloon, want voor de partner is er geen urenschuif. Leidengeldwijzer houdt één netto maandbedrag voor de partner.
- **47.** Volgorde in stap 3 "Werk en inkomen" (4 december 2026, Delphi-ronde in #255): eerst "Werk van uw partner" en "Ander inkomen", dan "Uw werk" in één stuk: werkt u nu, uw werk nu (met de overgangsvraag vanaf 2027), de medische vraag, en het werk straks met de kosten. Wie al werkt, vult het eigen werk zo zonder onderbreking in, en de stap eindigt bij het werk dat wordt doorgerekend. Vervangt de volgorde in besluit 46.
