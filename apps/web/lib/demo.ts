import {
  DEMO_PROFIELEN,
  MimicFout,
  actieveKennismaking,
  leegWereld,
  openUitnodiging,
  voerUit,
  type Actie,
  type Gebeurtenis,
  type GebruikerId,
  type Kennismaking,
  type MoUitleg,
  type Wereld,
} from '@mimic/motor';

/**
 * Demo-laag voor het webprototype. Draait de motor in de browser en speelt de andere gebruikers.
 * Bevat GEEN spelregels: alle beslissingen komen uit @mimic/motor. Hier zit alleen simulatie
 * (klok, hartslag, fictieve gebruikers die reageren) en wat de interface moet onthouden.
 */

export const WEB_VERSIE = 'web-5dec-B';
export const JIJ: GebruikerId = 'jij';

const HARTSLAG_MS = 20_000;
const OPSLAG = 'mimic-demo-v1';

/** Wat de fictieve gebruikers zeggen in een gesprek met jou. */
const ZINNEN: Record<string, string[]> = {
  daan: [
    'Haha, goeie opening. Ik ben Daan, ik ken alle bruggen over de Oudegracht. Vraag maar.',
    'Serieus, een vuurtoren? Dat wil ik weten. Hoe kwam je daar terecht?',
    'Ik speel zelf in een band. Of nou ja, speelde. We waren echt slecht.',
    'Wat doe jij als je niet in een vuurtoren woont?',
    'Leuk zeg. Ik merk dat ik de tijd vergeet.',
  ],
  youssef: [
    'Hoi! Youssef hier. Eerlijk gezegd vind ik dit spannender dan ik dacht.',
    'Ik kook graag. Wat is het laatste wat jij gekookt hebt?',
    'Dat klinkt beter dan wat ik gisteren at, haha.',
    'Hoe was je week eigenlijk?',
  ],
  bram: [
    'Hey, Bram. Ik ben net terug van een fietstocht, dus excuses als ik traag typ.',
    'Ben jij een fietser of meer een trein-mens?',
    'Italië is echt de moeite waard, die heuvels zijn het waard.',
  ],
};
const ZINNEN_ANDER = ['Leuk je te spreken!', 'Vertel eens meer.', 'Haha, herkenbaar.', 'Wat brengt jou hier vanavond?'];
const REACTIE_OP_MO = [
  'Ha, Mo heeft gelijk. Vertel jij eerst?',
  'Oké Mo, goeie vraag. Ik ben benieuwd naar jouw antwoord.',
];
const VERVOLG_ZIN = 'Leuk dat we verder praten! Zin om een keer echt koffie te drinken?';

export interface MoMelding {
  id: number;
  sleutel: MoUitleg;
}
export interface Toast {
  id: number;
  tekst: string;
}

export interface DemoStaat {
  wereld: Wereld;
  /** Tijd vooruit gezet via het demopaneel. */
  offset: number;
  /** Wie geen hartslag stuurt (verbinding weg of stil). */
  stil: Record<GebruikerId, boolean>;
  auto: boolean;
  /** Wat de ander antwoordt als het om jou gaat. */
  anderZegtJa: boolean;
  anderWilVervolg: boolean;
  /** Voorbij het beginscherm. */
  gestart: boolean;
  /** 'Zo werkt Mimic' weggeklikt. */
  regelsGezien: boolean;
  moMeldingen: MoMelding[];
  eenmaligGezien: MoUitleg[];
  toasts: Toast[];
  /** Kennismakingen die de ander afsloot: daar toon je 'Bedankt voor het gesprek'. */
  bedanktVan: string[];
  /** Kennismakingen waarvan je de afrondingskaart weggeklikt hebt. */
  afrondingGezien: string[];
  /** Waar Mo net aanschoof (voor de animatie). */
  moAnimatie: number;
  fout?: string;
  logboek: string[];
  teller: number;
}

const EENMALIG: MoUitleg[] = ['een_tegelijk', 'niemand_beschikbaar'];
const OP_AFRONDINGSSCHERM: MoUitleg[] = ['afronden_kies_vervolg', 'geen_vervolg', 'eerst_vervolg_afronden', 'vervolg_verlopen'];

function beginStaat(): DemoStaat {
  return {
    wereld: leegWereld(DEMO_PROFIELEN),
    offset: 0,
    stil: {},
    auto: true,
    anderZegtJa: true,
    anderWilVervolg: true,
    gestart: false,
    regelsGezien: false,
    moMeldingen: [],
    eenmaligGezien: [],
    toasts: [],
    bedanktVan: [],
    afrondingGezien: [],
    moAnimatie: 0,
    logboek: [],
    teller: 0,
  };
}

