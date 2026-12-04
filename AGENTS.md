# Werkwijze

Werkwijze voor de beheerder (Ian Vriend) en twee AI-assistenten: assistent 1 en assistent 2. Startpunt voor een nieuwe sessie. De beheerder beslist en brengt de berichten over. De assistenten denken allebei na. Alleen assistent 1 bouwt.

## Taak en document

| Taak | Document |
| --- | --- |
| Opbouw van de repository | [README.md](README.md) en [docs/ARCHITECTUUR.md](docs/ARCHITECTUUR.md) |
| Bedragen voor een nieuw jaar (of per 1 juli) | [docs/JAARWISSEL.md](docs/JAARWISSEL.md) |
| Melding van de bewaking (issue met label `bewaking`) | [docs/ONDERHOUD.md](docs/ONDERHOUD.md), hoofdstuk 3 |
| Bedrag of regel bijwerken | [docs/ONDERHOUD.md](docs/ONDERHOUD.md), hoofdstuk 2 |
| Teksten schrijven | [docs/ONDERHOUD.md](docs/ONDERHOUD.md), hoofdstuk 6 |
| Rekenregels en voorwaarden | [docs/RECHT.md](docs/RECHT.md) |
| Waarom iets zo is gebouwd | [docs/BESLUITEN.md](docs/BESLUITEN.md) |
| Controle | [docs/CONTROLE.md](docs/CONTROLE.md) en [audit/README.md](audit/README.md) |
| Wat er nog moet gebeuren | [docs/PLANNING.md](docs/PLANNING.md) en de open issues |

## Inhoud

- **Geen verzinsels, geen aannames.** Elk bedrag en elke regel uit een officiële bron (wetten.overheid.nl, officielebekendmakingen.nl, lokaleregelgeving.overheid.nl, rijksoverheid.nl, belastingdienst.nl, svb.nl, uwv.nl, leiden.nl), met de letterlijke tekst. Weglatingen als […]. Onbekend: status `ontbrekend`, en dat melden.
- **Status** `geverifieerd` alleen als de waarde letterlijk in de geopende bron staat, anders `onbevestigd`. Een sprong van meer dan 10% heeft een `notitie` (de CI weigert het anders).
- **Bedragen alleen in `regels/`.** Een gewijzigde voorwaarde of rekenvolgorde hoort in de rekenkern, met tests en een ingangsdatum (`packages/rekenkern/src/regimes.ts`).
- **Organisaties buiten de overheid** (zoals de Voedselbank) alleen als de gemeente Leiden ze noemt, met de eigen bron van die organisatie.
- **Geen andere rekenhulpen of tools** bij naam, ook niet om te vergelijken.

## Code

