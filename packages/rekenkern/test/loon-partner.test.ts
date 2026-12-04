/**
 * Het loon van de partner op dezelfde manieren als het eigen loon (#251): bruto of netto,
 * per maand, week of 4 weken, of per uur met uren en vakantiegeld.
 */
import { describe, expect, it } from "vitest";
import { bereken, type Invoer, type Werk } from "../src/index.js";

const DATUM = "2026-11-21";

const stel = (werk: Werk): Invoer =>
  ({
    datum: DATUM,
    gemeente: "leiden",
    leefvorm: "paar",
    leeftijd: 40,
    partner: { leeftijd: 38, werk, werktKort: false },
    kinderen: [],
    kostendelers: 0,
    wonen: { soort: "huur", kaleHuurPerMaand: 700, zelfstandig: true },
    nieuwWerk: { brutoMaandloon: 900, urenPerWeek: 16 },
    vrijlatingFase: "later",
  }) as Invoer;

const post = (i: Invoer, id: string) => bereken(i).werk.posten.find((p) => p.id === id);
const nettoPartner = (w: Werk) => Number(post(stel(w), "loon_partner")?.perMaand ?? 0);

describe("loon van de partner (#251)", () => {
  it("een bruto maandloon geeft dezelfde uitkomst als voorheen", () => {
    const r = bereken(stel({ brutoMaandloon: 450 }));
    expect(r.werk.posten.find((p) => p.id === "loon_partner")?.perMaand).toBe("486.00");
  });

  it("een netto maandloon wordt teruggerekend naar bruto, en telt dus niet als € 0", () => {
    const netto = nettoPartner({ nettoMaandloon: 1000 });
    // Netto zonder vakantiegeld € 1.000; in de tabel met vakantiegeld erbij.
    expect(netto).toBeGreaterThan(1000);
    expect(netto).toBeLessThan(1100);
  });

  it("een uurloon telt met de uren: € 15 × 20 uur is hetzelfde als € 1.300 bruto per maand", () => {
    expect(nettoPartner({ brutoUurloon: 15, urenPerWeek: 20 })).toBe(nettoPartner({ brutoMaandloon: 1300 }));
  });

  it("all-in uurloon: geen vakantiegeld erbij", () => {
    expect(nettoPartner({ brutoUurloon: 15, urenPerWeek: 20, vakantiegeld: 0 })).toBeLessThan(nettoPartner({ brutoUurloon: 15, urenPerWeek: 20 }));
  });

  it("weekloon en vierwekenloon: omgerekend naar een maand, met dezelfde uitleg als bij het eigen loon", () => {
    expect(nettoPartner({ brutoWeekloon: 300 })).toBe(nettoPartner({ brutoMaandloon: 1300 }));
    const p = post(stel({ nettoVierwekenloon: 900 }), "loon_partner")!;
    expect(p.stappen.map((s) => s.tekst)).toContain("Netto loon per 4 weken dat u invulde voor uw partner");
    expect(p.aannames.join(" ")).toContain("Bij een vierwekenloon krijgt uw partner 13 keer per jaar loon.");
  });

  it("de melding over loon per 4 weken geldt ook voor het loon van de partner", () => {
    const r = bereken(stel({ brutoVierwekenloon: 400 }));
    const tekst = r.signalen.find((s) => s.kop === "Loon per 4 weken")?.tekst;
    expect(tekst).toContain("Uw partner krijgt 13 keer per jaar loon.");
    expect(tekst).toContain("kijkt wat uw partner verdiende.");
  });

  it("all-in uurloon: geen aanname over vakantiegeld dat over 12 maanden verdeeld is", () => {
    const p = post(stel({ brutoUurloon: 15, urenPerWeek: 20, vakantiegeld: 0 }), "loon_partner")!;
    expect(p.aannames.join(" ")).not.toContain("over 12 maanden verdeeld");
    expect(p.aannames.join(" ")).toContain("Er is daarom geen vakantiegeld bij opgeteld.");
  });
});