type Luisteraar = () => void;

export class Demo {
  staat: DemoStaat;
  private luisteraars = new Set<Luisteraar>();
  private klok?: ReturnType<typeof setInterval>;
  private timers = new Set<ReturnType<typeof setTimeout>>();
  private laatsteHartslag: Record<GebruikerId, number> = {};
  private zinTeller: Record<string, number> = {};

  constructor() {
    this.staat = this.laad() ?? beginStaat();
  }

  /* ---------- abonneren (useSyncExternalStore) ---------- */

  abonneer = (f: Luisteraar) => {
    this.luisteraars.add(f);
    return () => this.luisteraars.delete(f);
  };
  momentopname = () => this.staat;

  private zet(wijziging: Partial<DemoStaat>) {
    this.staat = { ...this.staat, ...wijziging };
    this.bewaar();
    this.luisteraars.forEach((f) => f());
  }

  /* ---------- klok ---------- */

  nu = () => Date.now() + this.staat.offset;

  start() {
    if (this.klok) return;
    if (Object.keys(this.staat.wereld.aanwezig).length === 0) this.vulZaal();
    this.klok = setInterval(() => this.elkeSeconde(), 1000);
  }

  stop() {
    if (this.klok) clearInterval(this.klok);
    this.klok = undefined;
    this.timers.forEach(clearTimeout);
    this.timers.clear();
  }

  private elkeSeconde() {
    const nu = this.nu();
    for (const id of Object.keys(this.staat.wereld.aanwezig)) {
      if (this.staat.stil[id]) continue;
      if (nu - (this.laatsteHartslag[id] ?? 0) >= HARTSLAG_MS) {
        this.laatsteHartslag[id] = nu;
        this.doe({ type: 'hartslag', door: id }, true);
      }
    }
    this.doe({ type: 'tik' }, true);
  }

  /** Een paar mensen zijn al binnen, zodat het leeft. */
  private vulZaal() {
    const plekken = { lotte: 'kroeg', eva: 'kroeg', noor: 'koffie', sam: 'festival' } as const;
    for (const [id, plek] of Object.entries(plekken)) this.doe({ type: 'binnenkomen', door: id, plek }, true);
    // Noor staat even op pauze, zodat Daan straks aan jou wordt voorgesteld (langste wachttijd gaat voor).
    this.doe({ type: 'pauzeren', door: 'noor' }, true);
  }

  /* ---------- acties ---------- */

  /** Voert een actie uit in de motor. `stil` = niet in het logboek (hartslag, tik). */
  doe(actie: Actie, stil = false): boolean {
    try {
      const uit = voerUit(this.staat.wereld, actie, this.nu());
      const log = stil ? this.staat.logboek : [...this.staat.logboek, beschrijf(actie)].slice(-40);
      this.zet({ wereld: uit.wereld, logboek: log, fout: undefined });
      this.verwerk(uit.gebeurtenissen);
      return true;
    } catch (e) {
      if (e instanceof MimicFout) {
        if (!stil) this.zet({ fout: foutTekst(e) });
        return false;
      }
      throw e;
    }
  }

  /** Acties van jou. */
  jij(actie: DistributiveOmit<Exclude<Actie, { type: 'tik' }>, 'door'>): boolean {
    this.laatsteHartslag[JIJ] = this.nu();
    const gelukt = this.doe({ ...actie, door: JIJ } as Actie);
    if (gelukt && actie.type === 'binnenkomen' && this.staat.auto) this.verwelkom();
    return gelukt;
  }

  /** Na jou komen er vanzelf een paar mensen binnen die bij je passen. */
  private verwelkom() {
    const komst: [GebruikerId, number, 'kroeg' | 'koffie' | 'festival'][] = [
      ['daan', 5000, 'kroeg'],
      ['youssef', 70_000, 'koffie'],
      ['bram', 140_000, 'festival'],
    ];
    for (const [id, ms, plek] of komst) {
      this.later(ms, () => {
        if (this.staat.auto && !this.staat.wereld.aanwezig[id]) this.doe({ type: 'binnenkomen', door: id, plek });
      });
    }
  }

  /** Demopaneel: laat iemand binnenkomen of vertrekken. */
  laatBinnenkomen(id: GebruikerId) {
    const plekken = ['koffie', 'kroeg', 'festival'] as const;
    this.laatsteHartslag[id] = this.nu();
    this.doe({ type: 'binnenkomen', door: id, plek: plekken[id.length % 3]! });
  }
  laatVertrekken(id: GebruikerId) {
    this.doe({ type: 'vertrekken', door: id });
  }

