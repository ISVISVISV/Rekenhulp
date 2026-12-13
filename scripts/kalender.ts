/**
 * Jaarkalender van de bewaking (besluit 48): per bronstroom wanneer en waar nieuwe bedragen verschijnen, en wat er
 * per ingangsdatum binnen is, nog verwacht wordt of te laat is. De kalender staat in regels/bewaking.yaml.
 *
 * Alles hier is zonder netwerk en zonder GitHub, zodat het te testen is. scripts/bewaking.ts haalt de pagina's op en
 * werkt de levende issues bij.
 */
import type { RuweParameter } from "../packages/rekenkern/src/index.ts";

/** Een ingangsdatum per jaar, met het venster waarin de nieuwe bedragen verschijnen. Datums als "MM-DD", zonder jaar. */
export interface Moment {
  ingang: string;
  verwacht_vanaf: string;
  te_laat_na: string;
  /** Zoektekst op de pagina voor dit moment, als die per moment anders is (bijvoorbeeld "vanaf 1 juli {jaar}"). */
  zoek?: string;
}

export interface Bronstroom {
  naam: string;
  /** Begin van parameternamen (bijvoorbeeld "pw.norm.") of een volledige naam. */
  raakt: string[];
  /** "wet": verandert alleen bij een wetswijziging (geen vaste momenten). De bewaking van de wettenbank vangt dat. */
  ritme?: "wet";
  momenten?: Moment[];
  /** Waar de nieuwe bedragen verschijnen, in gewone woorden. */
  waar: string;
  /** Welk bestand in regels/ erbij hoort, voor de tabel in docs/JAARWISSEL.md. */
  bestand?: string;
  /**
   * Een pagina zonder zoekdienst waar het nieuwe jaar te zien is. {jaar} wordt het jaar van de ingangsdatum.
   * Een treffer is alleen een aanwijzing ("mogelijk al online"), nooit een fout.
   */
  pagina?: { url: string; zoek?: string };
}

export type Status = "binnen" | "nu verwacht" | "te laat";

export interface MomentStatus {
  bron: string;
  /** De zoektekst voor de pagina bij dit moment (uit het moment of de bronstroom). */
  zoek?: string;
  ingang: string;
  vanaf: string;
  teLaat: string;
  status: Status;
  /** Parameters die voor deze ingangsdatum nog niet geverifieerd zijn. */
  open: string[];
}

export const valtOnder = (id: string, raakt: string[]) => raakt.some((r) => id.startsWith(r));

/** De dag "MM-DD" op of vóór de datum. */
function opOfVoor(mmdd: string, datum: string): string {
  const jaar = Number(datum.slice(0, 4));
  const d = `${jaar}-${mmdd}`;
  return d <= datum ? d : `${jaar - 1}-${mmdd}`;
}

/** De dag "MM-DD" ná de datum. */
function na(mmdd: string, datum: string): string {
  const jaar = Number(datum.slice(0, 4));
  const d = `${jaar}-${mmdd}`;
  return d > datum ? d : `${jaar + 1}-${mmdd}`;
}

/**
 * Welke ingangsdatum nu aan de beurt is: de laatste waarvan het venster al begonnen is. Het venster begint op
 * verwacht_vanaf (op of vóór de ingang) en is te laat na te_laat_na (de eerstvolgende keer na verwacht_vanaf).
 * Zo werkt een venster over de jaarwisseling ("12-01" tot "02-15" voor 1 januari) vanzelf.
 */
export function huidigeCyclus(m: Moment, datum: string): { ingang: string; vanaf: string; teLaat: string } {
  const jaar = Number(datum.slice(0, 4));
  const kandidaten = [jaar - 1, jaar, jaar + 1].map((j) => {
    const ingang = `${j}-${m.ingang}`;
    const vanaf = opOfVoor(m.verwacht_vanaf, ingang);
    return { ingang, vanaf, teLaat: na(m.te_laat_na, vanaf) };
  });
  return kandidaten.filter((k) => k.vanaf <= datum).at(-1)!;
}

