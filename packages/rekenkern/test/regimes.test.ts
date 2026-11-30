/**
 * Regimes voor de verrekening van inkomsten en het overgangsrecht per 2027.
 *
 * De bijstandsnormen voor 2027 zijn nog niet gepubliceerd. Om het mechanisme
 * te toetsen, voegt deze test TESTNORMEN toe die alleen hier bestaan. Ze
 * staan niet in regels/ en worden nooit in de app gebruikt.
 */
import { describe, expect, it } from "vitest";
import { bereken, regimeOp, RegelSet, ruweParameters, standaardRegels, vrijlatingUitleg, type Invoer, type RuweParameter } from "../src/index.ts";
import { D } from "../src/geld.ts";
import { Lezer } from "../src/regels.ts";
import { vrijlating } from "../src/modules/vrijlating.ts";

const TESTNORM = (id: string, bedrag: string): RuweParameter => ({
  id,
  omschrijving: "TESTNORM, alleen voor deze test",
  eenheid: "euro_per_maand",
  waarde: { soort: "bedrag", bedrag },
  status: "onbevestigd",
  bron: { titel: "Testwaarde", url: "https://wetten.overheid.nl/", geraadpleegd_op: "2026-11-08" },
  geldig_van: "2027-01-01",
  geldig_tot: null,
});
const met2027 = new RegelSet([
  ...ruweParameters.filter((p) => !(p.geldig_van === "2027-01-01" && p.id.startsWith("pw.norm."))),
  TESTNORM("pw.norm.alleenstaande", "1450.00"),
  TESTNORM("pw.norm.gehuwden", "2071.43"),
  // TEST: belastingregels 2026 ook voor 2027, alleen om het netto loon te kunnen berekenen.
  ...ruweParameters
    .filter((p) => p.id.startsWith("ib.") && p.geldig_van === "2026-01-01")
    .map((p) => ({ ...p, omschrijving: "TEST: kopie 2026", geldig_van: "2027-01-01", geldig_tot: null })),
]);

const basis = (over: Partial<Invoer> = {}): Invoer => ({
  datum: "2027-03-01",
  gemeente: "leiden",
  leefvorm: "alleenstaande",
  leeftijd: 35,
  kinderen: [],
  kostendelers: 0,
  wonen: { soort: "anders" },
  nieuwWerk: { brutoMaandloon: 1000 },
  vrijlatingFase: "start",
  ...over,
});

describe("regimekeuze op rekendatum", () => {
  it("kiest het regime alleen op datum", () => {
    expect(regimeOp("2026-12-31").id).toBe("pw31");
    expect(regimeOp("2027-01-01").id).toBe("pw34a");
    expect(regimeOp("2030-06-01").id).toBe("pw34a");
  });
});

describe("vrijlating tot en met 2026 (art. 31 Pw)", () => {
  const l = () => new Lezer(met2027, "2026-09-01");
  const vraag = { nettoArbeid: D(1000), alleenstaandeOuderMetJongKind: false };
  it("geen vrijlating onder de 27 jaar (art. 31 lid 5)", () => {
    expect(vrijlating(l(), { ...vraag, fase: "start", leeftijd: 26 }).bedrag.toFixed(2)).toBe("0.00");
    expect(vrijlating(l(), { ...vraag, fase: "start", leeftijd: 27 }).bedrag.toFixed(2)).toBe("250.00");
  });
  it("medische urenbeperking: 15%, maximaal € 182,73, ook na maand 6 en onder de 27", () => {
    expect(vrijlating(l(), { ...vraag, fase: "later", leeftijd: 40, medischUrenbeperkt: true }).bedrag.toFixed(2)).toBe("150.00");
    expect(vrijlating(l(), { ...vraag, nettoArbeid: D(2000), fase: "later", leeftijd: 40, medischUrenbeperkt: true }).bedrag.toFixed(2)).toBe("182.73");
    expect(vrijlating(l(), { ...vraag, fase: "start", leeftijd: 24, medischUrenbeperkt: true }).bedrag.toFixed(2)).toBe("150.00");
  });
});