  /* ---------- gebeurtenissen ---------- */

  private verwerk(gebeurtenissen: Gebeurtenis[]) {
    const s = this.staat;
    let moMeldingen = s.moMeldingen;
    let eenmalig = s.eenmaligGezien;
    let toasts = s.toasts;
    let bedankt = s.bedanktVan;
    let moAnimatie = s.moAnimatie;
    let teller = s.teller;

    // Staat het afrondingsscherm open, dan zegt dat scherm het al: geen dubbele uitleg of melding.
    const vorige = laatsteKennismaking(s.wereld, JIJ);
    const opAfronding = vorige?.status === 'afgerond' && !s.afrondingGezien.includes(vorige.id);

    for (const g of gebeurtenissen) {
      if (g.voor.includes(JIJ)) {
        if (g.type === 'mo_uitleg') {
          const dubbel = opAfronding && OP_AFRONDINGSSCHERM.includes(g.sleutel);
          const al = moMeldingen.some((m) => m.sleutel === g.sleutel);
          if (!dubbel && !al && !(EENMALIG.includes(g.sleutel) && eenmalig.includes(g.sleutel))) {
            moMeldingen = [...moMeldingen, { id: ++teller, sleutel: g.sleutel }];
            if (EENMALIG.includes(g.sleutel)) eenmalig = [...eenmalig, g.sleutel];
          }
        }
        if (g.type === 'bedankt_voor_het_gesprek') bedankt = [...bedankt, g.kennismaking];
        if (g.type === 'mo_schuift_aan') moAnimatie = ++teller;
        if (g.type === 'weer_vrij') {
          const naam = s.wereld.profielen[g.wie]?.voornaam ?? 'Iemand';
          toasts = [...toasts, { id: ++teller, tekst: `${naam} is weer vrij voor een praatje.` }];
        }
        if (g.type === 'vervolg_gestart' && !opAfronding) {
          toasts = [...toasts, { id: ++teller, tekst: 'Jullie willen allebei verder. Je vindt het gesprek bij Contacten.' }];
        }
        if (g.type === 'vervolg_beeindigd') {
          toasts = [...toasts, { id: ++teller, tekst: 'Een vervolgcontact is afgerond.' }];
        }
      }
      if (this.staat.auto) this.laatAnderenReageren(g);
    }
    this.zet({ moMeldingen, eenmaligGezien: eenmalig, toasts, bedanktVan: bedankt, moAnimatie, teller });
  }

  /** Fictieve gebruikers reageren vanzelf, zodat je de demo alleen kunt doorlopen. */
  private laatAnderenReageren(g: Gebeurtenis) {
    const bots = g.voor.filter((id) => id !== JIJ);
    for (const bot of bots) {
      switch (g.type) {
        case 'uitnodiging': {
          const metJou = this.staat.wereld.uitnodigingen[g.uitnodiging]?.deelnemers.includes(JIJ);
          this.later(metJou ? 3500 : 1500 + Math.random() * 2000, () => {
            const u = this.staat.wereld.uitnodigingen[g.uitnodiging];
            if (!u || u.status !== 'open' || bot in u.antwoorden || this.staat.stil[bot]) return;
            this.doe({ type: 'antwoorden', door: bot, uitnodiging: u.id, ja: metJou ? this.staat.anderZegtJa : true }, !metJou);
          });
          break;
        }
        case 'kennismaking_gestart': {
          const k = this.staat.wereld.kennismakingen[g.kennismaking];
          if (k && !k.deelnemers.includes(JIJ) && k.deelnemers[0] === bot) {
            // Gesprekken tussen anderen lopen vanzelf af, zodat de drukte beweegt.
            this.later(45_000 + Math.random() * 45_000, () => {
              const nu = this.staat.wereld.kennismakingen[g.kennismaking];
              if (nu?.status === 'actief') this.doe({ type: 'afronden', door: bot, kennismaking: nu.id }, true);
            });
          }
          break;
        }
        case 'bericht':
          if (g.bericht.van === JIJ) this.laterZeggen(bot, g.kennismaking, 2200 + Math.random() * 1500);
          break;
        case 'mo_schuift_aan': {
          const k = this.staat.wereld.kennismakingen[g.kennismaking];
          if (k?.deelnemers.includes(JIJ)) {
            this.later(4000, () => {
              const nu = this.staat.wereld.kennismakingen[g.kennismaking];
              if (nu?.status !== 'actief' || !nu.moActief || nu.reageerdeNaMo.includes(bot) || this.staat.stil[bot]) return;
              const zin = REACTIE_OP_MO[(nu.moBeurten - 1) % REACTIE_OP_MO.length]!;
              this.doe({ type: 'bericht', door: bot, kennismaking: nu.id, tekst: zin }, true);
            });
          }
          break;
        }
        case 'mo_uitleg':
          if (g.sleutel === 'afronden_kies_vervolg') this.botRondtAf(bot);
          if (g.sleutel === 'niet_beantwoord') this.laterHervatten(bot, 6000);
          break;
        case 'vervolg_gestart':
          this.later(2500, () => {
            const v = this.staat.wereld.vervolgen[g.vervolg];
            if (v?.status === 'actief' && v.deelnemers.includes(JIJ)) {
              this.doe({ type: 'vervolg_bericht', door: bot, vervolg: v.id, tekst: VERVOLG_ZIN }, true);
            }
          });
          break;
        case 'vervolg_bericht':
          if (g.bericht.van === JIJ) {
            this.later(3000, () => {
              const v = this.staat.wereld.vervolgen[g.vervolg];
              if (v?.status === 'actief') this.doe({ type: 'vervolg_bericht', door: bot, vervolg: v.id, tekst: 'Klinkt goed!' }, true);
            });
          }
          break;
      }
    }
  }

