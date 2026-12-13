/**
 * Bewaking van wet- en regelgeving (opdracht: wijzigingen opmerken, niet
 * alleen rond 1 januari en 1 juli). Draait wekelijks in
 * .github/workflows/bewaking.yml en opent per nieuwe vondst een issue.
 *
 *   npx tsx scripts/bewaking.ts                 zoekt de afgelopen 8 dagen en opent issues (gh nodig)
 *   npx tsx scripts/bewaking.ts --droog         toont wat er gemeld zou worden, zonder issues
 *   npx tsx scripts/bewaking.ts --sinds 2026-06-01 --datum 2026-12-02 --droog
 *
 * Wat er bewaakt wordt staat in regels/bewaking.yaml.
 */
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parse } from "yaml";
import { ruweParameters, type RuweParameter } from "../packages/rekenkern/src/index.ts";
import { CITATEN } from "../packages/rekenkern/src/citaten.ts";
import { URL as LINKS } from "../packages/rekenkern/src/regelingen/basis.ts";
import { controleerBronnen, htmlNaarTekst, linksInBroncode, normaliseer, type Bronvermelding } from "./bronnen.ts";
import { cyclusIssue, kalenderStatus, leesLinks, leesToestand, linkIssue, wetNietGeverifieerd, type Aanwijzing, type Bronstroom, type MomentStatus } from "./kalender.ts";

export interface Melding {
  /** Unieke sleutel; staat als markering in het issue zodat er geen dubbele issues komen. */
  sleutel: string;
  titel: string;
  tekst: string;
  /** Welke parameters de melding kan raken (begin van de naam). Voor de aanwijzingen in het cyclusissue. */
  raakt?: string[];
}

interface Bewaking {
  wetten: { id: string; naam: string; raakt: string[] }[];
  publicaties: { naam: string; query: string; raakt: string[] }[];
  /** titel_niet: woorden die een titel uitsluiten, in de CVDR en het Gemeenteblad (bijvoorbeeld vergunningen voor een kinderopvang). */
  lokaal: { gemeente: string; naam: string; titelwoorden: string; titel_niet?: string; raakt: string[] }[];
  kalender: Bronstroom[];
  /** Adressen (of een stuk ervan) waar de tekst pas met JavaScript op de pagina komt: geen controle op het citaat. */
  bronnen_overslaan?: string[];
  tekst_niet_op_pagina?: string[];
}

/** Alle bronnen die nu of later gelden: uit de regeldata, uit citaten.ts en uit de broncode. */
export function alleBronnen(params: RuweParameter[], datum: string, broncode: Bronvermelding[]): Bronvermelding[] {
  const uit: Bronvermelding[] = [];
  for (const p of params) {
    if (p.geldig_tot && p.geldig_tot < datum) continue;
    if (p.bron?.url) uit.push({ url: p.bron.url, waar: `regeldata ${p.id}` });
    if (p.citaat?.tekst && (p.citaat.url ?? p.bron?.url)) uit.push({ url: (p.citaat.url ?? p.bron!.url)!, waar: `regeldata ${p.id}`, tekst: p.citaat.tekst, kop: p.citaat.kop });
  }
  for (const [naam, c] of Object.entries(CITATEN)) uit.push({ url: c.url, waar: `citaten.ts ${naam}`, tekst: c.tekst, kop: c.titel });
  // De links naar de gemeente staan samengesteld in basis.ts (`${LEIDEN}/...`); linksInBroncode slaat die over.
  for (const [naam, url] of Object.entries(LINKS)) uit.push({ url, waar: `basis.ts URL.${naam}` });
  return [...uit, ...broncode];
}

// ---------- XML (SRU) zonder externe bibliotheek ----------

/** Splitst een SRU-antwoord in records (SRU 1.2 en 2.0, met of zonder prefix). */
export function records(xml: string): string[] {
  return [...xml.matchAll(/<(?:\w+:)?record>([\s\S]*?)<\/(?:\w+:)?record>/g)].map((m) => m[1]);
}

/** Tekst van alle elementen met deze lokale naam. */
export function velden(xml: string, naam: string): string[] {
  return [...xml.matchAll(new RegExp(`<(?:[\\w-]+:)?${naam}(?:\\s[^>]*)?>([^<]*)</(?:[\\w-]+:)?${naam}>`, "g"))].map((m) =>
    m[1].replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').trim(),
  );
}

