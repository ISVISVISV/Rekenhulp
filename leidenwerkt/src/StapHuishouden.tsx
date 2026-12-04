/** Stap 1 van Leidenwerkt: uw huishouden. U, uw partner, de kinderen en de opvang. */
import { CITATEN, Lezer, standaardRegels, type Opvangsoort } from "@rekenhulp/rekenkern";
import { Bron, Datum, Keuze, PartnerUitleg, TOESLAGPARTNER, Veld } from "@rekenhulp/ui";
import { leeftijdOp, maxUurprijs, nieuwKind, rekendatum, vandaag, vraagToeslagpartner, type Formulier } from "./formulier.ts";
import { antwoordHulp, type StapProps } from "./stap.ts";

/** Hoogste uurprijs voor de toeslag, als tekst ("11,23"), of leeg als die voor vandaag niet bekend is. */
const maxPrijsTekst = (soort: Opvangsoort) => {
  const p = maxUurprijs(new Lezer(standaardRegels, rekendatum().datum), soort);
  return p > 0 ? p.toFixed(2).replace(".", ",") : "";
};

export function StapHuishouden({ f, zet, fouten }: StapProps) {
  const metAntwoord = antwoordHulp(f, zet);
  const zetKind = (i: number, wijziging: Partial<Formulier["kinderen"][number]>) =>
    zet("kinderen", f.kinderen.map((k, j) => (i === j ? { ...k, ...wijziging } : k)));
  return (
    <section>
      {/* Eerst uzelf, dan de partner: zoals in Leidengeldwijzer. */}
      <Datum id="geboren" legend="Uw geboortedatum" eigen waarde={f.geboren} onChange={(v) => zet("geboren", v)} fout={fouten.geboren} />
      <Keuze
        naam="partner"
        legend="Woont u samen met een partner?"
        hint={
          <PartnerUitleg />
        }
        waarde={f.beantwoord.partner ? f.leefvorm === "paar" ? "ja" : "nee" : ""}
        onChange={metAntwoord("partner", (v) => zet("leefvorm", v === "ja" ? "paar" : f.kinderen.length > 0 ? "alleenstaande_ouder" : "alleenstaande"))}
        fout={fouten.partner}
        opties={[
          ["nee", "Nee"],
          ["ja", "Ja"],
        ]}
      />

      {f.leefvorm === "paar" && (
        <>
          <Datum
            id="partnerGeboren"
            legend="Geboortedatum van uw partner"
            waarde={f.partnerGeboren}
            onChange={(v) => zet("partnerGeboren", v)}
            fout={fouten.partnerGeboren}
          />
          {vraagToeslagpartner(f) && (
            <Keuze
              naam="toeslagpartner"
              legend={TOESLAGPARTNER.legend}
              lijst={TOESLAGPARTNER.lijst}
              hint={TOESLAGPARTNER.hint}
              waarde={f.beantwoord.toeslagpartner ? (f.toeslagpartner ? "ja" : "nee") : ""}
              onChange={metAntwoord("toeslagpartner", (v) => zet("toeslagpartner", v === "ja"))}
              fout={fouten.toeslagpartner}
              opties={[
                ["ja", "Ja"],
                ["nee", "Nee"],
              ]}
            />
          )}
        </>
      )}

      <h2 className="deel">Kinderen</h2>
      <Keuze
        naam="heeftKinderen"
        legend="Heeft u kinderen die bij u wonen?"
        hint="Alleen kinderen jonger dan 27 jaar. Woont er een kind van 27 jaar of ouder bij u? Dat vult u later in bij het onderdeel 'Uw woning'."
        waarde={f.beantwoord.heeftKinderen ? f.leefvorm === "alleenstaande_ouder" || f.kinderen.length > 0 ? "ja" : "nee" : ""}
        onChange={metAntwoord("heeftKinderen", (v) => {
          if (v === "ja") {
            if (f.kinderen.length === 0) zet("kinderen", [nieuwKind()]);
            if (f.leefvorm === "alleenstaande") zet("leefvorm", "alleenstaande_ouder");
          } else {
            zet("kinderen", []);
            if (f.leefvorm === "alleenstaande_ouder") zet("leefvorm", "alleenstaande");
          }
        })}
        fout={fouten.heeftKinderen}
        opties={[
          ["nee", "Nee"],
          ["ja", "Ja"],
        ]}
      />
      {(f.leefvorm === "alleenstaande_ouder" || (f.leefvorm === "paar" && f.kinderen.length > 0)) && (
        <fieldset className="groep">
          <legend className="visueel-verborgen">Kinderen die bij u wonen</legend>
          {fouten.kinderen && <p className="foutmelding">{fouten.kinderen}</p>}
          {f.kinderen.map((k, i) => (
            <fieldset className="kind" key={i}>
              {/* Bij twee of meer kinderen een zichtbaar kopje "Kind 1", "Kind 2": zo weet ook een schermlezer en de foutsamenvatting welk kind het is. */}
              <legend className={f.kinderen.length > 1 ? "kind-kop" : "visueel-verborgen"}>{f.kinderen.length > 1 ? `Kind ${i + 1}` : "Uw kind"}</legend>
              <Datum
                kind
                id={`kind${i}`}
                legend={`Geboortedatum kind ${i + 1}`}
                waarde={k.geboren}
                onChange={(v) => zetKind(i, { geboren: v })}
                fout={fouten[`kind${i}`]}
              />
              {(leeftijdOp(k.geboren, vandaag()) ?? 99) < 13 && (
                <Keuze
                  naam={`opvang${i}`}
                  legend="Als u gaat werken, gaat dit kind dan naar de opvang?"
                  waarde={k.opvangGekozen ? (k.opvang ? "ja" : "nee") : ""}
                  onChange={(v) => zetKind(i, { opvang: v === "ja", opvangGekozen: true })}
                  fout={fouten[`opvang${i}`]}
                  opties={[
                    ["nee", "Nee"],
                    ["ja", "Ja"],
                  ]}
                />
              )}
              {k.opvang && (leeftijdOp(k.geboren, vandaag()) ?? 99) < 13 && (
                <div className="opvang">
                  <Keuze
                    naam={`soort${i}`}
                    legend="Soort opvang"
                    waarde={k.soort}
                    onChange={(v) => zetKind(i, { soort: v })}
                    fout={fouten[`soort${i}`]}
                    opties={[
                      ["dagopvang", "Kinderdagverblijf"],
                      ["bso", "Buitenschoolse opvang"],
                      ["gastouder", "Gastouder"],
                    ]}
                  />
                  <Veld id={`kind${i}uren`} label="Hoeveel uur per week gaat dit kind naar de opvang?" voorbeeld="bijv. 16" waarde={k.uren} onChange={(v) => zetKind(i, { uren: v })} fout={fouten[`kind${i}uren`]} achtervoegsel="uur" />
                  <Veld
                    id={`kind${i}prijs`}
                    voorbeeld={`bijv. ${maxPrijsTekst(k.soort || "dagopvang") || "10,50"}`}
                    label="Prijs per uur"
                    hint={
                      k.soort && maxPrijsTekst(k.soort)
                        ? `Vraag het aan de opvang. Weet u het niet? Laat het vak leeg. De rekenhulp rekent dan met € ${maxPrijsTekst(k.soort)} per uur. Dat is de hoogste prijs per uur waarover u toeslag krijgt.`
                        : "Vraag dit na bij de opvang. Weet u het niet? Laat het vak dan leeg."
                    }
                    waarde={k.uurprijs}
                    onChange={(v) => zetKind(i, { uurprijs: v })}
                    fout={fouten[`kind${i}prijs`]}
                    voorvoegsel="€"
                  />
                </div>
              )}
              {f.kinderen.length > 1 && (
                <button type="button" className="linkknop" onClick={() => zet("kinderen", f.kinderen.filter((_, j) => j !== i))}>
                  Kind {i + 1} verwijderen
                </button>
              )}
            </fieldset>
          ))}
          <button
            type="button"
            className="tweedeknop"
            onClick={() => {
              const nieuw = f.kinderen.length;
              zet("kinderen", [...f.kinderen, nieuwKind()]);
              // De focus gaat naar de geboortedatum van het nieuwe kind.
              requestAnimationFrame(() => document.getElementById(`kind${nieuw}`)?.focus());
            }}
          >
            Kind toevoegen
          </button>
          <Keuze
            naam="krijgtKinderalimentatie"
            legend={f.leefvorm === "paar" ? "Krijgt u of uw partner kinderalimentatie voor deze kinderen?" : "Krijgt u kinderalimentatie voor deze kinderen?"}
            waarde={f.beantwoord.krijgtKinderalimentatie ? f.kinderalimentatieJa ? "ja" : "nee" : ""}
            onChange={metAntwoord("krijgtKinderalimentatie", (v) => zet("kinderalimentatieJa", v === "ja"))}
            fout={fouten.krijgtKinderalimentatie}
            opties={[
              ["nee", "Nee"],
              ["ja", "Ja"],
            ]}
          />
          {f.kinderalimentatieJa && (
            <Veld
              id="kinderalimentatie"
              voorbeeld="bijv. 250"
              label="Kinderalimentatie per maand"
              hint={
                <>
                  <p>Dit telt mee voor de bijstand, maar niet voor de toeslagen. De rekenhulp houdt daar rekening mee.</p>
                  <p className="bron-blok">
                    Bron: <Bron citaat={CITATEN.alimentatie} />, <Bron citaat={CITATEN.toetsingsinkomenKinderalimentatie} />
                  </p>
                </>
              }
              waarde={f.kinderalimentatie}
              onChange={(v) => zet("kinderalimentatie", v)}
              fout={fouten.kinderalimentatie}
              voorvoegsel="€"
            />
          )}
        </fieldset>
      )}

    </section>
  );
}