  private botRondtAf(bot: GebruikerId) {
    this.later(2000, () => {
      const k = laatsteKennismaking(this.staat.wereld, bot);
      if (!k || k.status !== 'afgerond' || bot in k.vervolgKeuzes || k.vervolgStatus !== 'open') return;
      const metJou = k.deelnemers.includes(JIJ);
      this.doe({ type: 'kies_vervolg', door: bot, kennismaking: k.id, ja: metJou ? this.staat.anderWilVervolg : false }, !metJou);
    });
    this.laterHervatten(bot, 15_000);
  }

  private laterHervatten(bot: GebruikerId, ms: number) {
    this.later(ms, () => {
      if (this.staat.wereld.aanwezig[bot]?.status === 'gepauzeerd' && !this.staat.stil[bot]) {
        this.doe({ type: 'hervatten', door: bot }, true);
      }
    });
  }

  private laterZeggen(bot: GebruikerId, kennismaking: string, ms: number) {
    this.later(ms, () => {
      const k = this.staat.wereld.kennismakingen[kennismaking];
      if (k?.status !== 'actief' || this.staat.stil[bot]) return;
      this.doe({ type: 'bericht', door: bot, kennismaking, tekst: this.volgendeZin(bot) }, true);
    });
  }

  volgendeZin(bot: GebruikerId): string {
    const lijst = ZINNEN[bot] ?? ZINNEN_ANDER;
    const i = this.zinTeller[bot] ?? 0;
    this.zinTeller[bot] = i + 1;
    return lijst[i % lijst.length]!;
  }

  private later(ms: number, f: () => void) {
    const t = setTimeout(() => {
      this.timers.delete(t);
      f();
    }, ms);
    this.timers.add(t);
  }

  /* ---------- demopaneel ---------- */

  /** Met wie heb jij nu (of net) te maken? */
  tegenpartij(): GebruikerId | undefined {
    const w = this.staat.wereld;
    const k = actieveKennismaking(w, JIJ) ?? laatsteKennismaking(w, JIJ);
    const u = openUitnodiging(w, JIJ);
    const paar = u?.deelnemers ?? k?.deelnemers;
    return paar?.find((d) => d !== JIJ);
  }

  ander(actie: DistributiveOmit<Exclude<Actie, { type: 'tik' }>, 'door'>): boolean {
    const wie = this.tegenpartij();
    if (!wie) return false;
    this.laatsteHartslag[wie] = this.nu();
    return this.doe({ ...actie, door: wie } as Actie);
  }

  zetStil(id: GebruikerId, stil: boolean) {
    this.zet({ stil: { ...this.staat.stil, [id]: stil } });
    if (!stil && this.staat.wereld.aanwezig[id]) {
      this.laatsteHartslag[id] = this.nu();
      this.doe({ type: 'hartslag', door: id });
    }
  }