export function aantal(xml: string): number {
  return Number(velden(xml, "numberOfRecords")[0] ?? 0);
}

/**
 * Een antwoord dat er anders uitziet dan verwacht, is een fout en geen "niets nieuws". Zonder aantal resultaten is het
 * antwoord niet te lezen (de zoekdienst is veranderd). Met meer dan 50 resultaten mist de bewaking er een paar.
 */
export function antwoordFouten(wat: string, xml: string): string[] {
  if (velden(xml, "numberOfRecords").length === 0) return [`${wat}: het antwoord van de zoekdienst heeft geen aantal resultaten. Is de zoekdienst veranderd?`];
  const n = aantal(xml);
  return n > 50 ? [`${wat}: ${n} resultaten, de bewaking leest er maar 50. Lees de rest met de hand.`] : [];
}

/** Vanaf welke dag de bewaking zoekt: een dag voor de laatste geslaagde run, minstens 8 dagen terug en hoogstens 90. */
export function zoekVanaf(datum: string, laatste?: string): string {
  const acht = plusDagen(datum, -8);
  if (!laatste) return acht;
  const vanaf = plusDagen(laatste.slice(0, 10), -1);
  return vanaf < acht ? (vanaf < plusDagen(datum, -90) ? plusDagen(datum, -90) : vanaf) : acht;
}

/** Datum van de laatste geslaagde geplande run (GitHub Actions). Buiten GitHub of bij een fout: onbekend. */
function laatsteGeslaagdeRun(): string | undefined {
  if (!process.env.GITHUB_ACTIONS) return undefined;
  try {
    const uit = execFileSync("gh", ["run", "list", "--workflow", "bewaking.yml", "--event", "schedule", "--status", "success", "--limit", "1", "--json", "createdAt"], { encoding: "utf8" });
    return (JSON.parse(uit) as { createdAt: string }[])[0]?.createdAt;
  } catch {
    return undefined;
  }
}

export function diagnose(xml: string): string | undefined {
  return velden(xml, "message")[0];
}

// ---------- Zoeken ----------

const BWB = "https://zoekservice.overheid.nl/sru/Search?operation=searchRetrieve&version=1.2&x-connection=BWB";
const CVDR = "https://zoekservice.overheid.nl/sru/Search?operation=searchRetrieve&version=1.2&x-connection=cvdr";
const REPO = "https://repository.overheid.nl/sru?";

async function haal(url: string): Promise<string> {
  const r = await fetch(url, { headers: { "User-Agent": "Leidenwerkt-bewaking (github.com/ISVISVISV/Rekenhulp)" }, signal: AbortSignal.timeout(30_000) });
  if (!r.ok) throw new Error(`${r.status} bij ${url}`);
  return r.text();
}

export function wetMeldingen(xml: string, wet: Bewaking["wetten"][number]): Melding[] {
  return records(xml).map((rec) => {
    const toestand = velden(rec, "toestand")[0] ?? "";
    const start = velden(rec, "geldigheidsperiode_startdatum")[0] ?? "onbekend";
    const link = `https://wetten.overheid.nl/${wet.id}/${start}`;
    return {
      sleutel: `bwb:${toestand || `${wet.id}@${start}`}`,
      titel: `[bewaking] ${wet.naam}: nieuwe versie geldig vanaf ${start}`,
      raakt: wet.raakt,
      tekst: `Er is een nieuwe of gewijzigde versie van de **${wet.naam}** (${wet.id}), geldig vanaf ${start}.\n\n- Tekst: ${link}\n- Raakt parameters: ${wet.raakt.map((r) => `\`${r}*\``).join(", ")}\n\nLees de gewijzigde artikelen na en kijk of een bedrag (regeldata) of een regel (engine) verandert.`,
    };
  });
}

export function publicatieMeldingen(xml: string, p: Bewaking["publicaties"][number]): Melding[] {
  return records(xml).map((rec) => {
    const id = velden(rec, "identifier")[0];
    const titel = velden(rec, "title")[0] ?? id;
    const url = velden(rec, "preferredUrl")[0] ?? `https://zoek.officielebekendmakingen.nl/${id}.html`;
    return {
      sleutel: `pub:${id}`,
      titel: `[bewaking] ${p.naam}: ${id}`,
      raakt: p.raakt,
      tekst: `Nieuwe publicatie bij **${p.naam}**:\n\n> ${titel}\n\n- Link: ${url}\n- Raakt parameters: ${p.raakt.map((r) => `\`${r}*\``).join(", ")}`,
    };
  });
}

export function lokaalMeldingen(xml: string, l: Bewaking["lokaal"][number]): Melding[] {
  return records(xml).map((rec) => {
    const id = velden(rec, "identifier")[0];
    const titel = velden(rec, "title")[0] ?? id;
    const werk = id.split("_")[0];
    return {
      sleutel: `cvdr:${id}`,
      titel: `[bewaking] ${l.gemeente}: ${titel}`,
      raakt: l.raakt,
      tekst: `Nieuwe of gewijzigde regeling van de gemeente ${l.gemeente}:\n\n> ${titel}\n\n- Link: https://lokaleregelgeving.overheid.nl/${werk}\n- Raakt parameters: ${l.raakt.map((r) => `\`${r}*\``).join(", ")}`,
    };
  });
}

