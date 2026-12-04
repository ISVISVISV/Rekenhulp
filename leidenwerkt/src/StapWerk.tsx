/** Stap 3 van Leidenwerkt: werk en inkomen. Het werk van uw partner, ander inkomen, en dan uw eigen werk: nu en straks. */
import { CITATEN, Lezer, standaardRegels } from "@rekenhulp/rekenkern";
import { Bron, Keuze, Veld } from "@rekenhulp/ui";
import { heeftOpvang, rekendatum, vrijlatingMaanden, type Fouten, type Formulier } from "./formulier.ts";
import { antwoordHulp, type StapProps } from "./stap.ts";

/** De overgangsvraag heeft pas zin als de bijstandsnormen voor vandaag bekend zijn. */
const normenBekend = () => new Lezer(standaardRegels, rekendatum().datum).bestaat("pw.norm.alleenstaande");

function LoonVelden({
  prefix,
  per,
  loon,
  uren,
  zetPer,
  zetLoon,
  zetUren,
  allIn,
  zetAllIn,
  fouten,
  extra,
}: {
  /** Werk erbij, naast het huidige werk: de urenvraag gaat over het extra werk. */
  extra?: boolean;
  prefix: string;
  allIn: Formulier["allIn"];
  zetAllIn: (v: Formulier["allIn"]) => void;
  per: Formulier["per"];
  loon: string;
  uren: string;
  zetPer: (v: Formulier["per"]) => void;
  zetLoon: (v: string) => void;
  zetUren: (v: string) => void;
  fouten: Fouten;
}) {
  // Het loon van de partner: dezelfde vragen, maar uren alleen bij een uurloon (er is geen urenschuif voor de partner).
  const partner = prefix === "partner";
  const loonId = prefix === "nu" ? "nuLoon" : partner ? "partnerLoon" : "loon";
  const urenId = prefix === "nu" ? "nuUren" : partner ? "partnerUren" : "uren";
  const voor = per === "uur" || partner ? "" : prefix === "nu" ? " voor de uren die u nu werkt" : " voor deze uren";
  const rekening = partner ? "(wat op de rekening komt)" : "(wat op mijn rekening komt)";
  return (
    <>
      {!partner && (<Veld
        id={urenId}
        label={prefix === "nu" ? "Hoeveel uur per week werkt u nu?" : extra ? "Hoeveel uur per week gaat u bij het extra werk werken?" : "Hoeveel uur per week gaat u werken?"}
        voorbeeld="bijv. 24"
        hint={
          prefix === "nu"
            ? "Gemiddeld per week. Werkt u wisselende uren? Neem het gemiddelde van de laatste maanden."
            : "Gemiddeld per week. Met de uren rekent de rekenhulp uit wat u per uur verdient. Zo ziet u bij de uitkomst wat meer of minder uren oplevert."
        }
        waarde={uren}
        onChange={zetUren}
        fout={fouten[urenId]}
        achtervoegsel="uur"
      />)}
      <Keuze
        naam={`${prefix}per`}
        legend={partner ? "Welk bedrag van het loon van uw partner weet u?" : "Welk bedrag van uw loon weet u?"}
        waarde={per}
        onChange={zetPer}
        fout={fouten[`${prefix}per`]}
        opties={[
          ["maand", "Bruto loon per maand"],
          ["netto", `Netto loon per maand ${rekening}`],
          ["week", "Bruto loon per week"],
          ["nettoweek", `Netto loon per week ${rekening}`],
          ["vierweken", "Bruto loon per 4 weken"],
          ["nettovierweken", `Netto loon per 4 weken ${rekening}`],
          ["uur", "Bruto loon per uur"],
        ]}
      />
      {per && (
        <Veld
          id={loonId}
          voorbeeld={per === "uur" ? "bijv. 15,00" : per === "week" ? "bijv. 420" : per === "netto" ? "bijv. 1.300" : per === "nettoweek" ? "bijv. 350" : per === "vierweken" ? "bijv. 1.650" : per === "nettovierweken" ? "bijv. 1.200" : "bijv. 1.800"}
          label={
            (per === "uur"
              ? "Bedrag per uur"
              : per === "week"
                ? "Bruto loon per week"
                : per === "netto"
                  ? "Netto loon per maand"
                  : per === "nettoweek"
                    ? "Netto loon per week"
                    : per === "vierweken"
                      ? "Bruto loon per 4 weken"
                      : per === "nettovierweken"
                        ? "Netto loon per 4 weken"
                        : "Bruto loon per maand") + voor + (partner ? " van uw partner" : "")
          }
          hint={
            per === "uur"
              ? partner
                ? "Het bruto loon per uur. Staat in het contract of op de loonstrook van uw partner. 'Bruto' is het bedrag vóór belasting."
                : "Het bruto loon per uur. Staat in de vacature of het contract. 'Bruto' is het bedrag vóór belasting."
              : per === "netto" || per === "nettoweek" || per === "nettovierweken"
                ? `Het bedrag dat ${partner ? "uw partner" : "u"} ${per === "netto" ? "elke maand" : per === "nettoweek" ? "elke week" : "elke 4 weken"} op de rekening krijgt, zonder vakantiegeld. Staat onderaan op de loonstrook. De rekenhulp telt het vakantiegeld zelf mee.`
                : `Neem het loon uit ${partner ? "het contract of van de loonstrook van uw partner" : "uw contract of van uw loonstrook"}, zonder vakantiegeld. De rekenhulp telt het vakantiegeld zelf mee. 'Bruto' is het bedrag vóór belasting.`
          }
          waarde={loon}
          onChange={zetLoon}
          fout={fouten[loonId]}
          voorvoegsel="€"
        />
      )}
      {partner && per === "uur" && (
        <Veld
          id={urenId}
          label="Hoeveel uur per week werkt uw partner?"
          voorbeeld="bijv. 24"
          hint="Gemiddeld per week. Werkt uw partner wisselende uren? Neem het gemiddelde van de laatste maanden."
          waarde={uren}
          onChange={zetUren}
          fout={fouten[urenId]}
          achtervoegsel="uur"
        />
      )}
      {per === "uur" && (
        <Keuze
          naam={`${prefix}allIn`}
          legend={partner ? "Zit het vakantiegeld al in het uurloon van uw partner?" : "Zit het vakantiegeld al in dit uurloon?"}
          hint={`Meestal komt het vakantiegeld apart, één keer per jaar. Bij uitzendwerk of in de horeca zit het soms al in het uurloon. Dat heet een all-in uurloon. Het staat in ${partner ? "het contract of op de loonstrook van uw partner" : "uw contract of op uw loonstrook"}.`}
          waarde={allIn}
          onChange={zetAllIn}
          fout={fouten[`${prefix}allIn`]}
          opties={[
            ["nee", partner ? "Nee, het komt apart" : "Nee, ik krijg het apart"],
            ["ja", "Ja, het is een all-in uurloon"],
            ["onbekend", "Ik weet het niet"],
          ]}
        />
      )}
    </>
  );
}

