/**
 * Toeslagpartner vanaf 2027 (art. 3 Awir, Stb. 2026, 326). Een partner voor de bijstand is dan niet altijd ook toeslagpartner.
 *
 * Veel bedragen voor 2027 zijn nog niet gepubliceerd. Om het mechanisme te toetsen, vult deze test elk ontbrekend bedrag
 * voor 2027 aan met het bedrag van 2026. Die kopieën staan niet in regels/ en worden nooit in de app gebruikt.
 */
import { describe, expect, it } from "vitest";
import { bereken, checkRegelingen, RegelSet, ruweParameters, type CheckInvoer, type Invoer, type RuweParameter, type Uitslag, type Vermogen } from "../src/index.ts";

const DATUM = "2027-03-01";
const geldig = (p: RuweParameter, d: string) => p.geldig_van <= d && (!p.geldig_tot || p.geldig_tot >= d) && p.status !== "ontbrekend";
const kopie: RuweParameter[] = [];
for (const id of new Set(ruweParameters.map((p) => p.id))) {
  const lijst = ruweParameters.filter((p) => p.id === id);
  if (lijst.some((p) => geldig(p, DATUM))) continue;
  const laatste = lijst.filter((p) => p.status !== "ontbrekend").sort((a, b) => (a.geldig_van < b.geldig_van ? 1 : -1))[0];
  if (laatste && !laatste.vervalt) kopie.push({ ...laatste, omschrijving: "TEST: kopie van het laatste bedrag", geldig_van: "2027-01-01", geldig_tot: null });
}
const regels2027 = new RegelSet([...ruweParameters.filter((p) => !(p.geldig_van >= "2027-01-01" && p.status === "ontbrekend")), ...kopie]);

// Leidenwerkt
const werk = (over: Partial<Invoer> = {}): Invoer => ({
  datum: DATUM,
  gemeente: "leiden",
  leefvorm: "paar",
  leeftijd: 35,
  partner: { leeftijd: 35, werk: { brutoMaandloon: 2500 } },
  kinderen: [],
  kostendelers: 0,
  wonen: { soort: "anders" },
  nieuwWerk: { brutoMaandloon: 1200 },
  vrijlatingFase: "start",
  ...over,
});
const post = (i: Invoer, id: string, kant: "huidig" | "werk" = "werk") => bereken(i, regels2027)[kant].posten.find((p) => p.id === id);

describe("Leidenwerkt: geen toeslagpartner", () => {
  it("zonder antwoord of met ja: één zorgtoeslag voor het huishouden", () => {
    for (const toeslagpartner of [undefined, true]) {
      expect(post(werk({ toeslagpartner }), "zorgtoeslag")!.label).toBe("Zorgtoeslag");
      expect(post(werk({ toeslagpartner }), "zorgtoeslag_partner")).toBeUndefined();
    }
  });
  it("nee: zorgtoeslag voor u en voor uw partner, ieder met het eigen inkomen", () => {
    const i = werk({ toeslagpartner: false });
    expect(post(i, "zorgtoeslag")!.label).toBe("Zorgtoeslag voor u");
    expect(post(i, "zorgtoeslag_partner")!.label).toBe("Zorgtoeslag voor uw partner");
    // Samen meer dan als stel: ieder een eigen drempel.
    const samen = Number(post(werk(), "zorgtoeslag")!.perMaand);
    expect(Number(post(i, "zorgtoeslag")!.perMaand) + Number(post(i, "zorgtoeslag_partner")!.perMaand)).toBeGreaterThanOrEqual(samen);
  });
  it("nee: de grens van € 24 per jaar (art. 14 lid 5 Awir) geldt voor ieder apart, niet voor de som", () => {
    // Zoek een loon van de partner waarbij alleen de zorgtoeslag van de partner onder de grens valt.
    const minder = (t: string) => t.replace(/\s/g, " ").startsWith("Minder dan € 24 per jaar");
    let gevonden = false;
    for (let loon = 2800; loon <= 3600 && !gevonden; loon += 5) {
      const i = werk({ toeslagpartner: false, partner: { leeftijd: 35, werk: { brutoMaandloon: loon } } });
      const partner = post(i, "zorgtoeslag_partner")!;
      if (!partner.stappen.some((s) => minder(s.tekst))) continue;
      gevonden = true;
      expect(partner.perMaand).toBe("0.00");
      const u = post(i, "zorgtoeslag")!;
      expect(Number(u.perMaand)).toBeGreaterThan(0);
      expect(u.stappen.some((s) => minder(s.tekst))).toBe(false);
    }
    expect(gevonden).toBe(true);
  });
  it("nee in 2026: geen verschil, de regel geldt pas vanaf 2027", () => {
    const i = werk({ datum: "2026-11-10", toeslagpartner: false });
    expect(bereken(i).werk.posten.find((p) => p.id === "zorgtoeslag_partner")).toBeUndefined();
  });
  it("nee: kindgebonden budget als ouder zonder partner, met de zin over de kinderbijslag", () => {
    const met = post(werk({ kinderen: [{ leeftijd: 5 }] }), "kgb")!;
    const zonder = post(werk({ kinderen: [{ leeftijd: 5 }], toeslagpartner: false }), "kgb")!;
    expect(Number(zonder.perMaand)).toBeGreaterThan(Number(met.perMaand));
    expect(zonder.stappen.map((s) => s.tekst)).toContain("Alleen de ouder met de kinderbijslag krijgt dit geld.");
  });
  it("nee: kinderopvangtoeslag ook als de partner niet werkt", () => {
    const opvang = { soort: "dagopvang" as const, urenPerMaand: 80, uurprijs: 10 };
    const basis = { partner: { leeftijd: 35 }, kinderen: [{ leeftijd: 2, opvang }] };
    expect(post(werk(basis), "kot")).toBeUndefined();
    const kot = post(werk({ ...basis, toeslagpartner: false }), "kot")!;
    expect(Number(kot.perMaand)).toBeGreaterThan(0);
    expect(kot.stappen.map((s) => s.tekst)).toContain("Dit geldt alleen voor uw eigen kind.");
  });
  it("nee: de huurtoeslag verandert niet, de partner telt als medebewoner", () => {
    const wonen = { soort: "huur" as const, kaleHuurPerMaand: 800 };
    expect(post(werk({ wonen, toeslagpartner: false }), "huurtoeslag")!.perMaand).toBe(post(werk({ wonen }), "huurtoeslag")!.perMaand);
  });
});