describe("bijverdienregeling vanaf 2027 (art. 34a Pw)", () => {
  const l = () => new Lezer(met2027, "2027-03-01");
  const vraag = { alleenstaandeOuderMetJongKind: false, leeftijd: 35 };
  it("15% zonder maximumbedrag", () => {
    expect(vrijlating(l(), { ...vraag, fase: "start", nettoArbeid: D(1000) }).bedrag.toFixed(2)).toBe("150.00");
    expect(vrijlating(l(), { ...vraag, fase: "start", nettoArbeid: D(3000) }).bedrag.toFixed(2)).toBe("450.00");
  });
  it("geldt niet als het inkomen boven de bijstandsnorm ligt (memorie van toelichting art. 34a)", () => {
    const v = vrijlating(l(), { ...vraag, fase: "start", nettoArbeid: D(1500), huishoudinkomen: D(1500), norm: D(1450) });
    expect(v.bedrag.toFixed(2)).toBe("0.00");
    expect(vrijlating(l(), { ...vraag, fase: "start", nettoArbeid: D(1400), huishoudinkomen: D(1400), norm: D(1450) }).bedrag.toFixed(2)).toBe("210.00");
  });
  it("geldt ook onder de 27 jaar", () => {
    expect(vrijlating(l(), { ...vraag, leeftijd: 22, fase: "start", nettoArbeid: D(1000) }).bedrag.toFixed(2)).toBe("150.00");
  });
  it("na 12 maanden niets (tenzij de gemeente verlengt)", () => {
    const v = vrijlating(l(), { ...vraag, fase: "later", nettoArbeid: D(1000) });
    expect(v.bedrag.toFixed(2)).toBe("0.00");
    expect(v.aannames.join(" ")).toContain("verlengen");
  });
});

describe("overgangsrecht art. 78ff Pw", () => {
  const l = (datum = "2027-03-01") => new Lezer(met2027, datum);
  const vraag = { alleenstaandeOuderMetJongKind: false, leeftijd: 35, fase: "start" as const };
  it("lid 2: oude vrijlating n loopt door met het bedrag van 31 december 2026 (25%, max € 289)", () => {
    const lezer = l();
    const v = vrijlating(lezer, { ...vraag, nettoArbeid: D(2000), overgang: "n" });
    expect(v.bedrag.toFixed(2)).toBe("289.00");
    expect(lezer.gebruikt.find((g) => g.id === "pw.vrijlating_n.maximum")?.geldigVan).toBe("2026-07-01");
  });
  it("lid 2: het oude onderdeel n gaat voor de medische urenbeperking", () => {
    expect(vrijlating(l(), { ...vraag, nettoArbeid: D(2000), overgang: "n", medischUrenbeperkt: true }).bedrag.toFixed(2)).toBe("289.00");
  });
  it("na het oude onderdeel n: wel de toets vooraf bij een medische urenbeperking", () => {
    const v = vrijlating(l(), { ...vraag, fase: "later", nettoArbeid: D(1500), overgang: "n", medischUrenbeperkt: true, huishoudinkomen: D(1500), norm: D(1450) });
    expect(v.bedrag.toFixed(2)).toBe("0.00");
  });
  it("lid 2: na 12 maanden na 1 januari 2027 vervalt het overgangsrecht", () => {
    const v = vrijlating(l("2028-01-01"), { ...vraag, nettoArbeid: D(2000), overgang: "n" });
    expect(v.bedrag.toFixed(2)).toBe("300.00"); // gewone bijverdienregeling, 15%
  });
  it("lid 3: alleenstaande ouder met oude r-vrijlating krijgt 15% zonder maximum", () => {
    const v = vrijlating(l(), { ...vraag, alleenstaandeOuderMetJongKind: true, nettoArbeid: D(2000), overgang: "r" });
    expect(v.bedrag.toFixed(2)).toBe("300.00");
  });
  it("de app-uitleg noemt de rest van de oude periode", () => {
    const u = vrijlatingUitleg(basis({ overgang2027: "n" }), met2027);
    expect(u.periodes[0].naam).toBe("Rest van uw 6 maanden");
    expect(u.periodes[0].regel).toMatch(/tot €\s289 per maand/);
  });
});

