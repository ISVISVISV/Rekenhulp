# Rekenhulp voor Leidenaren

Twee gratis, open rekenhulpen voor inwoners van Leiden. **[isvisvisv.github.io/Rekenhulp](https://isvisvisv.github.io/Rekenhulp/)**

| Rekenhulp | Vraag | Voor wie | Adres |
| --- | --- | --- | --- |
| **Leidengeldwijzer** | Welke regelingen kunt u krijgen? Bijvoorbeeld de Sleutelpas, de toeslagen en de bijstand. | Inwoners van Leiden van 18 jaar of ouder, ook met AOW | [/leidengeldwijzer](https://isvisvisv.github.io/Rekenhulp/leidengeldwijzer/) |
| **Leidenwerkt** | Hoeveel houdt u per maand meer of minder over als u (meer) gaat werken? | Inwoners van Leiden met bijstand | [/leidenwerkt](https://isvisvisv.github.io/Rekenhulp/leidenwerkt/) |

Uitgangspunten van beide:

- Alles in de browser, zonder server. Invoer verlaat het apparaat niet.
- Elke regel en elk bedrag met een officiële bron. Bij een ontbrekend gegeven: geen berekening van dat onderdeel.
- Uitkomst: een schatting, geen advies of beslissing.
- Teksten in taalniveau A2. Toegankelijkheid: WCAG 2.2 AA.

## Snel starten

```bash
npm install
npm run dev        # ontwikkelserver
npm run dev:leidengeldwijzer  # ontwikkelserver van Leidengeldwijzer
npm run build:start     # de startpagina in start/dist
npm test           # regeldata controleren + unit-, eigenschaps- en proefpersonentests
npm run docs       # PROEFPERSONEN.md en de statustabel in RECHT.md opnieuw maken
npm run test:e2e   # bouwen + browsertest met toegankelijkheidscontrole (axe)
npm run build      # statische site in leidenwerkt/dist
npm run build:los  # één zelfstandig HTML-bestand in leidenwerkt/dist-los
```

`test:e2e` vereist Chromium (`npx playwright install chromium`) of Chrome via `CHROME_PATH=/pad/naar/chrome`.

## Opbouw

| Map | Inhoud |
| --- | --- |
| `regels/` | Normbedragen en parameters als YAML, per onderwerp en periode, met bron |
| `packages/rekenkern/` | Rekenengine in TypeScript, los van de app, met uitlegspoor |
| `leidenwerkt/` | React-app Leidenwerkt (Vite) |
| `leidengeldwijzer/` | Leidengeldwijzer: welke regelingen kunt u krijgen in Leiden? |
| `start/` | De startpagina met beide rekenhulpen |
| `packages/ui/` | Formuliervelden, bronvermelding en huisstijl, gedeeld door beide apps |
| `testgevallen/` | Proefpersonen: verzonnen huishoudens met officiële vergelijkingswaarden |
| `scripts/` | Regeldata bouwen en controleren, documentatie genereren, overzicht bij pull requests, bewaking van wetten |
| `e2e/` | Browsertests |
| `docs/` | Documentatie, zie hieronder |

Werkwijze: [CONTRIBUTING.md](CONTRIBUTING.md). Overdracht en geautomatiseerde assistenten: [AGENTS.md](AGENTS.md).

## Documentatie

| Document | Voor wie | Inhoud |
| --- | --- | --- |
| [CONTROLE.md](docs/CONTROLE.md) | Wie de rekenhulp wil beoordelen | Steekproef, een met de hand nagerekend voorbeeld, wat wel en niet is gecontroleerd, de gebruikerstest, de risico's en de verklaring van gewijzigde snapshots |
| [RECHT.md](docs/RECHT.md) | Inhoudelijke lezers | Elke rekenregel en voorwaarde met grondslag, bron en status, en de open vragen |
| [PROEFPERSONEN.md](docs/PROEFPERSONEN.md) | Inhoudelijke lezers | Verzonnen huishoudens met de vergelijking met officiële waarden (gegenereerd) |
| [ARCHITECTUUR.md](docs/ARCHITECTUUR.md) | Ontwikkelaars | Opbouw van regeldata, rekenkern en apps |
| [BESLUITEN.md](docs/BESLUITEN.md) | Iedereen die iets wil veranderen | De keuzes die de rekenhulp vormen, met de reden |
| [ONDERHOUD.md](docs/ONDERHOUD.md) | Beheerders | Bedragen bijwerken, bewaking van wetten, werkwijze, teksten schrijven |
| [JAARWISSEL.md](docs/JAARWISSEL.md) | Beheerders | Draaiboek voor de bedragen van een nieuw jaar |
| [PLANNING.md](docs/PLANNING.md) | Iedereen | Wat nog op de lijst staat |
| [CHANGELOG.md](CHANGELOG.md) | Iedereen | Wat er per versie is veranderd |

Eigenaar van de documentatie: Ian Vriend.

## Status

Leidenwerkt 0.8.0, Leidengeldwijzer 0.4.0. Beide inhoudelijk nagelopen in november 2026 door de beheerder en collega's. Controle: proefpersonen met officiële vergelijkingswaarden ([PROEFPERSONEN.md](docs/PROEFPERSONEN.md)), gebruikerstests ([CONTROLE.md](docs/CONTROLE.md), hoofdstuk 6) en een audit per app bij elke wijziging ([audit/README.md](audit/README.md), [audit/leidengeldwijzer/README.md](audit/leidengeldwijzer/README.md)). Bedragen 2027: zodra gepubliceerd ([JAARWISSEL.md](docs/JAARWISSEL.md)).

## Makers

Leidenwerkt is gemaakt door Ian Vriend, met hulp van AI.

## Licentie

Code: [EUPL-1.2](LICENSE). Uitzondering: `leidengeldwijzer/src/afbeeldingen/sleutelpas.png`, logo van de gemeente Leiden, rechtenvrij te gebruiken.
