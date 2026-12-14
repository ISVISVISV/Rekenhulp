/** Landelijke toeslagen van Dienst Toeslagen, met de rekenkern van Leidenwerkt. De kinderbijslag staat bij de SVB. */
import { CITATEN, type Citaat } from "../citaten.ts";
import { D, NUL, max, type Bedrag } from "../geld.ts";
import { huurtoeslag as huurtoeslagBerekenen, kindgebondenBudget, kinderopvangtoeslag, MAX_UURPRIJS, toeslagPerMaand, zorgtoeslag as zorgtoeslagBerekenen } from "../modules/toeslagen.ts";
import type { Kind } from "../types.ts";
import type { CheckPersoon } from "./types.ts";
import { URL, bron, heeft, heel, probeer, telbaarVermogen, toetsingsinkomen, toetsingsinkomenPerPersoon, vermogenToets, type MogelijkeUitslag } from "./basis.ts";
import type { Kans } from "./types.ts";
import type { Context } from "./context.ts";

/** Wat alle toeslagen nodig hebben: het bruto inkomen per jaar, of de reden dat Leidengeldwijzer het niet weet. */
interface ToeslagContext {
  /** Het toetsingsinkomen. Leeg als Leidengeldwijzer het niet uitrekent. */
  ti?: Bedrag;
  /** Geen toeslagpartners (art. 3 Awir vanaf 2027): het eigen toetsingsinkomen van de aanvrager en van de partner. */
  eigen?: { aanvrager: Bedrag; partner: Bedrag };
  geenBedrag: string;
  proef: { tekst: string; url: string };
}

export function maakToeslagContext(c: Context): ToeslagContext {
  const { l, invoer, paar } = c;
  // Boven deze grens telt inkomen uit vermogen mee in het toetsingsinkomen. Dat rekent Leidengeldwijzer niet uit.
  // Het heffingsvrije vermogen en de schuldendrempel volgen het fiscale partnerschap (art. 5.3 en 5.5 Wet IB 2001).
  const fiscaal = paar && c.fiscaalPartner;
  const vermogenTeHoog = probeer(() =>
    telbaarVermogen(l, invoer.vermogen, "toeslagen", fiscaal).gt(l.bedrag(fiscaal ? "toeslagen.vermogen.inkomen.met_partner" : "toeslagen.vermogen.inkomen.zonder_partner")),
  );
  const ti = vermogenTeHoog === false ? probeer(() => toetsingsinkomen(l, invoer, c.personen, c.kostendelers)) : undefined;
  const perPersoon = c.apart && vermogenTeHoog === false ? probeer(() => toetsingsinkomenPerPersoon(l, invoer, c.personen, c.kostendelers)) : undefined;
  const eigen = perPersoon ? { aanvrager: perPersoon[0], partner: perPersoon[1] } : undefined;
  const geenBedrag = vermogenTeHoog
    ? "Een deel van uw geld en bezit telt mee als inkomen. Leidengeldwijzer rekent dat niet uit. Doe de proefberekening van Dienst Toeslagen."
    : c.metAow
      ? "Met de AOW-leeftijd rekent Leidengeldwijzer alleen met AOW en pensioen. Met ander inkomen erbij kan Leidengeldwijzer uw toeslag niet uitrekenen. Doe de proefberekening van Dienst Toeslagen."
      : "Leidengeldwijzer kan uw toeslag niet uitrekenen met dit soort inkomen. Doe de proefberekening van Dienst Toeslagen.";
  return { ti, eigen, geenBedrag, proef: { tekst: "Proefberekening van Dienst Toeslagen", url: URL.toeslagen } };
}

/** De zin bij een vermogen dat per persoon telt, terwijl Leidengeldwijzer alleen het totaal weet. */
const PER_PERSOON = "Het geld en bezit tellen per persoon. Leidengeldwijzer weet alleen het totaal van u samen.";

