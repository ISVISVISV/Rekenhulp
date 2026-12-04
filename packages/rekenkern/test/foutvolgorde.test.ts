/**
 * De foutsamenvatting van Leidenwerkt volgt de volgorde van controleer(). Die moet de volgorde
 * van de vragen op de pagina volgen, van boven naar beneden (pull request #258).
 */
import { describe, expect, it } from "vitest";
import { controleer, leegFormulier, nieuwKind, zetVandaag, type Formulier } from "../../../leidenwerkt/src/formulier.ts";

zetVandaag("2026-11-13");
const f = (over: Partial<Formulier>) => ({ ...leegFormulier, ...over }) as Formulier;

describe("volgorde van de foutmeldingen", () => {
  it("stap 1: geboortedatum, partner, geboortedatum partner, kinderen", () => {
    expect(Object.keys(controleer(f({}), 1))).toEqual(["geboren", "partner", "heeftKinderen"]);
    const paar = f({ leefvorm: "paar", beantwoord: { partner: true }, kinderen: [{ ...nieuwKind(), geboren: "" }] });
    expect(Object.keys(controleer(paar, 1)).slice(0, 3)).toEqual(["geboren", "partnerGeboren", "heeftKinderen"]);
  });

  it("stap 2: waar u woont, huur, andere bewoners, aantallen", () => {
    expect(Object.keys(controleer(f({}), 2))).toEqual(["woont"]);
    const huur = f({ woont: "huur", andereBewoners: true, beantwoord: { andereBewoners: true }, kostendelers: "x" });
    expect(Object.keys(controleer(huur, 2))).toEqual(["kaleHuur", "kostendelers", "jongeHuisgenoten"]);
  });

  it("stap 3: partner, ander inkomen, uw werk nu, dan het werk straks", () => {
    const paar = f({ leefvorm: "paar", werktNu: true, beantwoord: { werktNu: true }, nuPer: "uur", nuLoon: "15" });
    expect(Object.keys(controleer(paar, 3))).toEqual(["partnerWerkt", "heeftAnderInkomen", "nuUren", "nuallIn", "werktAl", "verandering"]);
    const nieuw = f({ beantwoord: { werktNu: true, heeftAnderInkomen: true }, per: "uur", loon: "15" });
    expect(Object.keys(controleer(nieuw, 3))).toEqual(["uren", "straksallIn"]);
  });
});