// Leidengeldwijzer
const geld = (spaarrekening: number, schulden = 0): Vermogen => ({ betaalrekening: 0, spaarrekening, voertuigen: [], beleggingen: 0, spullen: 0, schulden });
const check = (over: Partial<CheckInvoer> = {}): CheckInvoer => ({
  datum: DATUM,
  aanvrager: { leeftijd: 40, inkomen: { loon: 1300 } },
  partner: { leeftijd: 40, inkomen: { loon: 1300 } },
  toeslagpartner: false,
  kinderen: [],
  bijstand: false,
  langLaagInkomen: "ja",
  wonen: "huur",
  kaleHuurPerMaand: 750,
  andereBewoners: false,
  vermogen: geld(1000),
  ...over,
});
const uitslag = (i: CheckInvoer, id: string) => checkRegelingen(i, regels2027).find((u: Uitslag) => u.id === id);

describe("Leidengeldwijzer: zorgtoeslag zonder toeslagpartner", () => {
  it("allebei", () => {
    const u = uitslag(check(), "zorgtoeslag")!;
    expect(u.waarom).toContain("U en uw partner krijgen allebei zorgtoeslag. U vraagt dit ieder zelf aan.");
    expect(u.bronnen.map((b) => b.titel).join()).toContain("art. 3 lid 1 en 2");
  });
  it("alleen u, of alleen uw partner", () => {
    expect(uitslag(check({ partner: { leeftijd: 40, inkomen: { loon: 4500 } } }), "zorgtoeslag")!.waarom).toContain("Alleen u krijgt zorgtoeslag.");
    const p = uitslag(check({ aanvrager: { leeftijd: 40, inkomen: { loon: 4500 } } }), "zorgtoeslag")!;
    expect(p.waarom).toContain("Alleen uw partner krijgt zorgtoeslag. Uw partner vraagt dit zelf aan.");
    expect(p.waarom).toContain("met het inkomen van uw partner");
  });
  it("niet uit te rekenen: misschien, ieder apart aanvragen", () => {
    const u = uitslag(check({ partner: { leeftijd: 40, inkomen: { bedrijf: 1000 } } }), "zorgtoeslag")!;
    expect(u.kans).toBe("misschien");
    expect(u.waarom).toContain("U en uw partner zijn geen toeslagpartners. U vraagt zorgtoeslag ieder apart aan.");
  });
  it("met ja: zoals vóór 2027, één bedrag als stel", () => {
    expect(uitslag(check({ toeslagpartner: true }), "zorgtoeslag")!.waarom).not.toContain("allebei zorgtoeslag");
  });
});