const perId = (params: RuweParameter[]) => {
  const uit = new Map<string, RuweParameter[]>();
  for (const p of params) uit.set(p.id, [...(uit.get(p.id) ?? []), p]);
  for (const lijst of uit.values()) lijst.sort((a, b) => (a.geldig_van < b.geldig_van ? -1 : 1));
  return uit;
};

/** Vervalt de parameter met de wet vóór deze datum? Dan hoort er geen nieuw bedrag meer bij. */
const vervallen = (lijst: RuweParameter[], datum: string) => {
  const laatste = lijst.at(-1)!;
  return !!laatste.vervalt && !!laatste.geldig_tot && laatste.geldig_tot < datum;
};

/** Binnen: de periode die op de ingangsdatum geldt, begint precies op die datum en is geverifieerd. */
function binnen(lijst: RuweParameter[], ingang: string): boolean {
  const p = lijst.find((x) => x.geldig_van <= ingang && (!x.geldig_tot || x.geldig_tot >= ingang));
  return !!p && p.geldig_van === ingang && p.status === "geverifieerd";
}

export function kalenderStatus(kalender: Bronstroom[], params: RuweParameter[], datum: string): MomentStatus[] {
  const ids = perId(params);
  const uit: MomentStatus[] = [];
  for (const b of kalender) {
    for (const m of b.momenten ?? []) {
      const c = huidigeCyclus(m, datum);
      const open = [...ids]
        .filter(([id, lijst]) => valtOnder(id, b.raakt) && !vervallen(lijst, c.ingang) && !binnen(lijst, c.ingang))
        .map(([id]) => id)
        .sort();
      const status: Status = open.length === 0 ? "binnen" : datum <= c.teLaat ? "nu verwacht" : "te laat";
      uit.push({ bron: b.naam, ...c, status, open, zoek: m.zoek ?? b.pagina?.zoek });
    }
  }
  return uit;
}

/** Parameters die niet met de wet vervallen en onder geen enkele bronstroom vallen. Moet leeg zijn (test). */
export function nietGedekt(kalender: Bronstroom[], params: RuweParameter[]): string[] {
  const raakt = kalender.flatMap((b) => b.raakt);
  return [...perId(params)].filter(([id, lijst]) => !lijst.at(-1)!.vervalt && !valtOnder(id, raakt)).map(([id]) => id);
}

/** Vaste wetsregels die nu of later gelden en niet geverifieerd zijn. */
export function wetNietGeverifieerd(kalender: Bronstroom[], params: RuweParameter[], datum: string): string[] {
  const raakt = kalender.filter((b) => b.ritme === "wet").flatMap((b) => b.raakt);
  return [...perId(params)]
    .filter(([id, lijst]) => {
      if (!valtOnder(id, raakt)) return false;
      return lijst.some((x) => (!x.geldig_tot || x.geldig_tot >= datum) && x.status !== "geverifieerd");
    })
    .map(([id]) => id);
}

// ---------- Tekst ----------

const MAANDEN = ["januari", "februari", "maart", "april", "mei", "juni", "juli", "augustus", "september", "oktober", "november", "december"];
/** "2027-01-01" → "1 januari 2027"; "12-01" → "1 december". */
export function datumTekst(d: string): string {
  const delen = d.split("-").map(Number);
  const [j, m, dag] = delen.length === 3 ? delen : [undefined, delen[0], delen[1]];
  return `${dag} ${MAANDEN[m - 1]}${j ? ` ${j}` : ""}`;
}

const sleutel = (s: { bron: string; ingang: string }) => `${s.bron}|${s.ingang}`;

export interface Toestand {
  /** Status per bronstroom en ingangsdatum. */
  status: Record<string, Status>;
  /** Bronstromen (met ingangsdatum) waarvoor de pagina al een treffer gaf. */
  pagina: string[];
}

const TOESTAND = /<!-- kalender-toestand: (.*?) -->/;
export function leesToestand(body: string | undefined): Toestand {
  try {
    const t = JSON.parse(TOESTAND.exec(body ?? "")?.[1] ?? "{}");
    return { status: t.status ?? {}, pagina: t.pagina ?? [] };
  } catch {
    return { status: {}, pagina: [] };
  }
}

