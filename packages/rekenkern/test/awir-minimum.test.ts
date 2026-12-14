/**
 * Art. 14 lid 4 en 5 Awir: eerst het jaarbedrag rekenkundig afronden op hele euro's, dan: minder dan € 24 wordt niet
 * toegekend. Getoetst tegen de Toeslagenkaart 2026 van Dienst Toeslagen (TG 710 - 1Z61PL, november 2025), "Zorgtoeslag,
 * Maximaal inkomen: Alleenstaande € 40.857, Aanvrager met toeslagpartner € 51.142". Dat maximum is precies het
 * hoogste inkomen waarbij de afgeronde zorgtoeslag nog € 24 of meer is.
 */
import { describe, expect, it } from "vitest";
import { D } from "../src/geld.ts";
import { toeslagPerMaand, zorgtoeslag } from "../src/modules/toeslagen.ts";
import { Lezer, standaardRegels } from "../src/regels.ts";
import { bereken, type Invoer } from "../src/index.ts";

const l = () => new Lezer(standaardRegels, "2026-11-13");
const zt = (inkomen: number, partner: boolean) => toeslagPerMaand(l(), zorgtoeslag(l(), D(inkomen), partner));

describe("minimum van € 24 per jaar (art. 14 lid 5 Awir)", () => {
  it("alleenstaande: zorgtoeslag tot en met € 40.857, zoals op de Toeslagenkaart 2026", () => {
    expect(zt(40857, false).onderMinimum).toBe(false);
    expect(zt(40857, false).perMaand.gt(0)).toBe(true);
    expect(zt(40858, false).onderMinimum).toBe(true);
    expect(zt(40858, false).perMaand.toString()).toBe("0");
  });
  it("met toeslagpartner: zorgtoeslag tot en met € 51.142, zoals op de Toeslagenkaart 2026", () => {
    expect(zt(51142, true).onderMinimum).toBe(false);
    expect(zt(51143, true).onderMinimum).toBe(true);
  });
  it("eerst afronden, dan toetsen: € 23,50 wordt € 24 en telt mee; € 23,49 niet", () => {
    expect(toeslagPerMaand(l(), D("23.50")).onderMinimum).toBe(false);
    expect(toeslagPerMaand(l(), D("23.49")).onderMinimum).toBe(true);
    // Geen toeslag is geen toeslag onder het minimum.
    expect(toeslagPerMaand(l(), D("0.20")).onderMinimum).toBe(false);
    expect(toeslagPerMaand(l(), D("0")).perMaand.toString()).toBe("0");
  });
  it("de parameter staat alleen bij de berekening als de grens de uitkomst verandert", () => {
    const a = l();
    toeslagPerMaand(a, D("1000"));
    expect(a.gebruikt.some((g) => g.id === "awir.minimum_tegemoetkoming")).toBe(false);
    const b = l();
    toeslagPerMaand(b, D("10"));
    expect(b.gebruikt.some((g) => g.id === "awir.minimum_tegemoetkoming")).toBe(true);
  });
  it("Leidenwerkt: een uitlegstap als de zorgtoeslag hierdoor € 0 wordt", () => {
    const invoer: Invoer = {
      datum: "2026-11-13",
      gemeente: "leiden",
      leefvorm: "alleenstaande",
      leeftijd: 35,
      kinderen: [],
      kostendelers: 0,
      wonen: { soort: "huur", kaleHuurPerMaand: 650 },
      nieuwWerk: { brutoMaandloon: 3160 },
      vrijlatingFase: "geen",
    };
    const post = bereken(invoer).werk.posten.find((p) => p.id === "zorgtoeslag")!;
    expect(post.perMaand).toBe("0.00");
    expect(post.stappen.some((s) => s.tekst.replace(/\s/g, " ") === "Minder dan € 24 per jaar: Dienst Toeslagen betaalt dit niet uit")).toBe(true);
    expect(post.parameters.some((p) => p.id === "awir.minimum_tegemoetkoming")).toBe(true);
  });
});