describe("Leidengeldwijzer: vermogen per persoon", () => {
  it("zorgtoeslag: boven de grens voor één persoon is het misschien", () => {
    const u = uitslag(check({ vermogen: geld(130000) }), "zorgtoeslag")!;
    expect(u.kans).toBe("misschien");
    expect(u.waarom).toContain("Het geld en bezit tellen per persoon. Leidengeldwijzer weet alleen het totaal van u samen.");
  });
  it("huurtoeslag: tussen 1 en 2 keer de grens misschien, boven 2 keer nee", () => {
    expect(uitslag(check({ vermogen: geld(50000) }), "huurtoeslag")!.kans).toBe("misschien");
    expect(uitslag(check({ vermogen: geld(80000) }), "huurtoeslag")!.kans).toBe("nee");
  });
});

describe("Leidengeldwijzer: fiscaal partner bij nee", () => {
  // 125.000 spaargeld en 10.000 schuld. Met fiscaal partner telt de schuld boven 7.600 (vermogen 122.600), zonder boven 3.800
  // (vermogen 118.800). Alleen zonder fiscaal partner ligt het onder de grens van de zorgtoeslag voor één persoon (119.122).
  const v = { betaalrekening: 0, spaarrekening: 125000, voertuigen: [], beleggingen: 0, spullen: 0, schulden: 10000 };
  it("met een minderjarig kind in huis blijven ze fiscaal partner: dubbele schuldendrempel", () => {
    const met = uitslag(check({ vermogen: v, kinderen: [{ leeftijd: 5 }], kinderbijslag: true }), "zorgtoeslag")!;
    const zonder = uitslag(check({ vermogen: v }), "zorgtoeslag")!;
    expect(met.waarom).toContain("Het geld en bezit tellen per persoon.");
    expect(zonder.waarom).not.toContain("Het geld en bezit tellen per persoon.");
  });
});

describe("Leidengeldwijzer: kindgebonden budget en kinderopvangtoeslag zonder toeslagpartner", () => {
  it("kindgebonden budget: alleen het eigen inkomen, met de zin over de kinderbijslag", () => {
    const i = { kinderen: [{ leeftijd: 5 }], kinderbijslag: true };
    const nee = uitslag(check(i), "kgb")!;
    expect(nee.waarom).toContain("Alleen de ouder met de kinderbijslag krijgt dit geld.");
    const ja = uitslag(check({ ...i, toeslagpartner: true }), "kgb")!;
    expect(Number(nee.bedrag!.replace(/\D/g, ""))).toBeGreaterThan(Number(ja.bedrag?.replace(/\D/g, "") ?? 0));
  });
  it("kinderopvangtoeslag: de partner hoeft niet te werken", () => {
    const opvang = { soort: "dagopvang" as const, urenPerMaand: 80, uurprijs: 10 };
    const i = { partner: { leeftijd: 40, inkomen: {} }, kinderen: [{ leeftijd: 2, opvang }], kinderbijslag: true };
    expect(uitslag(check({ ...i, toeslagpartner: true }), "kot")!.kans).toBe("nee");
    const u = uitslag(check(i), "kot")!;
    expect(u.kans).toBe("ja");
    expect(u.waarom).toContain("Dit geldt alleen voor uw eigen kind.");
  });
});

describe("Leidengeldwijzer: art. 24a Pw bij een partner met studiefinanciering", () => {
  const i = (toeslagpartner?: boolean) =>
    check({
      // Met € 1.000 loon lag dit stel na de normen van 2027 net onder de grens; € 1.100 ligt er duidelijk boven.
      aanvrager: { leeftijd: 40, inkomen: { loon: 1100 } },
      partner: { leeftijd: 30, inkomen: { studiefinanciering: 400 } },
      toeslagpartner,
      kinderen: [{ leeftijd: 5 }],
      kinderbijslag: true,
    });
  it("ja: de norm voor een alleenstaande plus 1/12 van de alleenstaande-ouderkop", () => {
    expect(uitslag(i(true), "bijstand")!.bronnen.map((b) => b.titel).join()).toContain("art. 24a");
  });
  it("nee: geen ophoging, wel een grens", () => {
    const u = uitslag(i(false), "bijstand")!;
    expect(u.bronnen.map((b) => b.titel).join()).not.toContain("art. 24a");
    expect(u.waarom).toContain("De grens is ongeveer");
  });
  it("ja, maar zonder kinderbijslag: geen ten laste komend kind, dus geen ophoging (art. 4 lid 1 onder e Pw)", () => {
    const u = uitslag({ ...i(true), kinderbijslag: false }, "bijstand")!;
    expect(u.bronnen.map((b) => b.titel).join()).not.toContain("art. 24a");
    expect(u.waarom).toContain("De grens is ongeveer");
  });
  it("geen antwoord: geen grens", () => {
    expect(uitslag(i(undefined), "bijstand")!.waarom).not.toContain("De grens is ongeveer");
  });
});