  /**
   * Tijd vooruit, minuut voor minuut. Wie niet stil is, was er gewoon bij en stuurt elke minuut een hartslag;
   * wie stil is (verbinding weg) wordt na 15 minuten door de motor als afwezig gezien.
   */
  tijdVooruit(ms: number) {
    let w = this.staat.wereld;
    const alle: Gebeurtenis[] = [];
    const begin = this.nu();
    for (let gedaan = 0; gedaan < ms; ) {
      gedaan += Math.min(60_000, ms - gedaan);
      const t = begin + gedaan;
      for (const id of Object.keys(w.aanwezig)) {
        if (this.staat.stil[id]) continue;
        const uit = voerUit(w, { type: 'hartslag', door: id }, t);
        w = uit.wereld;
        alle.push(...uit.gebeurtenissen);
      }
      const uit = voerUit(w, { type: 'tik' }, t);
      w = uit.wereld;
      alle.push(...uit.gebeurtenissen);
    }
    const minuten = Math.round(ms / 60000);
    this.zet({
      wereld: w,
      offset: this.staat.offset + ms,
      logboek: [...this.staat.logboek, `⏩ ${minuten >= 60 ? `${Math.round(minuten / 60)} uur` : `${minuten} min`} vooruit`].slice(-40),
    });
    for (const id of Object.keys(w.aanwezig)) if (!this.staat.stil[id]) this.laatsteHartslag[id] = this.nu();
    this.verwerk(alle);
  }

  zetInstelling(w: Partial<Pick<DemoStaat, 'auto' | 'anderZegtJa' | 'anderWilVervolg' | 'regelsGezien' | 'gestart'>>) {
    this.zet(w);
  }

  sluitMoMelding(id: number) {
    this.zet({ moMeldingen: this.staat.moMeldingen.filter((m) => m.id !== id) });
  }
  sluitToast(id: number) {
    this.zet({ toasts: this.staat.toasts.filter((t) => t.id !== id) });
  }
  sluitFout() {
    this.zet({ fout: undefined });
  }
  afrondingGezien(kennismaking: string) {
    this.zet({ afrondingGezien: [...this.staat.afrondingGezien, kennismaking] });
  }

  reset() {
    this.stop();
    this.laatsteHartslag = {};
    this.zinTeller = {};
    this.staat = beginStaat();
    this.bewaar();
    this.luisteraars.forEach((f) => f());
    this.start();
  }

  /* ---------- opslag (alleen voor deze browsertab) ---------- */

  private bewaar() {
    try {
      sessionStorage.setItem(OPSLAG, JSON.stringify({ ...this.staat, fout: undefined }));
    } catch {
      /* opslag niet beschikbaar: de demo werkt gewoon in het geheugen */
    }
  }

  private laad(): DemoStaat | undefined {
    try {
      const ruw = sessionStorage.getItem(OPSLAG);
      return ruw ? { ...beginStaat(), ...(JSON.parse(ruw) as DemoStaat) } : undefined;
    } catch {
      return undefined;
    }
  }
}

/* ---------- hulpfuncties ---------- */

type DistributiveOmit<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never;

export function laatsteKennismaking(w: Wereld, id: GebruikerId): Kennismaking | undefined {
  return Object.values(w.kennismakingen)
    .filter((k) => k.deelnemers.includes(id))
    .sort((a, b) => b.gestart - a.gestart)[0];
}

function beschrijf(a: Actie): string {
  if (a.type === 'tik') return 'tik';
  const wie = a.door === JIJ ? 'Jij' : a.door;
  switch (a.type) {
    case 'binnenkomen': return `${wie} komt binnen (${a.plek})`;
    case 'antwoorden': return `${wie} zegt ${a.ja ? 'ja' : 'nee'}`;
    case 'bericht': return `${wie}: “${a.tekst.slice(0, 40)}”`;
    case 'roep_mo': return `${wie} roept Mo`;
    case 'score': return `${wie} geeft score ${a.waarde}`;
    case 'kies_vervolg': return `${wie} kiest vervolg: ${a.ja ? 'ja' : 'nee'}`;
    case 'blokkeer': return `${wie} blokkeert ${a.wie}`;
    case 'meld': return `${wie} meldt ${a.wie}`;
    default: return `${wie}: ${a.type.replace('_', ' ')}`;
  }
}

function foutTekst(e: MimicFout): string {
  const teksten: Partial<Record<MimicFout['code'], string>> = {
    niet_binnen: 'Je bent nog niet binnen.',
    al_binnen: 'Je bent al binnen.',
    verkeerde_status: 'Dat kan nu even niet.',
    niet_actief: 'Dit gesprek loopt niet meer.',
    al_gekozen: 'Je hebt al gekozen.',
    termijn_voorbij: 'De tijd om te kiezen is voorbij.',
    lege_tekst: 'Typ eerst een bericht.',
    niet_toegestaan: 'Dat is niet mogelijk.',
  };
  return teksten[e.code] ?? 'Dat lukte niet.';
}
