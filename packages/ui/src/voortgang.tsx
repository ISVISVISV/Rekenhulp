/**
 * De voortgang bovenaan de vragen. Een stap die al klaar is, is een knop: daarmee gaat u terug naar die stap.
 * De laatste stap (uitkomst of overzicht) heeft geen voortgang, dus "klaar" is altijd een eerdere stap.
 */
export function Voortgang({ stappen, stap, naarStap }: { stappen: string[]; stap: number; naarStap: (doel: number) => void }) {
  return (
    <ol className="voortgang" aria-label="Voortgang">
      {stappen.map((naam, i) => {
        const klaar = i + 1 < stap;
        const inhoud = (
          <>
            <span className="nummer">{i + 1}</span>
            <span className="naam">{naam}</span>
          </>
        );
        return (
          <li key={naam} aria-current={i + 1 === stap ? "step" : undefined} className={klaar ? "klaar" : undefined}>
            {klaar ? (
              <button type="button" className="stap-terug" aria-label={`Terug naar stap ${i + 1}: ${naam}`} onClick={() => naarStap(i + 1)}>
                {inhoud}
              </button>
            ) : (
              inhoud
            )}
          </li>
        );
      })}
    </ol>
  );
}
