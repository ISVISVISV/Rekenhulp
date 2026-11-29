# Zo controleer je Leidenwerkt

Deze pagina is voor wie wil nagaan of de rekenhulp te vertrouwen is, zonder eerst alle documentatie te lezen. Je hebt er een kwartier voor nodig; voor de technische controle een half uur.

## Wat de app beweert, en wat niet

**Wel:** voor een inwoner van Leiden met bijstand rekent de app uit wat er per maand overblijft als hij of zij gaat werken of meer gaat werken. Ze rekent met de bijstandsnorm, de kostendelersnorm, de Leidse verlaging bij lage woonkosten, de inkomstenvrijlating, loonheffing en heffingskortingen, zorgtoeslag, huurtoeslag, kindgebonden budget, kinderbijslag en kinderopvangtoeslag.

**Niet:** de app beslist niets en vervangt de contactpersoon bij de gemeente niet. Ze rekent geen vermogen, schulden, beslag, eigen bijdragen of bijzondere bijstand in bedragen uit. Leidse regelingen zoals de Sleutelpas en de individuele inkomenstoeslag staan er als melding, niet als bedrag. Wat er precies wel en niet in zit, staat in [RECHT.md](RECHT.md), deel 1.

**Privacy:** alles draait in de browser. Er is geen server, er zijn geen cookies en er gaat geen verzoek naar buiten. Dat is te controleren in het netwerktabblad van de browser; een browsertest bewaakt het.

## 1. Steekproef in de app

Elk bedrag in de uitkomst is terug te volgen tot de letterlijke tekst van de bron.