/**
 * Gemeenteblad: elk besluit van de gemeente, ook een besluit dat niet in de geldende regelgeving (CVDR) komt. Bijvoorbeeld
 * een collegebesluit met de nieuwe bedragen van de individuele inkomenstoeslag.
 */
export function gemeenteblad(xml: string, l: Bewaking["lokaal"][number]): Melding[] {
  return records(xml).map((rec) => {
    const id = velden(rec, "identifier")[0];
    const titel = velden(rec, "title")[0] ?? id;
    const url = velden(rec, "preferredUrl")[0] ?? `https://zoek.officielebekendmakingen.nl/${id}.html`;
    return {
      sleutel: `gmb:${id}`,
      titel: `[bewaking] ${l.gemeente}: ${titel}`,
      raakt: l.raakt,
      tekst: `Nieuw in het Gemeenteblad van ${l.gemeente}:\n\n> ${titel}\n\n- Link: ${url}\n- Raakt parameters: ${l.raakt.map((r) => `\`${r}*\``).join(", ")}\n\nEen beleidsregel komt enkele dagen later ook in de geldende regelgeving (CVDR). Dat geeft geen tweede melding als de titel gelijk is (binnen 30 dagen).`,
    };
  });
}

/** Gemeenteblad of CVDR, uit de sleutel van een melding ("gmb:…" of "cvdr:…"). Anders: undefined. */
const gemeentebron = (sleutel: string) => (/^(gmb|cvdr):/.exec(sleutel)?.[1] as "gmb" | "cvdr" | undefined);

/**
 * Een besluit van de gemeente staat eerst in het Gemeenteblad en enkele dagen later ook in de CVDR, met dezelfde titel.
 * Eén melding is genoeg: een melding uit de ene bron vervalt als er in de afgelopen 30 dagen al een issue of melding uit
 * de ándere bron met dezelfde titel is. Binnen één bron ontdubbelen we niet: een tweede wijziging van dezelfde regeling
 * (een nieuwe CVDR-versie of een nieuw Gemeenteblad-nummer) geeft altijd een eigen melding.
 */
export function zonderDubbeleGemeente(meldingen: Melding[], bestaand: { titel: string; datum: string; sleutel: string }[], datum: string): Melding[] {
  const sinds = plusDagen(datum, -30);
  const gezien = bestaand.filter((b) => b.datum >= sinds && gemeentebron(b.sleutel)).map((b) => ({ titel: b.titel, bron: gemeentebron(b.sleutel) }));
  return meldingen.filter((m) => {
    const bron = gemeentebron(m.sleutel);
    if (!bron) return true;
    if (gezien.some((g) => g.titel === m.titel && g.bron !== bron)) return false;
    gezien.push({ titel: m.titel, bron });
    return true;
  });
}

// ---------- Controles zonder externe bron ----------

const plusDagen = (d: string, n: number) => {
  const x = new Date(`${d}T12:00:00Z`);
  x.setUTCDate(x.getUTCDate() + n);
  return x.toISOString().slice(0, 10);
};

/** Raken twee lijsten met begin van parameternamen elkaar? ("pw." en "pw.norm." wel, "pw." en "kgb." niet.) */
export const overlapt = (a: string[], b: string[]) => a.some((x) => b.some((y) => x.startsWith(y) || y.startsWith(x)));

/**
 * Aanwijzingen voor bronstromen die nog niet binnen zijn: een nieuwe publicatie van deze week die dezelfde parameters
 * raakt, met het nummer van het issue.
 */
export function publicatieAanwijzingen(statussen: MomentStatus[], kalender: Bronstroom[], nieuw: { melding: Melding; nummer?: string }[]): Aanwijzing[] {
  const uit: Aanwijzing[] = [];
  for (const s of statussen) {
    if (s.status === "binnen") continue;
    const raakt = kalender.find((b) => b.naam === s.bron)?.raakt ?? [];
    for (const n of nieuw) {
      if (!n.melding.raakt || !overlapt(n.melding.raakt, raakt)) continue;
      uit.push({ bron: s.bron, ingang: s.ingang, soort: "publicatie", tekst: `nieuwe publicatie: ${n.melding.titel.replace("[bewaking] ", "")}${n.nummer ? ` (#${n.nummer})` : ""}` });
    }
  }
  return uit;
}

/** Pagina-aanwijzingen: de pagina van een bronstroom die nog niet binnen is, noemt het nieuwe jaar. Een storing telt niet. */
async function paginaAanwijzingen(statussen: MomentStatus[], kalender: Bronstroom[], verslag: string[]): Promise<Aanwijzing[]> {
  const uit: Aanwijzing[] = [];
  for (const s of statussen) {
    const b = kalender.find((x) => x.naam === s.bron);
    if (s.status === "binnen" || !b?.pagina || !s.zoek) continue;
    const jaar = s.ingang.slice(0, 4);
    const url = b.pagina.url.replaceAll("{jaar}", jaar);
    const zoek = s.zoek.replaceAll("{jaar}", jaar);
    try {
      const r = await fetch(url, { headers: { "User-Agent": "Leidenwerkt-bewaking (github.com/ISVISVISV/Rekenhulp)" }, signal: AbortSignal.timeout(30_000) });
      if (!r.ok) continue;
      if (normaliseer(htmlNaarTekst(await r.text())).includes(normaliseer(zoek)))
        uit.push({ bron: s.bron, ingang: s.ingang, soort: "pagina", tekst: `de pagina noemt "${zoek}" (mogelijk al online, nalezen): ${url}` });
    } catch (e) {
      verslag.push(`pagina niet te controleren: ${url} (${(e as Error).message})`);
    }
  }
  return uit;
}

// ---------- Issues ----------

const markering = (m: Melding) => `<!-- bewaking:${m.sleutel} -->`;

interface Issue {
  nummer: number;
  open: boolean;
  titel: string;
  datum: string;
  sleutel: string;
  body: string;
}

function bestaandeIssues(): { sleutels: Set<string>; issues: Issue[] } {
  execFileSync("gh", ["label", "create", "bewaking", "--color", "B3101C", "--description", "Automatische melding van een (mogelijke) wijziging", "--force"]);
  const uit = execFileSync("gh", ["issue", "list", "--label", "bewaking", "--state", "all", "--limit", "1000", "--json", "number,state,body,title,createdAt"], { encoding: "utf8" });
  const sleutels = new Set<string>();
  const lijst = JSON.parse(uit) as { number: number; state: string; body: string; title: string; createdAt: string }[];
  for (const i of lijst) for (const m of i.body.matchAll(/<!-- bewaking:(.*?) -->/g)) sleutels.add(m[1]);
  const issues = lijst.map((i) => ({
    nummer: i.number,
    open: i.state === "OPEN",
    titel: i.title,
    datum: i.createdAt.slice(0, 10),
    sleutel: /<!-- bewaking:(.*?) -->/.exec(i.body)?.[1] ?? "",
    body: i.body,
  }));
  return { sleutels, issues };
}

/**
 * Een levend issue: één open issue met deze sleutel, waarvan de tekst elke week wordt vervangen. Zonder open issue
 * wordt het alleen aangemaakt als `aanmaken` waar is.
 */
function werkLevendBij(bestaand: Issue[], sleutel: string, titel: string, tekst: string, reactie: string[], kop: string, aanmaken = true) {
  const issue = bestaand.find((i) => i.open && i.sleutel === sleutel);
  if (!issue && !aanmaken) return;
  const map = mkdtempSync(join(tmpdir(), "bewaking-"));
  try {
    const bestand = join(map, "body.md");
    writeFileSync(bestand, `${tekst}\n\n<!-- bewaking:${sleutel} -->`);
    if (issue) execFileSync("gh", ["issue", "edit", String(issue.nummer), "--body-file", bestand]);
    else {
      execFileSync("gh", ["issue", "create", "--title", titel, "--label", "bewaking", "--body-file", bestand]);
      console.log(`Issue geopend: ${titel}`);
    }
    // Een nieuw issue is zelf al een melding; een reactie alleen op een bestaand issue.
    if (issue && reactie.length) {
      writeFileSync(bestand, `${kop}\n\n${reactie.join("\n")}`);
      execFileSync("gh", ["issue", "comment", String(issue.nummer), "--body-file", bestand]);
    }
  } finally {
    rmSync(map, { recursive: true, force: true });
  }
}

async function main() {
  const arg = (n: string) => {
    const i = process.argv.indexOf(n);
    return i >= 0 ? process.argv[i + 1] : undefined;
  };
  const droog = process.argv.includes("--droog");
  const datum = arg("--datum") ?? new Date().toISOString().slice(0, 10);
  // Zoeken vanaf de laatste geslaagde geplande run. Zo gaat er niets verloren als een week is overgeslagen.
  const sinds = arg("--sinds") ?? zoekVanaf(datum, laatsteGeslaagdeRun());
  const cfg = parse(readFileSync(new URL("../regels/bewaking.yaml", import.meta.url), "utf8")) as Bewaking;

  const meldingen: Melding[] = [];
  const fouten: string[] = [];
  const zoek = async (wat: string, url: string, maak: (xml: string) => Melding[]) => {
    try {
      const xml = await haal(url);
      const d = diagnose(xml);
      if (d) fouten.push(`${wat}: ${d}`);
      else fouten.push(...antwoordFouten(wat, xml));
      meldingen.push(...maak(xml));
    } catch (e) {
      fouten.push(`${wat}: ${(e as Error).message}`);
    }
  };
  for (const w of cfg.wetten) {
    await zoek(w.naam, `${BWB}&maximumRecords=50&query=${encodeURIComponent(`dcterms.identifier=${w.id} and dcterms.modified>=${sinds}`)}`, (x) => wetMeldingen(x, w));
  }
  for (const p of cfg.publicaties) {
    await zoek(p.naam, `${REPO}maximumRecords=50&query=${encodeURIComponent(`(${p.query}) and dt.modified>=${sinds}`)}`, (x) => publicatieMeldingen(x, p));
  }
  for (const l of cfg.lokaal) {
    const q = `dcterms.creator="${l.gemeente}" and dcterms.modified>=${sinds} and dcterms.title any "${l.titelwoorden}"${l.titel_niet ? ` not dcterms.title any "${l.titel_niet}"` : ""}`;
    await zoek(l.naam, `${CVDR}&maximumRecords=50&query=${encodeURIComponent(q)}`, (x) => lokaalMeldingen(x, l));
    const g = `w.publicatienaam==Gemeenteblad and dt.creator==${l.gemeente} and dt.modified>=${sinds} and dt.title any "${l.titelwoorden}"${l.titel_niet ? ` not dt.title any "${l.titel_niet}"` : ""}`;
    await zoek(`${l.naam} (Gemeenteblad)`, `${REPO}maximumRecords=50&query=${encodeURIComponent(g)}`, (x) => gemeenteblad(x, l));
  }
  // De bronnen zelf: werken de links, en staat onze letterlijke tekst er nog?
  const wortel = fileURLToPath(new URL("..", import.meta.url)).replace(/\/$/, "");
  const broncode = linksInBroncode(["leidenwerkt/src", "leidengeldwijzer/src", "packages/ui/src", "packages/rekenkern/src/regelingen", "start"], wortel);
  const bron = await controleerBronnen(alleBronnen(ruweParameters, datum, broncode), cfg.bronnen_overslaan ?? [], cfg.tekst_niet_op_pagina ?? []);
  meldingen.push(...bron.meldingen);
  console.log(bron.verslag.join("\n"));
  if (droog && process.env.GITHUB_ACTIONS) {
    // In een droge run op GitHub: het verslag ook als notitie, zodat het via de API te lezen is.
    const regels = bron.verslag;
    for (let i = 0; i < regels.length && i < 400; i += 40) console.log(`::notice title=Bronnen ${i / 40 + 1}::${regels.slice(i, i + 40).join("%0A")}`);
  }
  if (fouten.length) {
    meldingen.push({
      sleutel: `fout:${datum}`,
      titel: `[bewaking] Zoekdienst gaf een fout (${datum})`,
      tekst: `De wekelijkse bewaking kon niet alles nalopen. Controleer deze bronnen met de hand, of pas regels/bewaking.yaml aan als een zoekdienst is veranderd:\n\n${fouten.map((f) => `- ${f}`).join("\n")}`,
    });
  }

  // Ook in een droge run: hetzelfde besluit uit het Gemeenteblad en de CVDR in deze run telt één keer.
  const uniek = zonderDubbeleGemeente([...new Map(meldingen.map((m) => [m.sleutel, m])).values()], [], datum);
  console.log(`Bewaking ${datum} (wijzigingen sinds ${sinds}): ${uniek.length} meldingen${fouten.length ? `, ${fouten.length} fouten` : ""}.`);

  // Jaarkalender: de stand per bronstroom, met aanwijzingen van pagina's.
  const statussen = kalenderStatus(cfg.kalender, ruweParameters, datum);
  const wetOpen = wetNietGeverifieerd(cfg.kalender, ruweParameters, datum);
  const paginaVerslag: string[] = [];
  const pagina = await paginaAanwijzingen(statussen, cfg.kalender, paginaVerslag);
  if (paginaVerslag.length) console.log(paginaVerslag.join("\n"));

  if (droog) {
    for (const m of uniek) console.log(`\n# ${m.titel}\n${m.tekst}`);
    const cyclus = cyclusIssue(statussen, wetOpen, [...pagina, ...publicatieAanwijzingen(statussen, cfg.kalender, uniek.map((melding) => ({ melding })))], leesToestand(undefined), cfg.kalender, datum);
    const links = linkIssue(bron.linkfouten, {}, datum, bron.totaal);
    console.log(`\n# [levend] ${KALENDER_TITEL}\n${cyclus.tekst}\n\n(reactie bij de eerste run: ${cyclus.reactie.length} regels)`);
    console.log(`\n# [levend] ${LINKS_TITEL}\n${links.tekst}`);
    // Op GitHub ook als notitie bij de run, want de logbestanden zijn daar niet altijd te downloaden.
    if (process.env.GITHUB_ACTIONS)
      console.log(`::notice title=Samenvatting::${[`Wijzigingen sinds ${sinds}`, ...uniek.map((m) => m.titel), ...fouten, ...statussen.filter((s) => s.status !== "binnen").map((s) => `${s.bron} (${s.ingang}): ${s.status}`)].join("%0A").slice(0, 3800)}`);
    return;
  }
  const bestaand = bestaandeIssues();
  const nieuw: { melding: Melding; nummer?: string }[] = [];
  for (const m of zonderDubbeleGemeente(uniek.filter((m) => !bestaand.sleutels.has(m.sleutel)), bestaand.issues, datum)) {
    const url = execFileSync("gh", ["issue", "create", "--title", m.titel, "--label", "bewaking", "--body", `${m.tekst}\n\n${markering(m)}`], { encoding: "utf8" });
    nieuw.push({ melding: m, nummer: url.trim().split("/").pop() });
    console.log(`Issue geopend: ${m.titel}`);
  }
  const vorigeKalender = bestaand.issues.find((i) => i.open && i.sleutel === "kalender");
  const cyclus = cyclusIssue(statussen, wetOpen, [...pagina, ...publicatieAanwijzingen(statussen, cfg.kalender, nieuw)], leesToestand(vorigeKalender?.body), cfg.kalender, datum);
  werkLevendBij(bestaand.issues, "kalender", KALENDER_TITEL, cyclus.tekst, cyclus.reactie, `Verandering in de jaarkalender (${datum}):`);
  const vorigeLinks = bestaand.issues.find((i) => i.open && i.sleutel === "links");
  const links = linkIssue(bron.linkfouten, leesLinks(vorigeLinks?.body), datum, bron.totaal);
  werkLevendBij(bestaand.issues, "links", LINKS_TITEL, links.tekst, links.reactie, `Links die twee weken op rij niet werken (${datum}):`, links.aanmaken);
}

const KALENDER_TITEL = "[bewaking] Jaarkalender: wat is binnen, wat wordt verwacht";
const LINKS_TITEL = "[bewaking] Links met een tijdelijke fout";

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  main().catch((e) => {
    console.error(e);
    process.exit(1);
  });
}
