/**
 * De periodes in de uitkomst van Leidenwerkt voor wie al langer werkt (issue #253, review in #256).
 * De vormen van de periodes komen uit vrijlatingUitleg() in packages/rekenkern/src/periodes.ts.
 */
import { describe, expect, it } from "vitest";
import { namenBijVrijlatingR, zonderPeriodesVoorVast } from "../../../leidenwerkt/src/periodekeuze.ts";
import { leegFormulier, vasteFase, type Formulier } from "../../../leidenwerkt/src/formulier.ts";

type P = { fase: "start" | "later" | "geen"; naam: string };
const fases = (l: P[]) => l.map((p) => p.fase);

describe("periodes bij een vaste fase", () => {
  it("2026, zonder r: alleen de periode na de eerste vrijlating", () => {
    const lijst: P[] = [
      { fase: "start", naam: "Maand 1 t/m 6" },
      { fase: "later", naam: "Vanaf maand 7" },
    ];
    expect(fases(zonderPeriodesVoorVast(lijst, "later"))).toEqual(["later"]);
  });

  it("2026, alleenstaande ouder met r: twee periodes, met de duur uit de regels", () => {
    const lijst: P[] = [
      { fase: "start", naam: "Maand 1 t/m 6" },
      { fase: "later", naam: "Maand 7 t/m 36" },
      { fase: "geen", naam: "Vanaf maand 37" },
    ];
    const uit = namenBijVrijlatingR(zonderPeriodesVoorVast(lijst, "later"), "later", "2026-11-13");
    expect(uit.map((p) => p.naam)).toEqual(["Met vrijlating (hoogstens 30 maanden)", "Zonder vrijlating"]);
  });

  it("2027, medische urenbeperking: één periode 'start' blijft staan (geen lege lijst)", () => {
    const lijst: P[] = [{ fase: "start", naam: "Zolang u bijstand krijgt" }];
    expect(fases(zonderPeriodesVoorVast(lijst, "later"))).toEqual(["start"]);
  });

  it("zonder vaste fase blijft alles staan, en krijgen de periodes hun eigen namen", () => {
    const lijst: P[] = [
      { fase: "start", naam: "Maand 1 t/m 6" },
      { fase: "later", naam: "Maand 7 t/m 36" },
      { fase: "geen", naam: "Vanaf maand 37" },
    ];
    expect(namenBijVrijlatingR(zonderPeriodesVoorVast(lijst, undefined), undefined, "2026-11-13")).toEqual(lijst);
  });
});

describe("vasteFase", () => {
  const f = (over: Partial<Formulier>) => ({ ...leegFormulier, werktNu: true, werktAl: "lang", ...over }) as Formulier;
  it("wie al lang werkt: de periode daarna", () => {
    expect(vasteFase(f({}))).toBe("later");
  });
  it("2027 met overgangsrecht (art. 78ff Pw): geen vaste fase, want de uitleg kent 'Rest van uw periode' en 'Daarna'", () => {
    expect(vasteFase(f({ overgang: "r" }))).toBeUndefined();
    expect(vasteFase(f({ overgang: "n" }))).toBeUndefined();
  });
});