1. Open [de rekenhulp](https://isvisvisv.github.io/Rekenhulp/leidenwerkt/) en vul een verzonnen huishouden in.
2. Klap onder de uitkomst **Hoe is dit berekend?** open en kies een post, bijvoorbeeld Bijstand.
3. Je ziet de rekenstappen met tussenbedragen. Onder **Gebruikte regels** staat elke parameter met zijn waarde en zijn bron.
4. Klik op een bron. Je ziet de letterlijke tekst uit de wet of de publicatie, met een link naar de officiële pagina.

Hetzelfde geldt voor de meldingen onder **Goed om te weten** en voor de uitleg achter "Meer uitleg": bij elke bewering over een regel staat de bron.

## 2. Eén voorbeeld met de hand nagerekend

Een alleenstaande van 40 jaar met een koopwoning en volledige bijstand gaat 16 uur per week werken voor € 900 bruto per maand. Regels zoals ze gelden op 10 november 2026. Een test bewaakt dat de app precies deze bedragen geeft (`packages/rekenkern/test/controle.test.ts`).

**Netto loon**

| Stap | Berekening | Bedrag |
| --- | --- | --- |
| Bruto loon per jaar, met 8% vakantiegeld | € 900 × 1,08 × 12 | € 11.664,00 |
| Belasting en premies, eerste schijf 35,75% | 35,75% × € 11.664 | € 4.169,88 |
| Algemene heffingskorting | vast bedrag tot € 29.736 | − € 3.115,00 |
| Arbeidskorting | 8,324% × € 11.664 | − € 970,91 |
| Te betalen per jaar | | € 83,97 |
| Netto per maand | (€ 11.664 − € 83,97) / 12 | **€ 965,00** |

Bronnen: [Belastingdienst, tarieven en heffingskortingen 2026](https://www.belastingdienst.nl/wps/wcm/connect/nl/voorlopige-aanslag/content/voorlopige-aanslag-tarieven-en-heffingskortingen); vakantiegeld: [Wet minimumloon en minimumvakantiebijslag, art. 15](https://wetten.overheid.nl/BWBR0002638/2026-07-01).

**Bijstand**

| Stap | Berekening | Bedrag |
| --- | --- | --- |
| Norm alleenstaande, netto met vakantietoeslag | | € 1.419,46 |
| Vrijlating maand 1 t/m 6 | 25% × € 965,00 (maximaal € 289,00) | € 241,25 |
| Bijstand maand 1 t/m 6 | € 1.419,46 − (€ 965,00 − € 241,25) | **€ 695,71** |
| Bijstand vanaf maand 7 | € 1.419,46 − € 965,00 | **€ 454,46** |

Bronnen: [Rijksoverheid, hoogte van de bijstandsuitkering](https://www.rijksoverheid.nl/themas/werk/arbeidsomstandigheden/vraag-en-antwoord/bijstand/hoe-hoog-is-mijn-bijstandsuitkering); [Participatiewet, art. 31 lid 2 onder n](https://wetten.overheid.nl/BWBR0015703/2026-07-01).

**Zorgtoeslag**

| Stap | Berekening | Bedrag |
| --- | --- | --- |
| Standaardpremie | | € 2.119,00 |
| Normpremie (inkomen onder het drempelinkomen) | 1,912% × € 29.736 | − € 568,55 |
| Zorgtoeslag per maand, naar beneden afgerond | € 1.550,45 / 12 | **€ 129** |

Bron: [Dienst Toeslagen, Berekening zorgtoeslag 2026](https://download.belastingdienst.nl/toeslagen/docs/berekening_zorgtoeslag_tg0821z62fd.pdf). De zorgtoeslag is in dit voorbeeld met en zonder werk gelijk.

**Uitkomst**

| | Nu | Maand 1 t/m 6 | Vanaf maand 7 |
| --- | --- | --- | --- |
| Netto loon | – | € 965,00 | € 965,00 |
| Bijstand | € 1.419,46 | € 695,71 | € 454,46 |
| Zorgtoeslag | € 129,00 | € 129,00 | € 129,00 |
| Samen | € 1.548,46 | € 1.789,71 | € 1.548,46 |
| Verschil met nu | | **€ 241,25 meer** | **€ 0** |

Dit is het patroon dat de app zichtbaar wil maken: onder de bijstandsnorm levert werken alleen in de maanden met vrijlating iets extra op.

## 3. De technische controle

```sh
git clone https://github.com/ISVISVISV/Rekenhulp.git
cd Leidenwerkt
npm ci
npm test          # rekenkern, regeldata en documentatie
npm run test:e2e  # de app in een browser, inclusief toegankelijkheid
```

Wat de tests bewijzen:

| Test | Wat het aantoont |
| --- | --- |
| `packages/rekenkern/test/officieel.test.ts` | De rekenvoorbeelden uit de brochures van Dienst Toeslagen komen er exact uit |
| `packages/rekenkern/test/bronnen.test.ts` | Elke geverifieerde parameter heeft een letterlijk citaat uit de bron, en de waarde staat in dat citaat |
| `testgevallen/*.yaml` en [PROEFPERSONEN.md](PROEFPERSONEN.md) | Verzonnen huishoudens, per bedrag vergeleken met een officiële waarde waar die er is, waaronder ingevulde proefberekeningen van Dienst Toeslagen |
| `packages/rekenkern/test/grenzen.test.ts` | Grenzen en onderdelen met de hand nagerekend: leeftijdsgrenzen, kostendelersnorm bij een paar, belastingschijven, vergoeding kinderopvang, opbouw van de kinderopvangtabel |
| `packages/rekenkern/test/snapshot.test.ts` | Vastgelegde uitkomsten en uitleg (rekenstappen, meldingen, aannames); elke wijziging valt op |
| `packages/rekenkern/test/eigenschappen.test.ts` | Bij willekeurige invoer gedraagt de uitkomst zich zoals de wet voorschrijft: geen sprongen, dalend waar het moet |
| `e2e/leidenwerkt.spec.ts` | De app doet wat de rekenkern uitrekent, voldoet aan WCAG 2.2 AA en doet geen verzoeken naar buiten |
| `e2e/leidengeldwijzer.spec.ts` | Hetzelfde voor Leidengeldwijzer. Ook: bij inzoomen tot 200% wordt de tekst 2 keer zo groot, op een groot scherm, een laptop en een telefoon (WCAG 1.4.4) |

**Deugen de tests zelf?** Mutatietest van 11 november 2026: 1.031 kleine wijzigingen in de rekenkern en de bedragen van 2026. 900 werden door een test gevangen; veranderde bedragen vooral door `bronnen.test.ts` (elk bedrag letterlijk in het citaat). Van de rest veranderde 85 keer niets aan de uitkomst. Vier wijzigingen veranderden een bedrag zonder dat een test faalde; één ervan heeft nu een test, de andere drie gaan over invoer die de app niet toelaat.

Wat de tests **niet** bewijzen: dat een regel goed is begrepen als er geen officiële vergelijkingswaarde voor bestaat. Daarvoor is de bronvermelding per parameter bedoeld, en de lijst met open vragen.

Waar je moet kijken:

| Vraag | Plek |
| --- | --- |
| Waar staan de bedragen? | `regels/**/*.yaml`: elke parameter met bron, geldigheid en status, vaak met het letterlijke citaat. De rekenkern leest de bedragen daaruit |
| Waar staat de berekening? | `packages/rekenkern/src/`, los van de app; elke post levert zijn eigen rekenstappen |
| Hoe weet ik dat de bronnen nog kloppen? | Een wekelijkse controle vergelijkt de versies van de gebruikte wetten en opent een melding bij een wijziging ([ONDERHOUD.md](ONDERHOUD.md)) |
| Wat gebeurt er als een bedrag ontbreekt? | De app rekent het onderdeel niet uit en zegt dat, in plaats van te schatten |

## 4. Hoe het gecontroleerd is, en waar dat ophoudt

- **Bronnen:** elke parameter uit een officiële bron. Status `onbevestigd` is in de app gemarkeerd.
- **Proefberekening van Dienst Toeslagen:** dertien berekeningen als toets in `packages/rekenkern/test/proefberekening.test.ts`, en de bedragen als `verwacht` in beide audits. Beperking: ingevuld met het toetsingsinkomen dat de rekenhulp zelf schat. Die schatting is apart getoetst aan de loonheffingstabellen (`loonheffingstabellen.test.ts`).
- **Tweede narekening** (november 2026): 22 casussen opnieuw nagerekend zonder de code te lezen. Bijstand en toeslagen kwamen overeen. Beperking: deels op niet-officiële overzichten.
- **Inhoudelijk nagelopen** in november 2026 door de beheerder en collega's.
- **Niet gedaan:** een test met mensen uit de doelgroep.

## 5. Wat niet zeker is

Open vragen: [RECHT.md](RECHT.md), deel 4. Keuzes die de praktijk van Leiden volgen in plaats van een beleidsregel, staan bij de betreffende regel in RECHT.md.

## 6. Gebruikerstest met personages

Een tester doorloopt de rekenhulp als verzonnen personen en noteert wat verwarrend, dubbel of tegenstrijdig is. Dat zien de rekentests niet.

### Wanneer

- Bij elke nieuwe versie met wijzigingen in vragen, teksten of de uitkomst.
- Na het bijwerken van de bedragen voor een nieuw jaar, als de uitkomst er anders uit kan zien.

### Hoe

1. De tester gebruikt alleen de rekenhulp, zoals een bezoeker: geen broncode, geen documentatie, alleen verzonnen gegevens.
2. Kies zes personen. Neem er vier die nog niet eerder zijn gebruikt (zie de lijst hieronder) en twee uit een vorige ronde, om te zien of de oplossingen werken.
3. Laat de tester de opdracht hieronder uitvoeren en het rapport opleveren.
4. Controleer elk punt zelf voordat er iets verandert. Niet alles is een fout: soms klopt de berekening en ontbreekt alleen uitleg, soms leest de tester iets verkeerd.
5. Verwerk de punten in pull requests en zet in `CHANGELOG.md` wat er is veranderd.
6. Vul de lijst met gebruikte personen hieronder aan.

### Opdracht voor de tester

Vervang [personen] door de zes gekozen personen, elk met leeftijd, huishouden, woning en het werk dat ze overwegen.

> Je bent testgebruiker van "Leidenwerkt", een gratis rekenhulp voor inwoners van Leiden met bijstand: https://isvisvisv.github.io/Rekenhulp/leidenwerkt/
>
> **Doel.** Vind plekken waar een gewone gebruiker vastloopt, iets verkeerd begrijpt, of twee dingen ziet die elkaar tegenspreken. Je hoeft bedragen niet zelf na te rekenen, maar meld het wel als een bedrag niet te geloven is of als twee bedragen of teksten elkaar tegenspreken.
>
> **Werkwijze.** Gebruik alleen de rekenhulp zelf, zoals een bezoeker: geen broncode, geen documentatie, alleen verzonnen gegevens. Gebruik een venster zo smal als een telefoon (ongeveer 390 pixels) als dat kan. Vul alles met de hand in, niet met een script. Open bij elke vraag "Meer uitleg", als die knop er staat. Klik op de uitkomst op de koppen onder "Goed om te weten" en op de links onder "Wat u nu kunt doen".
>
> **Personen.** Vul de rekenhulp voor elk volledig in, met hun eigen kennis en woorden: [personen]
>
> **Wat je meldt.** Een vraag of tekst die je niet begrijpt of anders leest dan bedoeld (citeer hem en zeg wat jij dacht). Een situatie waarvoor geen passend antwoord bestaat. Iets wat je zoekt en niet vindt. Twee teksten of bedragen die elkaar tegenspreken, of een bedrag dat je niet gelooft (zeg waarom). Een uitleg die je vraag niet beantwoordt. Iets wat op een smal scherm niet werkt. Een knop of link die niets doet of naar de verkeerde plek gaat.
>
> **Wat je niet meldt.** Dit zijn bewuste keuzes; meld ze niet en stel ze niet voor:
> - dat huur, vaste lasten, vermogen, schulden, bijzondere bijstand of de waarde van een koopwoning niet worden meegerekend (buiten de rekenhulp);
> - dat de kinderopvang bij "Uw huishouden" staat in plaats van bij het werk;
> - dat "Goed om te weten" ingeklapt is of dat "Wat u nu kunt doen" een korte rij links is (de uitkomstpagina mag niet langer worden);
> - dat de urenschuif geen + en − knoppen heeft, of bij meer uren niet onder het huidige aantal uren kan;
> - dat er geen schatting is voor het deel van het kostgeld voor de woonruimte, of geen "weet ik niet" bij het eigen loon (geen officiële regel voor);
> - dat de vraag naar huisgenoten de grens van 27 jaar gebruikt (die staat in de wet);
> - dat van de partner alleen het bruto loon wordt gevraagd;
> - woorden als "vrijlating", "kostendelersnorm" of "combinatiekorting" op zich; meld ze alleen als de uitleg ontbreekt of niet helpt;
> - wensen voor nieuwe functies, extra vragen of extra uitleg op de uitkomst, tenzij je zonder die toevoeging echt vastloopt;
> - opmaak, kleur of lettertype, tenzij het daardoor onleesbaar of onbruikbaar is.
>
> **Voorstellen.** Hoogstens één zin, en alleen om iets bestaands korter, duidelijker of juister te maken. Weet je geen goed voorstel, schrijf dan "–". Een nieuwe vraag, een nieuw blok of meer tekst op de uitkomst mag je alleen voorstellen bij ernst "blokkeert".
>
> **Rapport.** Eén tabel per persoon: Scherm | Vraag of tekst (citaat) | Wat ging mis | Ernst | Voorstel. Ernst is "blokkeert" (je kunt niet verder, of de uitkomst klopt voor deze persoon niet), "verwarrend" (je kunt verder maar twijfelt of begrijpt het verkeerd) of "klein" (storend, maar je begrijpt het). Niets mis? Schrijf "geen opmerkingen"; verzin geen problemen. Sluit af met de vijf ergste punten, de controlevragen bij de herhaalde personen, en eerlijk welke schermen, knoppen "Meer uitleg" of uitklapblokken je niet hebt geopend en wat je niet met de hand hebt gedaan.

Werk de lijst "Wat je niet meldt" bij als er een nieuwe bewuste keuze bij komt; de redenen staan in [BESLUITEN.md](BESLUITEN.md) of in de pull request.

### Gebruikte personen

Elf rondes in november 2026. De personen staan in `audit/personen.ts` en `audit/leidengeldwijzer/personen.ts`; de volledige lijst per ronde in de geschiedenis van dit bestand (tot 29 november 2026).

### Andere soorten tests

De audit (`npm run audit`, [audit/README.md](../audit/README.md)) doet automatisch wat testers eerder met de hand deden: omwegen vergelijken, bedragen in zinnen naast de tabel leggen, de afdruk en de urenschuif controleren. Met de hand blijven nuttig na grote wijzigingen:

- **Omwegen:** elk scenario twee keer invullen, één keer meteen goed en één keer via "Gegevens aanpassen", "Vorige stap", de terugknop of "Opnieuw beginnen". Elk verschil is een fout.
- **Toeslagen tegen de proefberekening:** het geschatte jaarinkomen uit "Hoe is dit berekend?" invullen bij Dienst Toeslagen, en de uitkomst vastleggen als `verwacht` in de audit.

## 7. Risico's

| Risico | Maatregel |
| --- | --- |
| **Verouderde bedragen** (wijzigingen per 1 januari en 1 juli) | Geldigheid per parameter, terugvallen op de laatste volledige datum met een melding, wekelijkse bewaking, [JAARWISSEL.md](JAARWISSEL.md) |
| **Wetswijziging 2027** (Participatiewet in balans, Awir) | Regimes met een ingangsdatum in de rekenkern; onderdelen `onbevestigd` tot de wettekst is gelezen |
| **Onbetrouwbare bronnen** | Alleen officiële domeinen (de bouw weigert andere), letterlijke citaten, bewaking van links en citaten |
| **Huurtoeslag en andere complexe regels** | Gebouwd naar de brochures van Dienst Toeslagen, getoetst aan rekenvoorbeelden en proefberekeningen; wat niet te berekenen is: "niet berekend" |
| **Schijnnauwkeurigheid** | Hele euro's, aannames zichtbaar, "waarschijnlijk" en "misschien", en de vaste zin dat de gemeente en Dienst Toeslagen beslissen |
| **Beleidsvrijheid van de gemeente** | Uitkomst per periode, met de zin dat de gemeente beslist |
| **Netto loon wijkt af van de loonstrook** | Eigen netto loon invullen kan; uitleg in de app |
| **Toegankelijkheid** | A2, axe-tests in licht en donker; nog geen test met de doelgroep |
| **Privacy** | Browsertest die faalt bij elk netwerkverzoek na het laden |
| **Eén beheerder** | Documentatie voor opvolging, open licentie, de datum van de regels in de app |

## 8. Snapshots: waarom een vastgelegde uitkomst is gewijzigd

De snapshots in `packages/rekenkern/test/__snapshots__/` zetten de uitkomsten voor 2026 vast voor de huishoudens in `packages/rekenkern/test/huishoudens.ts`. Bijwerken: `npx vitest run -u`. Loop daarna het verschil na.

Verandert een snapshot of de uitvoer van de audit, dan verklaart de pull request waarom: welke uitkomst verandert, hoeveel, en met welke bron. Een wijziging zonder verklaring wordt niet samengevoegd. Zo staat de reden bij de wijziging zelf, en is hij later te vinden in de geschiedenis van GitHub. De verklaringen van november 2026 staan in de geschiedenis van dit bestand (tot 29 november 2026).