/**
 * Vermogen tegen de grens van een toeslag. Zijn de partners geen toeslagpartners (art. 3 Awir vanaf 2027), dan geldt de grens
 * voor één persoon, maar Leidengeldwijzer weet alleen het totaal. Boven de grens is het dan "misschien". Bij de huurtoeslag
 * mogen ook de huurder en iedere medebewoner apart niet boven de grens komen (art. 7 lid 3 en 4 Awir): boven 2 × de grens
 * zit een van beiden er zeker boven, dus "nee".
 */
function vermogenToeslag(c: Context, soort: "zt" | "kgb" | "ht"): { kans: Kans; grens: Bedrag; zin: string; nee?: string } {
  const { l, invoer, paar } = c;
  if (!c.apart) {
    const v = vermogenToets(l, invoer, `${soort}.vermogen.${paar ? "met_partner" : "zonder_partner"}`);
    return { ...v, nee: v.kans === "nee" ? `Uw geld en bezit op 1 januari waren meer dan ${heel(v.grens)}.` : undefined };
  }
  const grens = l.bedrag(`${soort}.vermogen.zonder_partner`);
  const vermogen = telbaarVermogen(l, invoer.vermogen, "toeslagen", c.fiscaalPartner);
  if (vermogen.lte(grens)) return { kans: "ja", grens, zin: `Uw geld en bezit zijn niet meer dan ${heel(grens)}.` };
  if (soort === "ht" && vermogen.gt(grens.times(2)))
    return { kans: "nee", grens, zin: "", nee: `Uw geld en bezit samen waren op 1 januari meer dan ${heel(grens.times(2))}. Dan heeft een van u meer dan ${heel(grens)}.` };
  return { kans: "misschien", grens, zin: PER_PERSOON };
}

/** Art. 14 lid 5 Awir: een toeslag van minder dan € 24 per jaar betaalt Dienst Toeslagen niet uit. */
function onderMinimum(l: Context["l"], naam: string, basis: { bronnen: Citaat[] }): { kans: "nee"; waarom: string; bronnen: Citaat[] } {
  return {
    kans: "nee",
    waarom: `Met dit inkomen is de ${naam} minder dan ${heel(l.bedrag("awir.minimum_tegemoetkoming"))} per jaar. Dat betaalt Dienst Toeslagen niet uit.`,
    bronnen: [...basis.bronnen, ...bron(l, "awir.minimum_tegemoetkoming")],
  };
}

