/** Welke periodes de uitkomst laat kiezen als de gebruiker al langer werkt (issue #253). */
import { Lezer, OntbrekendeParameter, standaardRegels } from "@rekenhulp/rekenkern";

type Fase = "start" | "later" | "geen";

/**
 * Bij een vaste fase vallen de periodes ervóór weg. Anders rekent naarInvoer() "start" als de vaste fase door,
 * en verdwijnt die fase bij het samenvoegen. Komt de vaste fase niet in de lijst voor (2027: medische
 * urenbeperking, één periode "start"), dan blijft de lijst zoals hij is.
 */
export function zonderPeriodesVoorVast<P extends { fase: Fase }>(lijst: P[], vast: Fase | undefined): P[] {
  return vast && lijst.some((p) => p.fase === vast) ? lijst.filter((p) => p.fase !== "start") : lijst;
}

/**
 * Alleenstaande ouder die al 6 maanden of langer werkt: de vrijlating onder r (art. 31 lid 2 Pw) duurt hoogstens
 * 30 maanden. Hoeveel daarvan al voorbij is, of de vrijlating voor u geldt, weet de rekenhulp niet. Daarom twee
 * periodes zonder maandnummers (besluit van de beheerder, 4 december 2026). De duur komt uit de regels.
 */
export function namenBijVrijlatingR<P extends { fase: Fase; naam: string }>(lijst: P[], vast: Fase | undefined, datum: string): P[] {
  if (!vast || lijst.length < 2 || lijst[0].fase !== "later" || lijst[1].fase !== "geen") return lijst;
  let duur = 30;
  try {
    duur = new Lezer(standaardRegels, datum).aantal("pw.vrijlating_r.duur").toNumber();
  } catch (e) {
    if (!(e instanceof OntbrekendeParameter)) throw e;
  }
  return lijst.map((p, i) => (i === 0 ? { ...p, naam: `Met vrijlating (hoogstens ${duur} maanden)` } : i === 1 ? { ...p, naam: "Zonder vrijlating" } : p));
}
