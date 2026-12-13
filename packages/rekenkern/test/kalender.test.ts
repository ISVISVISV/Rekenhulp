/**
 * Jaarkalender van de bewaking (scripts/kalender.ts, besluit 48): vensters over de jaarwisseling, de stand per
 * bronstroom, dekking van alle parameters, en de levende issues (alleen een reactie bij een overgang).
 */
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { parse } from "yaml";
import {
  cyclusIssue,
  datumTekst,
  huidigeCyclus,
  kalenderStatus,
  kalenderTabel,
  leesLinks,
  leesToestand,
  linkIssue,
  nietGedekt,
  wetNietGeverifieerd,
  type Bronstroom,
} from "../../../scripts/kalender.ts";
import { ruweParameters, type RuweParameter } from "../src/index.ts";

const cfg = parse(readFileSync(new URL("../../../regels/bewaking.yaml", import.meta.url), "utf8")) as { kalender: Bronstroom[] };
const p = (id: string, van: string, tot: string | null, status: RuweParameter["status"] = "geverifieerd", vervalt = false): RuweParameter => ({
  id,
  omschrijving: id,
  eenheid: "euro_per_maand",
  status,
  geldig_van: van,
  geldig_tot: tot,
  ...(vervalt ? { vervalt: true as const } : {}),
});

describe("vensters zonder jaartal", () => {
  const leiden = { ingang: "01-01", verwacht_vanaf: "12-01", te_laat_na: "02-15" };
  it("over de jaarwisseling: december, januari en na 15 februari", () => {
    expect(huidigeCyclus(leiden, "2026-11-20")).toEqual({ ingang: "2026-01-01", vanaf: "2025-12-01", teLaat: "2026-02-15" });
    expect(huidigeCyclus(leiden, "2026-12-10")).toEqual({ ingang: "2027-01-01", vanaf: "2026-12-01", teLaat: "2027-02-15" });
    expect(huidigeCyclus(leiden, "2027-01-20")).toEqual({ ingang: "2027-01-01", vanaf: "2026-12-01", teLaat: "2027-02-15" });
    expect(huidigeCyclus(leiden, "2027-02-20")).toEqual({ ingang: "2027-01-01", vanaf: "2026-12-01", teLaat: "2027-02-15" });
  });
  it("venster dat vóór de ingang eindigt (SZW: 15 november tot 20 december)", () => {
    const szw = { ingang: "01-01", verwacht_vanaf: "11-15", te_laat_na: "12-20" };
    expect(huidigeCyclus(szw, "2026-11-14").ingang).toBe("2026-01-01");
    expect(huidigeCyclus(szw, "2026-11-15")).toEqual({ ingang: "2027-01-01", vanaf: "2026-11-15", teLaat: "2026-12-20" });
  });
  it("venster dat ver voor de ingang begint (WGA: 1 juni tot 30 september)", () => {
    const wga = { ingang: "01-01", verwacht_vanaf: "06-01", te_laat_na: "09-30" };
    expect(huidigeCyclus(wga, "2026-08-01")).toEqual({ ingang: "2027-01-01", vanaf: "2026-06-01", teLaat: "2026-09-30" });
  });
  it("datums in gewone woorden", () => {
    expect(datumTekst("2027-01-01")).toBe("1 januari 2027");
    expect(datumTekst("12-01")).toBe("1 december");
  });
});

