import { CITATEN } from "@rekenhulp/rekenkern";
import { Bron } from "./Bron.tsx";

/**
 * De uitleg bij "Woont u samen met een partner?", in beide tools gelijk. Het begrip partner volgt de Participatiewet
 * (art. 3 lid 2 en 3). Dienst Toeslagen heeft een eigen begrip (art. 3 Awir); daarnaar verwijst de laatste zin.
 */
export function PartnerUitleg() {
  return (
    <>
      <p className="hint-kop">Wie is uw partner?</p>
      <p>
        Deze uitleg is voor de bijstand en de regelingen van de gemeente Leiden.
      </p>
      <p>Uw partner is uw man of vrouw.</p>
      <p>
        Woont u samen met iemand en zorgt u voor elkaar? Dan is die persoon ook
        uw partner. U doet dan bijvoorbeeld samen boodschappen. Of u betaalt
        samen de rekeningen. U hoeft niet verliefd op elkaar te zijn.
      </p>
      <p className="hint-kop">Wie is geen partner?</p>
      <p>De volgende mensen zijn geen partner:</p>
      <ul>
        <li>uw vader of moeder</li>
        <li>uw kind</li>
        <li>de partner van uw vader of moeder</li>
        <li>iemand die bij u woont omdat u hulp nodig heeft</li>
        <li>iemand die bij u woont omdat hij of zij zelf hulp nodig heeft</li>
      </ul>
      <p className="hint-kop">En voor de toeslagen?</p>
      <p>Dienst Toeslagen heeft soms andere regels voor een partner.</p>
      <p className="bron-blok">
        Bron: <Bron citaat={CITATEN.pw3} />,{" "}
        <Bron citaat={CITATEN.toeslagpartner} />
      </p>
    </>
  );
}