export function zorgtoeslag(c: Context, z: ToeslagContext): MogelijkeUitslag {
  const { l, paar } = c;
  const v = vermogenToeslag(c, "zt");
  const basis = {
    id: "zorgtoeslag",
    naam: "Zorgtoeslag",
    groep: "toeslagen" as const,
    wat: "Dit is geld voor de kosten van uw zorgverzekering.",
    aanvragen: z.proef,
    bronnen: [...bron(l, "zt.vermogen.zonder_partner"), ...(c.apart ? [CITATEN.awirPartner2027] : [])],
  };
  if (v.kans === "nee") return { ...basis, kans: "nee", waarom: v.nee! };
  const extra = v.kans === "misschien" ? ` ${v.zin}` : "";
  if (c.apart) {
    // Geen toeslagpartners: ieder krijgt apart zorgtoeslag, met het eigen inkomen.
    if (!z.eigen) return { ...basis, kans: "misschien", waarom: `U en uw partner zijn geen toeslagpartners. U vraagt zorgtoeslag ieder apart aan. ${z.geenBedrag}${extra}` };
    // De grens van € 24 per jaar geldt voor ieder apart (art. 14 lid 5 Awir).
    const tu = toeslagPerMaand(l, zorgtoeslagBerekenen(l, z.eigen.aanvrager, false));
    const tp = toeslagPerMaand(l, zorgtoeslagBerekenen(l, z.eigen.partner, false));
    const u = tu.perMaand;
    const p = tp.perMaand;
    if (u.lte(0) && p.lte(0)) {
      const minimum = tu.onderMinimum || tp.onderMinimum ? ` Een toeslag van minder dan ${heel(l.bedrag("awir.minimum_tegemoetkoming"))} per jaar betaalt Dienst Toeslagen niet uit.` : "";
      return {
        ...basis,
        kans: "nee",
        waarom: `Met dit inkomen krijgen u en uw partner waarschijnlijk geen zorgtoeslag.${minimum}`,
        ...(minimum ? { bronnen: [...basis.bronnen, ...bron(l, "awir.minimum_tegemoetkoming")] } : {}),
      };
    }
    const wie =
      u.gt(0) && p.gt(0)
        ? "U en uw partner krijgen allebei zorgtoeslag. U vraagt dit ieder zelf aan."
        : u.gt(0)
          ? "Alleen u krijgt zorgtoeslag. U vraagt dit voor uzelf aan."
          : "Alleen uw partner krijgt zorgtoeslag. Uw partner vraagt dit zelf aan.";
    const met = u.gt(0) && p.gt(0) ? "met uw inkomen en dat van uw partner" : u.gt(0) ? "met uw inkomen" : "met het inkomen van uw partner";
    return { ...basis, kans: v.kans, bedrag: `ongeveer ${heel(u.plus(p))} per maand`, waarom: `${wie} Leidengeldwijzer heeft de toeslag uitgerekend ${met}. ${v.zin}` };
  }
  if (!z.ti) return { ...basis, kans: "misschien", waarom: z.geenBedrag };
  const t = toeslagPerMaand(l, zorgtoeslagBerekenen(l, z.ti, paar));
  const bedrag = t.perMaand;
  if (t.onderMinimum) return { ...basis, ...onderMinimum(l, "zorgtoeslag", basis) };
  if (bedrag.lte(0)) return { ...basis, kans: "nee", waarom: "Met dit inkomen krijgt u waarschijnlijk geen zorgtoeslag." };
  return { ...basis, kans: v.kans, bedrag: `ongeveer ${heel(bedrag)} per maand`, waarom: `Leidengeldwijzer heeft de toeslag uitgerekend met uw inkomen. ${v.zin}` };
}

export function kgb(c: Context, z: ToeslagContext): MogelijkeUitslag {
  const { l, invoer } = c;
  // Geen toeslagpartners: de aanvrager als ouder zonder partner, met het eigen inkomen (art. 2 lid 6 Wkb).
  const paar = c.paar && !c.apart;
  if (!invoer.kinderen.some((k) => k.leeftijd < 18)) return undefined;
  const v = vermogenToeslag(c, "kgb");
  const basis = { id: "kgb", naam: "Kindgebonden budget", groep: "toeslagen" as const, wat: "Dit is extra geld voor ouders met kinderen jonger dan 18 jaar.", aanvragen: z.proef, bronnen: bron(l, "kgb.vermogen.zonder_partner") };
  // Art. 2 lid 1 Wkb: alleen voor een kind voor wie u kinderbijslag krijgt.
  if (invoer.kinderbijslag === false)
    return { ...basis, kans: "nee", waarom: "Kindgebonden budget is alleen voor kinderen voor wie u kinderbijslag krijgt.", bronnen: [...basis.bronnen, CITATEN.wkbKinderbijslag] };
  if (c.apart) basis.bronnen.push(CITATEN.awirPartner2027);
  const kinderbijslagZin = c.apart ? " Alleen de ouder met de kinderbijslag krijgt dit geld." : "";
  if (v.kans === "nee") return { ...basis, kans: "nee", waarom: `Uw geld en bezit waren meer dan ${heel(v.grens)}.` };
  const ti = c.apart ? z.eigen?.aanvrager : z.ti;
  if (!ti) return { ...basis, kans: "misschien", waarom: `${z.geenBedrag}${v.kans === "misschien" ? ` ${v.zin}` : ""}${kinderbijslagZin}` };
  const kinderen: Kind[] = invoer.kinderen.map((k) => ({ leeftijd: k.leeftijd }));
  const t = toeslagPerMaand(l, kindgebondenBudget(l, ti, kinderen, paar));
  const bedrag = t.perMaand;
  if (t.onderMinimum) return { ...basis, ...onderMinimum(l, "toeslag", basis) };
  if (bedrag.lte(0)) return { ...basis, kans: "nee", waarom: "Met dit inkomen krijgt u waarschijnlijk geen kindgebonden budget." };
  return { ...basis, kans: v.kans, bedrag: `ongeveer ${heel(bedrag)} per maand`, waarom: `Leidengeldwijzer heeft de toeslag uitgerekend met uw inkomen. ${v.zin}${kinderbijslagZin}` };
}