describe("stand per bronstroom", () => {
  const kalender: Bronstroom[] = [{ naam: "Leiden", raakt: ["leiden."], waar: "Gemeenteblad", momenten: [{ ingang: "01-01", verwacht_vanaf: "12-01", te_laat_na: "02-15" }] }];
  const oud = [p("leiden.a", "2026-01-01", "2026-12-31"), p("leiden.b", "2026-01-01", "2026-12-31")];
  it("nu verwacht, binnen en te laat", () => {
    expect(kalenderStatus(kalender, oud, "2026-11-20")[0].status).toBe("binnen");
    const dec = kalenderStatus(kalender, oud, "2026-12-10")[0];
    expect(dec.status).toBe("nu verwacht");
    expect(dec.open).toEqual(["leiden.a", "leiden.b"]);
    const half = [...oud, p("leiden.a", "2027-01-01", null), p("leiden.b", "2027-01-01", null, "onbevestigd")];
    expect(kalenderStatus(kalender, half, "2027-01-20")[0].open).toEqual(["leiden.b"]);
    // Onbevestigd telt als niet binnen, ook na de te-laat-datum.
    expect(kalenderStatus(kalender, half, "2027-02-20")[0].status).toBe("te laat");
    const klaar = [...oud, p("leiden.a", "2027-01-01", null), p("leiden.b", "2027-01-01", null)];
    expect(kalenderStatus(kalender, klaar, "2027-02-20")[0].status).toBe("binnen");
  });
  it("een periode zonder einddatum telt niet als nieuw bedrag voor de volgende ingang", () => {
    const halfjaar: Bronstroom[] = [{ naam: "Bijstand", raakt: ["pw.norm."], waar: "", momenten: [{ ingang: "07-01", verwacht_vanaf: "05-15", te_laat_na: "06-20" }] }];
    const s = kalenderStatus(halfjaar, [p("pw.norm.x", "2027-01-01", null)], "2027-06-01")[0];
    expect(s.status).toBe("nu verwacht");
    expect(s.ingang).toBe("2027-07-01");
  });
  it("een regel die met de wet vervalt, hoeft niet meer binnen te komen", () => {
    const s = kalenderStatus(kalender, [p("leiden.oud", "2026-01-01", "2026-12-31", "geverifieerd", true)], "2027-02-20")[0];
    expect(s.status).toBe("binnen");
  });
});