export function StapWerk({ f, zet, fouten }: StapProps) {
  const metAntwoord = antwoordHulp(f, zet);
  return (
    <section>
      {f.leefvorm === "paar" && (
        <>
          <h2 className="deel">Werk van uw partner</h2>
          <Keuze
            naam="partnerWerkt"
            legend="Heeft uw partner betaald werk?"
            hint="Kies alleen 'ja' als uw partner nu al werkt. Een bijbaan van een paar uur per week telt ook."
            waarde={f.beantwoord.partnerWerkt ? (f.partnerWerkt ? "ja" : "nee") : ""}
            onChange={metAntwoord("partnerWerkt", (v) => zet("partnerWerkt", v === "ja"))}
            fout={fouten.partnerWerkt}
            opties={[
              ["nee", "Nee"],
              ["ja", "Ja"],
            ]}
          />
          {f.partnerWerkt && (
            <>
              <LoonVelden
                prefix="partner"
                per={f.partnerPer}
                loon={f.partnerLoon}
                uren={f.partnerUren}
                zetPer={(v) => {
                  // Een bedrag hoort bij één soort loon; bij een andere keuze begint het veld leeg.
                  if (v !== f.partnerPer) zet("partnerLoon", "");
                  zet("partnerPer", v);
                }}
                zetLoon={(v) => zet("partnerLoon", v)}
                zetUren={(v) => zet("partnerUren", v)}
                allIn={f.partnerAllIn}
                zetAllIn={(v) => zet("partnerAllIn", v)}
                fouten={fouten}
              />
              <Keuze
                naam="partnerWerktAl"
                legend="Hoe lang werkt uw partner al naast de bijstand?"
                hint={`Dit is nodig om uit te rekenen of uw partner een deel van het loon mag houden. Dat heet de vrijlating. Die geldt alleen in de eerste ${vrijlatingMaanden()} maanden.`}
                waarde={f.partnerWerktAl}
                onChange={(v) => zet("partnerWerktAl", v)}
                fout={fouten.partnerWerktAl}
                opties={[
                  ["kort", `Korter dan ${vrijlatingMaanden()} maanden`],
                  ["lang", `${vrijlatingMaanden()} maanden of langer`],
                ]}
              />
            </>
          )}
        </>
      )}

      <h2 className="deel">Ander inkomen</h2>
      <Keuze
        naam="heeftAnderInkomen"
        legend={f.leefvorm === "paar" ? "Heeft u of uw partner ander inkomen dan bijstand en loon?" : "Heeft u ander inkomen dan bijstand en loon?"}
        hint={
          <>
            <p>
              Bijvoorbeeld partneralimentatie, een uitkering (zoals WW of Wajong) of een pensioen. {f.kinderen.length > 0 ? "Kinderalimentatie vulde u al in, bij uw kinderen. " : ""}De gemeente vult uw inkomen aan tot de
              bijstandsnorm. Met ander inkomen krijgt u dus minder bijstand. Kinderbijslag, kindgebonden budget en toeslagen telt u niet mee.
              Die rekent de rekenhulp zelf uit.
            </p>
            <p className="bron-blok">
              Bron: <Bron citaat={CITATEN.pw32} />, <Bron citaat={CITATEN.alimentatie} />
            </p>
          </>
        }
        waarde={f.beantwoord.heeftAnderInkomen ? f.heeftAnderInkomen ? "ja" : "nee" : ""}
        onChange={metAntwoord("heeftAnderInkomen", (v) => zet("heeftAnderInkomen", v === "ja"))}
        fout={fouten.heeftAnderInkomen}
        opties={[
          ["nee", "Nee"],
          ["ja", "Ja"],
        ]}
      />
      {f.heeftAnderInkomen && (
        <div className="groep-velden">
          <p className="uitleg-paar">Vul in wat u heeft. Heeft u iets niet? Laat het vak leeg.</p>
          <Veld
            id="partneralimentatie"
            voorbeeld="bijv. 300"
            label="Partneralimentatie per maand (wat u ontvangt)"
            hint={
              <>
                <p>Alimentatie voor uzelf, van uw ex-partner. Over dit bedrag betaalt u nog belasting. De rekenhulp trekt die er zelf af.</p>
                <p className="bron-blok">
                  Bron: <Bron citaat={CITATEN.pw31lid3} />
                </p>
              </>
            }
            waarde={f.partneralimentatie}
            onChange={(v) => zet("partneralimentatie", v)}
            fout={fouten.partneralimentatie}
            voorvoegsel="€"
          />
          <Veld
            id="anderInkomen"
            voorbeeld="bijv. 250"
            label={f.leefvorm === "paar" ? "Ander inkomen per maand van u en uw partner samen (wat op uw rekening komt)" : "Ander inkomen per maand (wat op uw rekening komt)"}
            waarde={f.anderInkomen}
            onChange={(v) => zet("anderInkomen", v)}
            fout={fouten.anderInkomen}
            voorvoegsel="€"
          />
        </div>
      )}


      {/* Besluit 47: eerst het inkomen dat blijft (partner, ander inkomen), dan het eigen werk in één stuk: nu en straks. */}
      <h2 className="deel">Uw werk</h2>
      <Keuze
        naam="werktNu"
        legend="Heeft u nu al betaald werk naast uw bijstand?"
        waarde={f.beantwoord.werktNu ? f.werktNu ? "ja" : "nee" : ""}
        onChange={metAntwoord("werktNu", (v) => zet("werktNu", v === "ja"))}
        fout={fouten.werktNu}
        opties={[
          ["nee", "Nee"],
          ["ja", "Ja"],
        ]}
      />
      {f.werktNu && (
        <>
        <fieldset className="groep">
          <legend className="visueel-verborgen">Uw werk nu</legend>
          <LoonVelden
            prefix="nu"
            per={f.nuPer}
            loon={f.nuLoon}
            uren={f.nuUren}
            zetPer={(v) => {
              // Een bedrag hoort bij één soort loon; bij een andere keuze begint het veld leeg.
              if (v !== f.nuPer) zet("nuLoon", "");
              zet("nuPer", v);
            }}
            zetLoon={(v) => zet("nuLoon", v)}
            zetUren={(v) => zet("nuUren", v)}
            allIn={f.nuAllIn}
            zetAllIn={(v) => zet("nuAllIn", v)}
            fouten={fouten}
          />
          <Keuze
            naam="werktAl"
            legend="Hoe lang werkt u al naast de bijstand?"
            hint={`In de eerste ${vrijlatingMaanden()} maanden mag u een deel van uw loon extra houden. Daarna meestal niet meer. Zo weet de rekenhulp welke regel voor u geldt.`}
            waarde={f.werktAl}
            onChange={(v) => zet("werktAl", v)}
            fout={fouten.werktAl}
            opties={[
              ["kort", `Korter dan ${vrijlatingMaanden()} maanden`],
              ["lang", `${vrijlatingMaanden()} maanden of langer`],
            ]}
          />
          {heeftOpvang(f) && (
            <Keuze
              naam="opvangNu"
              legend={f.kinderen.filter((k) => k.opvang).length > 1 ? "Gaan uw kinderen nu al naar de kinderopvang?" : "Gaat uw kind nu al naar de kinderopvang?"}
              hint="Dan rekent de rekenhulp de kosten en de toeslag voor de kinderopvang ook mee in de situatie zoals die nu is."
              waarde={f.opvangNu}
              onChange={(v) => zet("opvangNu", v)}
              fout={fouten.opvangNu}
              opties={[
                ["ja", "Ja, met dezelfde uren"],
                ["nee", "Nee, dat begint pas met het nieuwe werk"],
              ]}
            />
          )}
        </fieldset>
        </>
      )}

      {f.werktNu && rekendatum().datum >= "2027-01-01" && rekendatum().datum < "2028-01-01" && normenBekend() && (
        <Keuze
          naam="overgang"
          legend="Mocht u in december 2026 al een deel van uw loon houden naast de bijstand?"
          waarde={f.overgang}
          onChange={(v) => zet("overgang", v)}
          opties={[
            ["", "Nee, of ik weet het niet"],
            ["n", "Ja, 25% van mijn loon (de eerste 6 maanden)"],
            ["r", "Ja, 12,5% als alleenstaande ouder"],
          ]}
        />
      )}

      <Keuze
        naam="medisch"
        legend="Heeft de gemeente vastgesteld dat u door uw gezondheid minder uren kunt werken?"
        hint="Dit gaat over uzelf. De gemeente stelt dit vast na een medisch advies, en u heeft daar dan een brief over gekregen. Weet u het niet? Kies dan het eerste antwoord. Vraag het uw contactpersoon bij de gemeente."
        waarde={f.medisch ? "ja" : "nee"}
        onChange={(v) => zet("medisch", v === "ja")}
        opties={[
          ["nee", "Nee, of ik weet het niet"],
          ["ja", "Ja, ik heb een medische urenbeperking"],
        ]}
      />

      {/* Een kop voor het werk straks, zodat de vragen hieronder een eigen deel zijn, na het werk van nu. */}
      <h2 className="deel">
        {!f.werktNu
          ? "Het werk dat u overweegt"
          : f.verandering === "meer"
            ? "Meer uren werken"
            : f.verandering === "erbij"
              ? "Het extra werk"
              : f.verandering === "ander"
                ? "Het nieuwe werk"
                : "Uw werk straks"}
      </h2>
      {f.werktNu && (
        <Keuze
          naam="verandering"
          legend="Wat verandert er aan uw werk?"
          hint="Meer uren: u blijft bij dezelfde werkgever en werkt meer uren. Ander werk: u stopt met uw huidige werk en begint ergens anders. Werk erbij: u houdt uw huidige werk en neemt er een tweede baan bij."
          waarde={f.verandering}
          onChange={(v) => zet("verandering", v)}
          fout={fouten.verandering}
          opties={[
            ["meer", "Ik ga meer uren werken bij mijn huidige werk"],
            ["ander", "Ik krijg ander werk in plaats van mijn huidige werk"],
            ["erbij", "Ik neem er werk bij, naast mijn huidige werk"],
          ]}
        />
      )}

      {f.werktNu && f.verandering === "meer" && (
        <Veld
          id="meerUren"
          voorbeeld={`bijv. ${Math.min(60, (Number(f.nuUren) || 16) + 8)}`}
          label="Hoeveel uur per week gaat u in totaal werken?"
          hint={`Nu werkt u ${f.nuUren || "…"} uur per week. De rekenhulp gaat uit van hetzelfde uurloon.`}
          waarde={f.meerUren}
          onChange={(v) => zet("meerUren", v)}
          fout={fouten.meerUren}
          achtervoegsel="uur"
        />
      )}

      {(!f.werktNu || f.verandering === "ander" || f.verandering === "erbij") && (
        <>
          <LoonVelden
            extra={f.werktNu && f.verandering === "erbij"}
            prefix="straks"
            per={f.per}
            loon={f.loon}
            uren={f.uren}
            zetPer={(v) => {
              // Een bedrag hoort bij één soort loon; bij een andere keuze begint het veld leeg.
              if (v !== f.per) zet("loon", "");
              zet("per", v);
            }}
            zetLoon={(v) => zet("loon", v)}
            zetUren={(v) => zet("uren", v)}
            allIn={f.allIn}
            zetAllIn={(v) => zet("allIn", v)}
            fouten={fouten}
          />
        </>
      )}
      <Veld
        id="reiskosten"
        voorbeeld="bijv. 40"
        label={!f.werktNu ? "Reiskosten per maand" : f.verandering === "ander" ? "Hoeveel meer reiskosten heeft het nieuwe werk per maand dan uw huidige werk?" : "Hoeveel reiskosten komen erbij per maand?"}
        hint={
          f.werktNu
            ? "Reist u straks vaker of verder dan nu? Vul in wat u daardoor meer betaalt. Bijvoorbeeld OV-kosten of benzine. Verandert er niets? Laat het vak leeg."
            : "Bijvoorbeeld OV-kosten of benzine."
        }
        waarde={f.reiskosten}
        onChange={(v) => zet("reiskosten", v)}
        fout={fouten.reiskosten}
        voorvoegsel="€"
      />
      <Veld
        id="vergoeding"
        voorbeeld="bijv. 40"
        label={f.werktNu ? "Hoeveel reiskostenvergoeding van de werkgever komt erbij per maand?" : "Reiskostenvergoeding van de werkgever per maand"}
        waarde={f.vergoeding}
        onChange={(v) => zet("vergoeding", v)}
        fout={fouten.vergoeding}
        voorvoegsel="€"
      />
      <Veld
        id="overigeKosten"
        voorbeeld="bijv. 10"
        label={f.werktNu ? "Hoeveel andere kosten door het werk komen erbij per maand?" : "Andere kosten door het werk per maand"}
        hint={heeftOpvang(f) ? "Bijvoorbeeld werkkleding. De kinderopvang vulde u al in bij uw huishouden." : "Bijvoorbeeld werkkleding."}
        waarde={f.overigeKosten}
        onChange={(v) => zet("overigeKosten", v)}
        fout={fouten.overigeKosten}
        voorvoegsel="€"
      />
    </section>
  );
}