export function huurtoeslag(c: Context, z: ToeslagContext): MogelijkeUitslag {
  const { l, invoer, personen } = c;
  const basis = { id: "huurtoeslag", naam: "Huurtoeslag", groep: "toeslagen" as const, wat: "Dit is geld voor uw huur.", aanvragen: z.proef, bronnen: [CITATEN.htZelfstandig, ...bron(l, "ht.vermogen.zonder_partner")] };
  if (invoer.wonen !== "huur" && invoer.wonen !== "kamer") return undefined;
  if (invoer.wonen === "kamer") return { ...basis, kans: "nee", waarom: "U woont op een kamer. Huurtoeslag is er meestal alleen voor een woning met een eigen voordeur, keuken, wc en douche." };
  // Geen toeslagpartners: de partner is medebewoner. Het inkomen en het aantal personen blijven gelijk, het vermogen telt per persoon.
  const v = vermogenToeslag(c, "ht");
  if (c.apart) basis.bronnen.push(CITATEN.awirPartner2027, CITATEN.htMedebewoners);
  if (v.kans === "nee") return { ...basis, kans: "nee", waarom: v.nee! };
  // Andere volwassenen in huis (huisgenoten en kinderen van 18 of ouder): hun inkomen telt mee (art. 7 Wet op de huurtoeslag).
  // Een kind dat op 1 januari jonger is dan 23, heeft een vrijstelling. Weet iemand een inkomen niet? Dan geen bedrag.
  const volwassenKinderen = invoer.kinderen.filter((k) => k.leeftijd >= 18);
  const anderen = invoer.andereBewoners || volwassenKinderen.length > 0;
  const onbekend =
    (invoer.andereBewoners && (invoer.andereBewonersInkomenJaar === undefined || !invoer.andereBewonersAantal)) || volwassenKinderen.some((k) => k.inkomenJaar === undefined);
  if (onbekend)
    return {
      ...basis,
      kans: "misschien",
      waarom: "Er wonen nog andere volwassenen bij u. Hun inkomen en hun geld en bezit tellen mee. Leidengeldwijzer rekent dat niet uit. Doe de proefberekening van Dienst Toeslagen.",
    };
  const inkomenAnderen = anderen
    ? volwassenKinderen.reduce((s, k) => {
        const jong = (k.leeftijdBeginJaar ?? k.leeftijd) < 23;
        const ink = D(k.inkomenJaar!);
        return s.plus(jong ? max(NUL, ink.minus(l.bedrag("ht.vrijstelling_kind_onder_23"))) : ink);
      }, D(invoer.andereBewoners ? invoer.andereBewonersInkomenJaar! : 0))
    : NUL;
  if (anderen) basis.bronnen.push(CITATEN.htMedebewoners, ...(volwassenKinderen.length > 0 ? [CITATEN.htInkomenKind, ...bron(l, "ht.vrijstelling_kind_onder_23")] : []));
  const anderenZin = anderen ? " Het inkomen van de andere volwassenen in huis telt mee. Hun geld en bezit telt ook mee. Dat rekent Leidengeldwijzer niet uit." : "";
  if (personen.every((p) => p.leeftijd < 21))
    return { ...basis, kans: "misschien", waarom: "Leidengeldwijzer rekent de huurtoeslag voor jongeren onder de 21 jaar niet uit. Doe de proefberekening van Dienst Toeslagen." };
  if (!z.ti || invoer.kaleHuurPerMaand === undefined) return { ...basis, kans: "misschien", waarom: `${z.geenBedrag}${v.kans === "misschien" ? ` ${v.zin}` : ""}` };
  const personenAantal = personen.length + invoer.kinderen.length + (invoer.andereBewoners ? (invoer.andereBewonersAantal ?? 0) : 0);
  const r = huurtoeslagBerekenen(l, D(invoer.kaleHuurPerMaand), z.ti.plus(inkomenAnderen), personenAantal);
  const t = toeslagPerMaand(l, r.perMaand.times(12));
  const bedrag = t.perMaand;
  if (t.onderMinimum) return { ...basis, ...onderMinimum(l, "huurtoeslag", basis) };
  if (bedrag.lte(0)) return { ...basis, kans: "nee", waarom: `Met deze huur en dit inkomen krijgt u waarschijnlijk geen huurtoeslag.${anderenZin}` };
  return { ...basis, kans: v.kans, bedrag: `ongeveer ${heel(bedrag)} per maand`, waarom: `Leidengeldwijzer heeft de toeslag uitgerekend met uw inkomen. ${v.zin}${anderenZin}` };
}