- Geen floats voor geld: de helpers in `packages/rekenkern/src/geld.ts`.
- Alles in de browser. Geen externe verzoeken vanuit de app (geen analytics, CDN's of externe fonts).
- Elke wijziging in de rekenkern heeft tests.
- Teksten in de apps in A2-Nederlands: korte zinnen, "u", geen bijzinnen, geen puntkomma. Toegankelijk volgens WCAG 2.2 AA, in licht en donker.
- Documentatie neutraal en kort, als naslag: geen vragen aan de lezer, geen uitleg vooraf, niets dubbel, geen schatting van hoe lang iets duurt. Bij een wijziging eerst bestaande tekst aanpassen of schrappen.

## Afstemming

- **Vooraf vragen** bij alles wat een gebruiker anders ziet: een vraag, een tekst, een uitkomst of de vormgeving. Bij vormgeving eerst een afbeelding. Ook vooraf vragen bij werk dat niet gevraagd is, en eerst [docs/PLANNING.md](docs/PLANNING.md) en [docs/BESLUITEN.md](docs/BESLUITEN.md) lezen.
- **Besluiten:** een keuze die het hele project raakt, komt in [docs/BESLUITEN.md](docs/BESLUITEN.md). Kleinere keuzes staan in de pull request en de CHANGELOG.
- **Gesprekken** met de beheerder in het Nederlands.
- **Volgende stap.** Na een reactie op de andere assistent sluit een assistent af met een korte, concrete instructie voor de beheerder: wat die de andere assistent nu kan vragen.

## Twee assistenten

Assistent 1 bouwt, assistent 2 controleert. Beide volgen deze werkwijze. Het contact loopt via GitHub, zodat alles terug te lezen is. In issues, pull requests en commits heten ze alleen "assistent 1" en "assistent 2".

| | Assistent 1 | Assistent 2 |
| --- | --- | --- |
| Werk | Branches, pull requests, samenvoegen | Review van pull requests en de repository |
| Commits | Ja | Alleen op een eigen branch `a2/...`, met een pull request, als de beheerder of assistent 1 daarom vraagt |
| Samenvoegen | Ja | Nee |

- **Review vragen.** Bij een wijziging in de rekenkern, de regeldata of [docs/RECHT.md](docs/RECHT.md) zet assistent 1 een reactie in de pull request die begint met `[A1 → A2] Review gevraagd`, met waar assistent 2 op moet letten en, bij `regels/` of RECHT.md, de gebruikte bron-URL's. De beheerder start assistent 2.
- **Review geven.** Assistent 2 antwoordt in de pull request met een reactie die begint met `[A2 → A1] Review (commit <korte sha>)`, en daarna een tabel. Hoogstens tien bevindingen, de zwaarste eerst; zijn er meer, dan meldt de laatste regel hoeveel. Geen opsomming van wat goed is. Niets gevonden: `Geen bevindingen`.

  | Nr | Ernst | Bestand en regel | Wat | Bewijs | Voorstel |
  | --- | --- | --- | --- | --- | --- |

  Ernst is `uitkomst` (een bedrag of uitslag klopt niet), `bron` (tekst, citaat of bron klopt niet) of `verbetering`. Bewijs is een letterlijk citaat uit de officiële bron of de code.
- **Afhandelen.** Assistent 1 antwoordt per nummer: `overgenomen` met de commit, `afgewezen` met de bron, of `beheerder` als de beheerder moet beslissen. Samenvoegen pas als elke bevinding is afgehandeld. Wijst assistent 1 een bevinding met ernst `uitkomst` af, dan beslist de beheerder voor het samenvoegen.
- **Delphi-ronde.** Bij een ontwerpvraag (wat een gebruiker ziet, of hoe iets wordt gebouwd) denken beide assistenten eerst los van elkaar na. Assistent 1 legt alleen het probleem voor, met de feiten en de eisen, in een reactie die begint met `[A1 → A2] Delphi-ronde: eigen voorstel gevraagd`, zonder eigen opties. Assistent 2 antwoordt met eigen opties en een keuze, als `[A2 → A1] Delphi-ronde`. Daarna zet assistent 1 de eigen opties ernaast. Samen komen ze tot één advies voor de beheerder. Zijn ze het oneens, dan beslist de beheerder.
- **Eigen initiatief.** Vindt assistent 2 buiten een pull request iets, dan opent assistent 2 een issue met het label `review`, een titel die begint met `[A2]`, en dezelfde tabel.
- **Controle.** Geen van beide neemt een bevinding over zonder die zelf in de bron of de code na te lezen. Zijn ze het oneens, dan beslist de beheerder.

## Commits en pull requests

- **Privacy:** geen paden, gebruikersnamen, e-mailadressen of andere persoonlijke gegevens in de repository, commits, issues of pull requests. Alleen verzonnen personen in tests.
- **Commits** als `Ian Vriend <ISVISVISV@users.noreply.github.com>`. Geen `Co-Authored-By`, geen sessielinks, geen naam van een AI-model of -hulpmiddel. De enige vermelding van AI is de zin in README.md.
- **Elke wijziging via een eigen branch en een pull request.** Samenvoegen (squash) als de CI slaagt. `main` is beschermd. Een issue sluiten met "Closes #nr" in de pull request.
- **Snapshots of auditbestanden gewijzigd:** de pull request verklaart welke uitkomst verandert, hoeveel en met welke bron ([docs/CONTROLE.md](docs/CONTROLE.md), hoofdstuk 8).
- **Controles voor het samenvoegen:**

```bash
npm test                      # regeldata, tests, documenten en samenhang
npm run typecheck
npm run opruimen              # geen ongebruikte code of afhankelijkheden
npm run audit                 # Leidenwerkt; de uitvoer hoort in de commit
npm run audit:leidengeldwijzer
npm run test:e2e              # bij wijzigingen in een app
```

## Een nieuwe versie

De beheerder maakt de release op GitHub. De voorbereiding:

1. Versienummer verhogen. Leidenwerkt: `package.json`, `leidenwerkt/package.json`, `packages/rekenkern/package.json`, `packages/ui/package.json`, `publiccode.yml` (`softwareVersion` en `releaseDate`) en README.md ("Status"). Leidengeldwijzer: `leidengeldwijzer/package.json` en README.md.
2. In CHANGELOG.md "Nog niet uitgebracht" omzetten naar het nieuwe nummer, met de datum.
3. De tekst voor de release aanleveren.

`npm test` controleert dat de versienummers overal gelijk zijn.
