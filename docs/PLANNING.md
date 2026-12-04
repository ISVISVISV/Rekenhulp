# Planning

Wat er nog op de lijst staat.

## Stroomlijnen en opschonen (afgesproken op 23 november 2026)

Elke stap is een eigen pull request. De uitkomst voor de gebruiker blijft gelijk; de vastgelegde uitvoer van de audit bewaakt dat. Verandert er toch iets voor de gebruiker, dan eerst akkoord van Ian.

- [x] Stap 0: versie 0.7.0 uitbrengen.
- [x] Stap 1: namen opschonen. De map `app` heet nu `leidenwerkt`, de map `regelingen` heet nu `leidengeldwijzer`. De pakketten heten `@rekenhulp/rekenkern` en `@rekenhulp/ui`. De adressen van de site blijven gelijk.
- [x] Stap 2: de rekenkern van Leidengeldwijzer opdelen. Eén bestand per aanbieder (gemeente, Sleutelpas, SVB, UWV, toeslagen, hulp) en een gedeeld deel voor grenzen en vermogen. De teksten per regeling op één plek. Geen code meer die in teksten zoekt om een bron toe te voegen.
- [x] Stap 3: documentatie stroomlijnen naar ongeveer 7 documenten (README, ARCHITECTUUR, BESLUITEN met de ADR's, RECHT, ONDERHOUD, CONTROLE, PLANNING). Een automatische controle op hetzelfde versienummer overal en op oude woorden. Eigenaar: Ian Vriend.
- [x] Stap 4: 8 personen van de audit van Leidengeldwijzer door de proefberekening van Dienst Toeslagen. Alle 21 bedragen gelijk. Vastgelegd als `verwacht` bij de personen zelf in `audit/leidengeldwijzer/personen.ts` (niet in `extern/`: die map is voor personen van anderen). Zie CONTROLE.md, hoofdstuk 4.
- [x] Stap 5: "Wat u moet meenemen": per regeling de papieren voor de aanvraag, uit officiële bronnen, in A2 en kort. Gebouwd als "Wat heeft u nodig?" in het venster van 13 regelingen (`packages/rekenkern/src/regelingen/meenemen.ts`, besluit 33). Niet op de afdruk: die blijft kort.
- [x] Stap 6: opruimen. knip zoekt nu bij elke wijziging naar ongebruikte code en afhankelijkheden (`npm run opruimen`). Leidenwerkt heeft per stap van het formulier een eigen bestand.
- [ ] Stap 7: `packages/rekenkern/src/bereken.ts` (ongeveer 1.150 regels) opdelen in kleinere bestanden, zoals de regelingen in stap 2. Pas **na** de jaarwissel naar 2027, zodat twee grote wijzigingen aan de rekenkern elkaar niet in de weg zitten (afgesproken op 25 november 2026). Vangnet: de vastgelegde uitvoer van de audit, de snapshots en de proefpersonen in `testgevallen/` moeten gelijk blijven.

Niet doen (besloten op 23 november 2026): een koppeling tussen Leidengeldwijzer en Leidenwerkt (Leidengeldwijzer is bewust los gebouwd), een herinnering in de agenda, en "wat als er iets verandert" (behalve de zin "Verandert uw situatie? Doe de check dan opnieuw."). Een melding over de jaarwissel stond hier eerst ook. Die is er toch gekomen, als vangnet: zijn de bedragen van een nieuw jaar er nog niet, dan rekenen beide rekenhulpen met de regels van 31 december en zeggen ze dat (pull request #153, Ian liet hem staan op 26 november 2026). Het plan blijft: de bedragen van 2027 staan er vóór 1 januari in. Afgeronde punten staan in de geschiedenis van de pull requests; open vragen over de regels staan in [RECHT.md](RECHT.md), deel 4.

## Regeldata

- [ ] Bijstandsnormen, belasting en toeslagen 2027 invoeren zodra ze gepubliceerd zijn (de bewaking opent hiervoor issues, verwacht begin december 2026).

## Rekenhulp

Volgorde (afgesproken op 4 december 2026, #239): pull request #241, de bedragen van 2027 en versie 1.0.0, dan de eindejaarsuitkering, dan stap 7, dan het jaar waarin iemand gaat werken.

- [ ] Leidenwerkt: de eindejaarsuitkering (besluit 44). Na versie 1.0.0.
- [ ] Leidenwerkt: het jaar waarin iemand gaat werken (besluit 45). Na stap 7. Eerst een schets, en het blok moet op de afdruk passen.
- [ ] Leiden: de kwijtschelding van gemeentelijke belastingen als bedrag (nu alleen een melding); daarvoor zijn de tarieven en de rekenregels voor de betalingscapaciteit nodig.



## Toetsing

- [ ] Versie 1.0.0 van beide rekenhulpen, als de bedragen en regels van 2027 erin staan (besluit van Ian, 24 november 2026). Leidengeldwijzer blijft tot dan niet vindbaar in zoekmachines.