/**
 * Kinderopvangtoeslag: alleen voor kinderen die naar de opvang gaan. Werken of studeren alle ouders?
 * Dan rekent Leidengeldwijzer de toeslag uit. Anders kan het misschien, bijvoorbeeld met inburgering of een traject naar werk.
 */
export function kot(c: Context, z: ToeslagContext): MogelijkeUitslag {
  const { l, invoer } = c;
  const opvang = invoer.kinderen.filter((k) => k.leeftijd < 13 && k.opvang && k.opvang.urenPerMaand > 0);
  if (opvang.length === 0) return undefined;
  // Werken of studeren: loon, een eigen bedrijf of studiefinanciering. Met een partner moeten het allebei (art. 1.6 lid 3).
  const werkt = (p: CheckPersoon) => heeft(p, "loon") || heeft(p, "bedrijf") || heeft(p, "studiefinanciering");
  const basis = {
    id: "kot",
    naam: "Kinderopvangtoeslag",
    groep: "toeslagen" as const,
    wat: "Dit is geld voor de kosten van de kinderopvang. U betaalt zelf ook een deel.",
    aanvragen: z.proef,
    bronnen: [CITATEN.kotWie],
  };
  // Geen toeslagpartners: art. 1.6 lid 3 Wko (de partner moet ook werken) geldt niet. Alleen het eigen kind telt.
  const metPartner = !!invoer.partner && !c.apart;
  if (c.apart) basis.bronnen.push(CITATEN.awirPartner2027);
  const eigenKind = c.apart ? " Dit geldt alleen voor uw eigen kind." : "";
  const aanvragerWerkt = werkt(invoer.aanvrager);
  const partnerWerkt = !metPartner || werkt(invoer.partner!);
  if (!aanvragerWerkt || !partnerWerkt) {
    // Wie niet werkt en niet studeert, kan de toeslag soms toch krijgen: met inburgering of een traject naar werk (lid 1 en 3).
    // Met een partner ook als die zorg krijgt uit de Wet langdurige zorg (lid 8). Daar vraagt Leidengeldwijzer niet naar.
    const wie = !metPartner ? "u" : !aanvragerWerkt && !partnerWerkt ? "beiden" : !aanvragerWerkt ? "u" : "partner";
    const waarom = {
      u: "U werkt niet en u studeert niet. Dan krijgt u meestal geen kinderopvangtoeslag. Het kan wel als u inburgert of een traject naar werk volgt.",
      partner: "Uw partner werkt niet en studeert niet. Dan krijgt u meestal geen kinderopvangtoeslag. Het kan wel als uw partner inburgert of een traject naar werk volgt.",
      beiden: "U en uw partner werken niet en studeren niet. Dan krijgt u meestal geen kinderopvangtoeslag. Het kan wel als u allebei inburgert of een traject naar werk volgt.",
    }[wie];
    const wlz = metPartner && wie !== "beiden" ? ` Of als ${wie === "u" ? "u" : "uw partner"} zorg krijgt uit de Wet langdurige zorg.` : "";
    // Ook promovendi en onderzoekers aan een universiteit of academisch ziekenhuis (art. 1.6 lid 1 onder m Wko,
    // met terugwerkende kracht tot en met 1 januari 2025). Daar vraagt Leidengeldwijzer niet naar; het staat onderaan de uitleg.
    // Werken beiden niet, dan moeten ze allebei aan een voorwaarde voldoen (art. 1.6 lid 3 onder c Wko).
    const onderzoek =
      wie === "beiden"
        ? " Doen u en uw partner allebei onderzoek aan een universiteit of academisch ziekenhuis, bijvoorbeeld om te promoveren? Of doet de een onderzoek en volgt de ander inburgering of een traject naar werk? Ook dan kan het."
        : ` Doet ${wie === "partner" ? "uw partner" : "u"} onderzoek aan een universiteit of academisch ziekenhuis, bijvoorbeeld om te promoveren? Ook dan kan het.`;
    return { ...basis, kans: "nee", waarom: waarom + wlz + onderzoek + eigenKind, bronnen: [...basis.bronnen, ...(metPartner ? [CITATEN.kotPartner] : []), CITATEN.kotOnderzoek] };
  }
  const ti = c.apart ? z.eigen?.aanvrager : z.ti;
  if (!ti) return { ...basis, kans: "misschien", waarom: `${z.geenBedrag}${eigenKind}` };
  const r = kinderopvangtoeslag(l, ti, opvang as Kind[]);
  const t = toeslagPerMaand(l, r.toeslagPerMaand.times(12));
  const bedrag = t.perMaand;
  if (t.onderMinimum) return { ...basis, ...onderMinimum(l, "kinderopvangtoeslag", basis) };
  if (bedrag.lte(0)) return { ...basis, kans: "nee", waarom: "Met dit inkomen krijgt u waarschijnlijk geen kinderopvangtoeslag." };
  const geschat = opvang.some((k) => k.opvang!.uurprijsGeschat);
  // Kosten en eigen bijdrage, zodat duidelijk is dat de toeslag niet alles vergoedt (art. 1.7 Wko). De eigen bijdrage is
  // kosten min het getoonde (afgeronde) toeslagbedrag, zodat de bedragen bij elkaar optellen.
  const kosten = D(r.kostenPerMaand.toFixed(0));
  const eigen = max(NUL, kosten.minus(bedrag));
  const maxUren = l.aantal("kot.max_uren_per_maand");
  const teDuur = opvang.some((k) => !k.opvang!.uurprijsGeschat && D(k.opvang!.uurprijs).gt(l.bedrag(MAX_UURPRIJS[k.opvang!.soort])));
  const teVeel = opvang.some((k) => D(k.opvang!.urenPerMaand).gt(maxUren));
  const kostenZin = geschat
    ? ` Met de hoogste prijs voor de toeslag kost de opvang ongeveer ${heel(kosten)} per maand. U betaalt dan zelf ongeveer ${heel(eigen)} per maand. Is uw opvang duurder? Dan betaalt u het verschil zelf.`
    : ` De opvang kost ongeveer ${heel(kosten)} per maand. U betaalt zelf ongeveer ${heel(eigen)} per maand.`;
  return {
    ...basis,
    kans: "ja",
    bedrag: `ongeveer ${heel(bedrag)} per maand`,
    waarom: `${metPartner ? "U en uw partner werken of studeren." : "U werkt of studeert."} Leidengeldwijzer heeft de toeslag uitgerekend met uw inkomen.${geschat ? " U weet de prijs per uur niet." : ""}${kostenZin}${teDuur ? " De prijs per uur is hoger dan de hoogste prijs voor de toeslag. Het verschil betaalt u zelf." : ""}${teVeel ? ` Een kind gaat meer dan ${maxUren} uur per maand naar de opvang. Voor de uren daarboven krijgt u geen toeslag. Die uren betaalt u zelf.` : ""}${eigenKind}`,
  };
}