describe("hele berekening in 2027 met testnormen", () => {
  // WGA: 1,07% × 3 × 50% = 1,605% van het belastbare loon (bruto × 1,08). Het te verrekenen loon is netto − WGA − 15%.
  // Daarvan is 8/108 vakantiegeld. Vakantietoeslag in de norm: 5% van € 1.450 = € 72,50.
  const reken = (bruto: number) => {
    const r = bereken(basis({ nieuwWerk: { brutoMaandloon: bruto } }), met2027);
    const netto = D(r.werk.posten.find((p) => p.id === "loon")!.perMaand!);
    const naWga = netto.minus(D(bruto).times("1.08").times("0.01605"));
    const te = naWga.times("0.85");
    const vakantiegeld = te.times(8).div(108);
    return { r, te, vakantiegeld, bijstand: D(r.werk.posten.find((p) => p.id === "bijstand")!.perMaand!) };
  };
  it("bijstand = norm − (netto − WGA-aftrek − 15%) als het vakantiegeld niet hoger is dan de vakantietoeslag (art. 7b en 7e)", () => {
    const { r, te, vakantiegeld, bijstand } = reken(1000);
    expect(r.regime.id).toBe("pw34a");
    expect(vakantiegeld.lt("72.50")).toBe(true);
    expect(bijstand.minus(D("1450").minus(te)).abs().lte("0.01")).toBe(true);
    expect(r.werk.posten.find((p) => p.id === "bijstand")!.stappen.map((s) => s.tekst).join(" ")).not.toContain("vakantiegeld is hoger");
  });
  it("vakantiegeld hoger dan de vakantietoeslag: het verschil gaat niet van de bijstand af (art. 7e lid 7)", () => {
    const { r, te, vakantiegeld, bijstand } = reken(1400);
    expect(vakantiegeld.gt("72.50")).toBe(true);
    const verwacht = D("1450").minus(te).plus(vakantiegeld.minus("72.50"));
    expect(bijstand.gt(0)).toBe(true);
    expect(bijstand.minus(verwacht).abs().lte("0.01")).toBe(true);
    expect(r.werk.posten.find((p) => p.id === "bijstand")!.stappen.map((s) => s.tekst).join(" ")).toContain("Uw vakantiegeld is hoger");
  });
  it("toets vooraf (art. 34a): netto loon iets boven de norm, maar na de WGA-aftrek en zonder het extra vakantiegeld eronder", () => {
    const r = bereken(basis({ nieuwWerk: { nettoMaandloon: 1360 } }), met2027);
    const netto = D(r.werk.posten.find((p) => p.id === "loon")!.perMaand!);
    expect(netto.gt("1450")).toBe(true);
    const houden = r.werk.posten.find((p) => p.id === "bijstand")!.stappen.find((s) => s.tekst.startsWith("Mag u houden"))!;
    expect(D(houden.bedrag!).gt(0)).toBe(true);
  });
  it("all-in loon tussen norm − vakantietoeslag en norm: gewoon norm − te verrekenen, geen sprong naar nul", () => {
    const B = 1480;
    // Zonder vrijlating, zodat het te verrekenen loon tussen € 1.377,50 en € 1.450 valt.
    const r = bereken(basis({ nieuwWerk: { brutoMaandloon: B, vakantiegeld: 0 }, vrijlatingFase: "geen" }), met2027);
    const netto = D(r.werk.posten.find((p) => p.id === "loon")!.perMaand!);
    const te = netto.minus(D(B).times("0.01605"));
    expect(te.gt("1377.50") && te.lt("1450")).toBe(true);
    const bijstand = D(r.werk.posten.find((p) => p.id === "bijstand")!.perMaand!);
    expect(bijstand.minus(D("1450").minus(te)).abs().lte("0.01")).toBe(true);
  });
  it("de bijverdienregeling gaat over het loon na de WGA-aftrek", () => {
    const { r, te } = reken(1000);
    const houden = r.werk.posten.find((p) => p.id === "bijstand")!.stappen.find((s) => s.tekst.startsWith("Mag u houden"))!.bedrag!;
    expect(D(houden).minus(te.div("0.85").times("0.15")).abs().lte("0.01")).toBe(true);
  });
  it("2026: zonder WGA-aftrek en zonder de regel voor het vakantiegeld", () => {
    const r = bereken(basis({ datum: "2026-11-10" }));
    const tekst = r.werk.posten.find((p) => p.id === "bijstand")!.stappen.map((s) => s.tekst).join(" ");
    expect(tekst).not.toContain("WGA");
    expect(tekst).not.toContain("vakantiegeld is hoger");
  });
  it("vakantiegeld al in het uurloon (all-in): geen verschil te verrekenen", () => {
    const r = bereken(basis({ nieuwWerk: { brutoMaandloon: 1000, vakantiegeld: 0 } }), met2027);
    expect(r.werk.posten.find((p) => p.id === "bijstand")!.stappen.map((s) => s.tekst).join(" ")).not.toContain("vakantiegeld is hoger");
  });
  it("zonder bijstand over: het vakantiegeld geeft geen bijstand", () => {
    const r = bereken(basis({ nieuwWerk: { brutoMaandloon: 2500 } }), met2027);
    expect(r.werk.posten.find((p) => p.id === "bijstand")!.perMaand ?? "0.00").toMatch(/^(0\.00)?$/);
  });
  it("de partner krijgt ook 15% (art. 34a lid 1: per persoon), zolang het huishouden onder de norm blijft", () => {
    const stel = (werktKort: boolean) =>
      bereken(basis({ leefvorm: "paar", partner: { leeftijd: 35, werk: { brutoMaandloon: 400 }, werktKort } as Invoer["partner"], nieuwWerk: { brutoMaandloon: 400 } }), met2027);
    const bijstand = (r: ReturnType<typeof bereken>) => D(r.werk.posten.find((p) => p.id === "bijstand")!.perMaand!);
    expect(bijstand(stel(true)).gt(bijstand(stel(false)))).toBe(true);
  });
  it("vervallen regels laten de rekendatum niet terugvallen (vervalt: true)", () => {
    expect(standaardRegels.onbekendOp("2027-03-01").map((x) => x.id)).not.toContain("pw.vrijlating_n.percentage");
  });
  it("zonder testnormen wordt in 2027 geen bijstand berekend", () => {
    const r = bereken(basis());
    expect(r.werk.posten.find((p) => p.id === "bijstand")!.perMaand).toBeNull();
  });
});