describe("de kalender in regels/bewaking.yaml", () => {
  it("elke parameter die niet vervalt, valt onder een bronstroom", () => {
    expect(nietGedekt(cfg.kalender, ruweParameters)).toEqual([]);
  });
  it("een bronstroom heeft momenten, of ritme: wet zonder momenten", () => {
    for (const b of cfg.kalender) {
      if (b.ritme === "wet") expect(b.momenten ?? []).toEqual([]);
      else expect(b.momenten?.length, b.naam).toBeGreaterThan(0);
      for (const m of b.momenten ?? []) for (const d of [m.ingang, m.verwacht_vanaf, m.te_laat_na]) expect(d, b.naam).toMatch(/^(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/);
    }
  });
  it("de vaste wetsregels zijn geverifieerd", () => {
    expect(wetNietGeverifieerd(cfg.kalender, ruweParameters, "2026-12-13")).toEqual([]);
  });
  it("een bronstroom met een pagina heeft een zoektekst, voor de bronstroom of voor elk moment", () => {
    for (const b of cfg.kalender.filter((x) => x.pagina)) for (const m of b.momenten ?? []) expect(m.zoek ?? b.pagina!.zoek, b.naam).toBeTruthy();
  });
  it("de zoektekst per moment gaat voor de zoektekst van de bronstroom", () => {
    const k: Bronstroom[] = [{ naam: "AOW", raakt: ["aow."], waar: "", pagina: { url: "x", zoek: "algemeen" }, momenten: [{ ingang: "07-01", verwacht_vanaf: "05-15", te_laat_na: "06-30", zoek: "vanaf 1 juli {jaar}" }, { ingang: "01-01", verwacht_vanaf: "11-15", te_laat_na: "12-31" }] }];
    const st = kalenderStatus(k, [p("aow.a", "2026-07-01", "2026-12-31")], "2026-12-13");
    expect(st.map((x) => x.zoek)).toEqual(["vanaf 1 juli {jaar}", "algemeen"]);
  });
  it("de tabel noemt elke bronstroom", () => {
    const t = kalenderTabel(cfg.kalender);
    for (const b of cfg.kalender) expect(t).toContain(`| ${b.naam} |`);
  });
});

describe("levend cyclusissue", () => {
  const kalender: Bronstroom[] = [
    { naam: "Leiden", raakt: ["leiden."], waar: "Gemeenteblad", momenten: [{ ingang: "01-01", verwacht_vanaf: "12-01", te_laat_na: "02-15" }] },
    { naam: "Toeslagen", raakt: ["kgb."], waar: "belastingdienst.nl", momenten: [{ ingang: "01-01", verwacht_vanaf: "11-01", te_laat_na: "01-15" }] },
  ];
  const params = [p("leiden.a", "2026-01-01", "2026-12-31"), p("kgb.a", "2026-01-01", "2026-12-31")];
  it("een reactie alleen bij een overgang, en de toestand staat in de tekst", () => {
    const eerst = cyclusIssue(kalenderStatus(kalender, params, "2026-12-10"), [], [], leesToestand(undefined), kalender, "2026-12-10");
    expect(eerst.reactie).toHaveLength(2);
    expect(eerst.tekst).toContain("## Ingang 1 januari 2027");
    // Een week later, niets veranderd: geen reactie.
    const week = cyclusIssue(kalenderStatus(kalender, params, "2026-12-17"), [], [], leesToestand(eerst.tekst), kalender, "2026-12-17");
    expect(week.reactie).toEqual([]);
    // Na 15 januari: Toeslagen te laat, Leiden nog verwacht.
    const laat = cyclusIssue(kalenderStatus(kalender, params, "2027-01-20"), [], [], leesToestand(week.tekst), kalender, "2027-01-20");
    expect(laat.reactie).toHaveLength(1);
    expect(laat.reactie[0]).toContain("**Toeslagen**");
    expect(laat.reactie[0]).toContain("te laat");
  });
  it("een pagina-aanwijzing geeft één keer een reactie; een nieuwe publicatie altijd", () => {
    const st = kalenderStatus(kalender, params, "2026-12-10");
    const a = [{ bron: "Toeslagen", ingang: "2027-01-01", soort: "pagina" as const, tekst: "de pagina noemt het nieuwe jaar" }];
    const een = cyclusIssue(st, [], a, leesToestand(undefined), kalender, "2026-12-10");
    const twee = cyclusIssue(st, [], a, leesToestand(een.tekst), kalender, "2026-12-17");
    expect(twee.reactie).toEqual([]);
    expect(twee.tekst).toContain("Aanwijzingen (mogelijk al online, nalezen)");
    const pub = [{ bron: "Leiden", ingang: "2027-01-01", soort: "publicatie" as const, tekst: "nieuwe publicatie: X (#5)" }];
    expect(cyclusIssue(st, [], pub, leesToestand(een.tekst), kalender, "2026-12-17").reactie).toHaveLength(1);
  });
  it("een toekomstige vaste wetsregel die niet geverifieerd is, telt ook mee", () => {
    const wet: Bronstroom[] = [{ naam: "Wet", ritme: "wet", raakt: ["wml."], waar: "" }];
    expect(wetNietGeverifieerd(wet, [p("wml.a", "2026-01-01", "2026-12-31"), p("wml.a", "2027-01-01", null, "onbevestigd")], "2026-12-13")).toEqual(["wml.a"]);
  });
  it("een ingang waarvan alles binnen is, krijgt één regel; vaste wetsregels apart", () => {
    const klaar = [...params, p("leiden.a", "2027-01-01", null), p("kgb.a", "2027-01-01", null)];
    const t = cyclusIssue(kalenderStatus(kalender, klaar, "2027-01-20"), ["wml.x"], [], leesToestand(undefined), kalender, "2027-01-20").tekst;
    expect(t).toContain("## Ingang 1 januari 2027 — alles binnen");
    expect(t).toContain("Niet geverifieerd: `wml.x`");
  });
});

describe("levend linkissue", () => {
  const fout = { url: "https://wetten.overheid.nl/x", fout: "fout 503", waar: "regeldata pw.x" };
  it("een reactie pas in de tweede week op rij; herstel zonder reactie", () => {
    const week1 = linkIssue([fout], {}, "2026-12-14");
    expect(week1.reactie).toEqual([]);
    const week2 = linkIssue([fout], leesLinks(week1.tekst), "2026-12-21");
    expect(week2.reactie).toHaveLength(1);
    const week3 = linkIssue([fout], leesLinks(week2.tekst), "2026-12-28");
    expect(week3.reactie).toEqual([]);
    const hersteld = linkIssue([], leesLinks(week3.tekst), "2027-01-04");
    expect(hersteld.reactie).toEqual([]);
    expect(hersteld.tekst).toContain("Op dit moment werken alle links.");
    expect(hersteld.aanmaken).toBe(false);
    expect(week1.aanmaken).toBe(true);
    expect(leesLinks(hersteld.tekst)).toEqual({});
  });
  it("faalt meer dan de helft van de links tegelijk, dan telt de week niet (storing bij de bewaking)", () => {
    const week1 = linkIssue([fout], {}, "2026-12-14", 100);
    const storing = linkIssue([fout, { ...fout, url: "b" }, { ...fout, url: "c" }], leesLinks(week1.tekst), "2026-12-21", 4);
    expect(storing.reactie).toEqual([]);
    expect(storing.tekst).toContain("Deze week telt niet mee");
    expect(leesLinks(storing.tekst)).toEqual(leesLinks(week1.tekst));
  });
});