/** Een aanwijzing voor een bronstroom: een pagina met het nieuwe jaar, of een nieuwe publicatie. */
export interface Aanwijzing {
  bron: string;
  ingang: string;
  tekst: string;
  /** Pagina-treffer (onthouden in de toestand) of een nieuwe publicatie deze week. */
  soort: "pagina" | "publicatie";
}

/**
 * De tekst van het levende cyclusissue, en de regels voor een reactie. Een reactie komt alleen bij een overgang:
 * een bronstroom wordt "nu verwacht" of "te laat", of krijgt een nieuwe aanwijzing.
 */
export function cyclusIssue(
  statussen: MomentStatus[],
  wetOpen: string[],
  aanwijzingen: Aanwijzing[],
  vorige: Toestand,
  kalender: Bronstroom[],
  datum: string,
): { tekst: string; reactie: string[]; toestand: Toestand } {
  const reactie: string[] = [];
  const nieuweToestand: Toestand = { status: {}, pagina: [] };
  for (const s of statussen) {
    const k = sleutel(s);
    nieuweToestand.status[k] = s.status;
    if (s.status !== "binnen" && vorige.status[k] !== s.status)
      reactie.push(`- **${s.bron}** (ingang ${datumTekst(s.ingang)}): ${s.status === "te laat" ? `**te laat** (verwacht tot ${datumTekst(s.teLaat)})` : "nu verwacht"}. Nog open: ${s.open.length}.`);
  }
  for (const a of aanwijzingen) {
    const k = sleutel(a);
    if (a.soort === "pagina") {
      nieuweToestand.pagina.push(k);
      if (vorige.pagina.includes(k)) continue;
    }
    reactie.push(`- **${a.bron}** (ingang ${datumTekst(a.ingang)}): ${a.tekst}`);
  }

  const waar = new Map(kalender.map((b) => [b.naam, b.waar]));
  const regels: string[] = [
    `Stand op ${datumTekst(datum)}. Deze tekst wordt elke week opnieuw gemaakt (scripts/bewaking.ts, regels/bewaking.yaml). Een reactie komt alleen als een bronstroom "nu verwacht" of "te laat" wordt, of als er een aanwijzing bij komt.`,
    "",
  ];
  const perIngang = new Map<string, MomentStatus[]>();
  for (const s of statussen) perIngang.set(s.ingang, [...(perIngang.get(s.ingang) ?? []), s]);
  for (const [ingang, lijst] of [...perIngang].sort((a, b) => (a[0] < b[0] ? 1 : -1))) {
    const alles = lijst.every((s) => s.status === "binnen");
    regels.push(`## Ingang ${datumTekst(ingang)}${alles ? " — alles binnen" : ""}`, "");
    if (alles) {
      regels.push(`${lijst.length} bronstromen, alle bedragen geverifieerd.`, "");
      continue;
    }
    regels.push("| Bronstroom | Stand | Venster | Waar | Nog open |", "| --- | --- | --- | --- | --- |");
    const volgorde: Record<Status, number> = { "te laat": 0, "nu verwacht": 1, binnen: 2 };
    for (const s of [...lijst].sort((a, b) => volgorde[a.status] - volgorde[b.status] || (a.bron < b.bron ? -1 : 1))) {
      const stand = s.status === "te laat" ? "**te laat**" : s.status;
      const open = s.open.length === 0 ? "" : s.open.length <= 6 ? s.open.map((i) => `\`${i}\``).join(", ") : `${s.open.slice(0, 5).map((i) => `\`${i}\``).join(", ")} en ${s.open.length - 5} meer`;
      regels.push(`| ${s.bron} | ${stand} | ${datumTekst(s.vanaf)} tot ${datumTekst(s.teLaat)} | ${waar.get(s.bron) ?? ""} | ${open} |`);
    }
    regels.push("");
  }
  const actueel = aanwijzingen.filter((a) => a.soort === "pagina");
  if (actueel.length) {
    regels.push("## Aanwijzingen (mogelijk al online, nalezen)", "");
    for (const a of actueel) regels.push(`- **${a.bron}** (ingang ${datumTekst(a.ingang)}): ${a.tekst}`);
    regels.push("");
  }
  regels.push("## Vaste wetsregels", "");
  regels.push(wetOpen.length ? `Niet geverifieerd: ${wetOpen.map((i) => `\`${i}\``).join(", ")}. Zoek de bron en werk de status bij.` : "Alle vaste wetsregels zijn geverifieerd.");
  regels.push("", "Zie docs/JAARWISSEL.md voor de werkwijze en de kalender.");
  regels.push("", `<!-- kalender-toestand: ${JSON.stringify(nieuweToestand)} -->`);
  return { tekst: regels.join("\n"), reactie, toestand: nieuweToestand };
}

// ---------- Linkissue ----------

export interface Linkfout {
  url: string;
  fout: string;
  waar: string;
}

const LINKS = /<!-- links-toestand: (.*?) -->/;
export function leesLinks(body: string | undefined): Record<string, number> {
  try {
    return JSON.parse(LINKS.exec(body ?? "")?.[1] ?? "{}");
  } catch {
    return {};
  }
}

/**
 * Het levende linkissue voor tijdelijke fouten (5xx, time-out, niet bereikbaar). Per link het aantal weken op rij.
 * Een reactie alleen als een link voor de tweede week op rij faalt; herstel geeft geen reactie.
 */
export function linkIssue(fouten: Linkfout[], vorige: Record<string, number>, datum: string, totaal = Infinity): { tekst: string; reactie: string[]; aanmaken: boolean } {
  // Faalt meer dan de helft van alle links tegelijk, dan ligt het aan het netwerk van de bewaking zelf: deze week telt niet.
  if (fouten.length > totaal / 2)
    return {
      tekst: `Stand op ${datumTekst(datum)}: ${fouten.length} van de ${totaal} links gaven een fout. Dat wijst op een storing bij de bewaking zelf, niet bij de links. Deze week telt niet mee.\n\n<!-- links-toestand: ${JSON.stringify(vorige)} -->`,
      reactie: [],
      aanmaken: false,
    };
  const weken: Record<string, number> = {};
  for (const f of fouten) weken[f.url] = (vorige[f.url] ?? 0) + 1;
  const reactie = fouten.filter((f) => weken[f.url] === 2).map((f) => `- ${f.url} (${f.fout}), al twee weken. Gebruikt in: ${f.waar}.`);
  const regels = [
    `Stand op ${datumTekst(datum)}. Links met een tijdelijke fout (5xx, time-out, niet bereikbaar). Deze tekst wordt elke week opnieuw gemaakt. Een reactie komt pas als een link twee weken op rij faalt. Een link die niet meer bestaat (404, 410) krijgt een eigen issue.`,
    "",
    fouten.length
      ? ["| Link | Fout | Weken op rij | Gebruikt in |", "| --- | --- | --- | --- |", ...fouten.map((f) => `| ${f.url} | ${f.fout} | ${weken[f.url]} | ${f.waar} |`)].join("\n")
      : "Op dit moment werken alle links.",
    "",
    `<!-- links-toestand: ${JSON.stringify(weken)} -->`,
  ];
  // Pas een issue aanmaken als er een linkfout is; een bestaand issue wordt altijd bijgewerkt.
  return { tekst: regels.join("\n"), reactie, aanmaken: fouten.length > 0 };
}

// ---------- Tabel voor docs/JAARWISSEL.md ----------

export function kalenderTabel(kalender: Bronstroom[]): string {
  const regels = ["| Bronstroom | Bestand in `regels/` | Waar | Ingang | Verwacht vanaf | Te laat na |", "| --- | --- | --- | --- | --- | --- |"];
  for (const b of kalender) {
    const bestand = b.bestand ?? "";
    if (b.ritme === "wet") {
      regels.push(`| ${b.naam} | ${bestand} | ${b.waar} | alleen bij een wetswijziging | | |`);
      continue;
    }
    for (const m of b.momenten ?? []) regels.push(`| ${b.naam} | ${bestand} | ${b.waar} | ${datumTekst(m.ingang)} | ${datumTekst(m.verwacht_vanaf)} | ${datumTekst(m.te_laat_na)} |`);
  }
  return regels.join("\n");
}
