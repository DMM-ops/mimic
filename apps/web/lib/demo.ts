import {
  DEMO_PROFIELEN,
  MimicFout,
  actieveKennismaking,
  gastenlijst,
  pastNietBijAvond,
  leegWereld,
  openAvond,
  openUitnodiging,
  volgendeAvond,
  voerUit,
  type Avond,
  type Plek,
  type Actie,
  type Gebeurtenis,
  type GebruikerId,
  type Kennismaking,
  type MoUitleg,
  type Wereld,
} from '@mimic/motor';
import { pilotAvonden } from './agenda';
import { PLEKKEN } from './plekken';
import { DEMO_GASTEN } from './demo-gasten';

/**
 * Demo-laag voor het webprototype. Draait de motor in de browser en speelt de andere gebruikers.
 * Bevat GEEN spelregels: alle beslissingen komen uit @mimic/motor. Hier zit alleen simulatie
 * (klok, hartslag, fictieve gebruikers die reageren) en wat de interface moet onthouden.
 */

export const WEB_VERSIE = 'web-5dec-J';
/**
 * Wie speel je in de demo? Standaard Sanne ('jij'). Alleen de beheerder wisselt dit in het demopaneel.
 * Een live binding: alle schermen lezen altijd de huidige waarde.
 */
export let JIJ: GebruikerId = 'jij';
export const SPEELBAAR: { id: GebruikerId; label: string }[] = [
  { id: 'jij', label: 'Sanne (vrouw, zoekt een man)' },
  { id: 'daan', label: 'Daan (man, zoekt een vrouw)' },
];

const HARTSLAG_MS = 20_000;
const OPSLAG = 'mimic-demo-v3';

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
ZINNEN.noor = ['Hoi! Noor hier. Ik verzamel slechte woordgrappen, dus wees gewaarschuwd.', 'Wat brengt jou vandaag hierheen?', 'Haha, die ga ik onthouden.'];
ZINNEN.fleur = ['Hey! Fleur. Zullen we meteen beginnen met de belangrijke vraag: favoriete ABBA-nummer?', 'Goed antwoord. Wat doe jij als je niet in de kroeg zit?'];
ZINNEN.yara = ['Hoi! Ik ben Yara. Ik heb vandaag brood gebakken voor de hele straat, dus ik ben moe maar blij.', 'Bak jij ook weleens iets?'];
ZINNEN.jij = ['Hoi! Sanne hier. Ik heb ooit een week in een vuurtoren gewoond, vraag maar.', 'En jij, wat is jouw verhaal?'];
const ZINNEN_ANDER = ['Leuk je te spreken!', 'Vertel eens meer.', 'Haha, herkenbaar.', 'Wat brengt jou hier vandaag?'];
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
  /** Demo: laat Kong je de volgende keer afwijzen. */
  kongWijstAf: boolean;
  anderWilVervolg: boolean;
  /** Wie je speelt in de demo. */
  ik: GebruikerId;
  /** Voorbij het beginscherm. */
  gestart: boolean;
  /** De plek waarvan je de agenda bekijkt. */
  gekozenPlek?: Plek;
  /** Je tikte op "Top, zet me op de gastenlijst!" maar Kong moet je profiel nog checken. */
  naarDeur?: boolean;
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
/** Deze gasten melden zich niet aan en lopen later zelf binnen. */
const LOOPT_BINNEN = ['bram', 'koen'];
/** Wie jou al liket (privé; jij ziet dit niet). Hangt af van wie je speelt. */
function fans(w: Wereld): GebruikerId[] {
  return w.profielen[JIJ]?.matchgeslacht === 'man' ? ['noor', 'fleur', 'yara'] : ['daan', 'thomas', 'ruben'];
}
const OP_AFRONDINGSSCHERM: MoUitleg[] = ['afronden_kies_vervolg', 'geen_vervolg', 'eerst_vervolg_afronden', 'vervolg_verlopen', 'sluitingstijd'];
/** Dit zegt het scherm zelf al; geen los wolkje nodig. */
const NIET_ALS_WOLKJE: MoUitleg[] = ['binnendruppelen', 'avond_open', 'toelating_aangevraagd', 'herinnering_dag', 'herinnering_kwartier'];

function beginStaat(ik: GebruikerId = 'jij'): DemoStaat {
  return {
    ik,
    wereld: leegWereld([...DEMO_PROFIELEN, ...DEMO_GASTEN]),
    offset: 0,
    stil: {},
    auto: true,
    anderZegtJa: true,
    kongWijstAf: false,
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
    JIJ = this.staat.ik ?? 'jij';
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
    this.planAgenda();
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

  /**
   * Plant de komende pilotavonden en vult de gastenlijst met fictieve gasten.
   * Een paar gasten liken jou al, zodat je kunt zien hoe wederzijdse likes voorgaan.
   */
  private planAgenda() {
    // Kong heeft de fictieve gasten al toegelaten; jij vraagt het zelf aan.
    for (const id of Object.keys(this.staat.wereld.profielen)) {
      if (id !== JIJ && !this.staat.wereld.toelating[id]) this.doe({ type: 'beoordeel', gebruiker: id, goedgekeurd: true }, true);
    }
    for (const avond of pilotAvonden(this.nu())) {
      if (this.staat.wereld.avonden[avond.id]) continue;
      this.doe({ type: 'plan_avond', avond }, true);
      const av = this.staat.wereld.avonden[avond.id]!;
      const gasten = Object.values(this.staat.wereld.profielen).filter(
        (p) => p.id !== JIJ && !LOOPT_BINNEN.includes(p.id) && !pastNietBijAvond(av, p),
      );
      for (const p of gasten) this.doe({ type: 'aanmelden', door: p.id, avond: av.id }, true);
      // Gasten liken elkaar ook een beetje.
      // Wie jou al liket, laat de rest met rust: zo blijft het verhaal van de demo duidelijk.
      const jouwFans = fans(this.staat.wereld);
      for (const p of gasten.filter((x) => !jouwFans.includes(x.id))) {
        const lijst = gastenlijst(this.staat.wereld, av.id, p.id).filter((x) => x.id !== JIJ && !jouwFans.includes(x.id));
        for (const x of lijst.slice(p.id.length % 3, (p.id.length % 3) + 2)) this.doe({ type: 'like', door: p.id, avond: av.id, wie: x.id }, true);
      }
    }
  }

  /** De avond die voor deze plek nu telt: open, of anders de eerstvolgende. */
  avondVoor(plek: Plek): Avond | undefined {
    return openAvond(this.staat.wereld, plek, this.nu()) ?? volgendeAvond(this.staat.wereld, plek, this.nu());
  }

  /** Demo: zet de klok op een tijdstip (bijv. openingstijd). */
  springNaar(tijd: number) {
    const sprong = tijd - this.nu();
    if (sprong <= 0) return;
    if (Object.keys(this.staat.wereld.aanwezig).length === 0) {
      this.zet({ offset: this.staat.offset + sprong, logboek: [...this.staat.logboek, '⏩ klok verzet'].slice(-40) });
      this.doe({ type: 'tik' });
    } else {
      this.tijdVooruit(sprong);
    }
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
    // Zodra jij op de gastenlijst staat, liken een paar gasten jou (privé; jij ziet dat niet).
    if (gelukt && actie.type === 'aanmelden') {
      for (const door of fans(this.staat.wereld)) this.doe({ type: 'like', door, avond: actie.avond, wie: JIJ }, true);
    }
    return gelukt;
  }

  /** Demopaneel: laat iemand binnenkomen of vertrekken. */
  laatBinnenkomen(id: GebruikerId) {
    const plek = this.staat.wereld.aanwezig[JIJ]?.plek ?? this.staat.gekozenPlek ?? 'kroeg';
    const av = openAvond(this.staat.wereld, plek, this.nu());
    if (!av) {
      this.zet({ fout: `${PLEKKEN[plek].is} nog dicht. Zet eerst de klok op openingstijd.` });
      return;
    }
    this.laatsteHartslag[id] = this.nu();
    this.doe({ type: 'binnenkomen', door: id, avond: av.id });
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
          if (!dubbel && !al && !NIET_ALS_WOLKJE.includes(g.sleutel) && !(EENMALIG.includes(g.sleutel) && eenmalig.includes(g.sleutel))) {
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
        if (g.type === 'toelating' && g.status === 'in_beoordeling') {
          // Demo: de redactie (Kong) beoordeelt binnen een paar seconden.
          this.later(2500, () => {
            if (this.staat.wereld.toelating[JIJ]?.status === 'in_beoordeling') {
              this.doe({ type: 'beoordeel', gebruiker: JIJ, goedgekeurd: !this.staat.kongWijstAf, ...(this.staat.kongWijstAf ? { reden: 'Je foto is niet herkenbaar genoeg. Kies een recente foto waarop je gezicht goed te zien is.' } : {}) }, true);
            }
          });
        }
        if (g.type === 'toelating' && g.status === 'goedgekeurd' && s.naarDeur && s.gekozenPlek) {
          // Kong keurde je goed: je komt meteen op de gastenlijst waarvoor je kwam.
          const plek = s.gekozenPlek;
          this.later(1200, () => {
            const av = this.avondVoor(plek);
            this.zet({ naarDeur: false });
            if (av) this.jij({ type: 'aanmelden', avond: av.id });
          });
        }
        if (g.type === 'avond_open') {
          const plek = s.wereld.avonden[g.avond]?.plek ?? 'kroeg';
          toasts = [...toasts, { id: ++teller, tekst: `${PLEKKEN[plek].is} open! Kom binnen.` }];
        }
        if (g.type === 'herinnering') {
          const av = s.wereld.avonden[g.avond];
          const tijd = av ? new Date(av.begin).toLocaleTimeString('nl-NL', { hour: '2-digit', minute: '2-digit' }) : '';
          toasts = [
            ...toasts,
            { id: ++teller, tekst: g.soort === 'dag_ervoor' ? `Mimic: morgen om ${tijd} ${PLEKKEN[av?.plek ?? 'kroeg'].gaatOpen.charAt(0).toLowerCase()}${PLEKKEN[av?.plek ?? 'kroeg'].gaatOpen.slice(1)} open. Check je even in bij Kong?` : `Mimic: over een kwartier gaat de deur open.` },
          ];
        }
        if (g.type === 'vervolg_beeindigd') {
          toasts = [...toasts, { id: ++teller, tekst: 'Een vervolgcontact is afgerond.' }];
        }
      }
      if (this.staat.auto) this.laatAnderenReageren(g);
    }
    this.zet({ moMeldingen, eenmaligGezien: eenmalig, toasts, bedanktVan: bedankt, moAnimatie, teller });
    if (gebeurtenissen.some((g) => g.type === 'avond_dicht')) this.later(500, () => this.planAgenda());
  }

  /** Fictieve gebruikers reageren vanzelf, zodat je de demo alleen kunt doorlopen. */
  private laatAnderenReageren(g: Gebeurtenis) {
    const bots = g.voor.filter((id) => id !== JIJ);
    for (const bot of bots) {
      switch (g.type) {
        case 'avond_open':
          // Wie zich aanmeldde, komt binnen druppelen.
          this.later(800 + Math.random() * 7000, () => {
            const av = this.staat.wereld.avonden[g.avond];
            if (!av || av.gesloten || this.staat.wereld.aanwezig[bot] || this.staat.stil[bot]) return;
            this.laatsteHartslag[bot] = this.nu();
            this.doe({ type: 'binnenkomen', door: bot, avond: av.id }, true);
          });
          break;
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

  zetInstelling(w: Partial<Pick<DemoStaat, 'auto' | 'anderZegtJa' | 'anderWilVervolg' | 'regelsGezien' | 'gestart' | 'gekozenPlek' | 'kongWijstAf' | 'naarDeur'>>) {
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

  /** Opnieuw beginnen, eventueel als iemand anders (alleen voor de beheerder, via het demopaneel). */
  reset(ik: GebruikerId = this.staat.ik ?? 'jij') {
    this.stop();
    this.laatsteHartslag = {};
    this.zinTeller = {};
    JIJ = ik;
    this.staat = { ...beginStaat(ik), gestart: true, regelsGezien: true };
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
  if (a.type === 'tik' || a.type === 'plan_avond') return a.type;
  if (a.type === 'beoordeel') return `Kong ${a.goedgekeurd ? 'laat' : 'weigert'} ${a.gebruiker === JIJ ? 'jou' : a.gebruiker}${a.goedgekeurd ? ' toe' : ''}`;
  const wie = a.door === JIJ ? 'Jij' : a.door;
  switch (a.type) {
    case 'binnenkomen': return `${wie} komt binnen`;
    case 'aanmelden': return `${wie} meldt zich aan`;
    case 'afmelden': return `${wie} meldt zich af`;
    case 'vraag_toelating': return `${wie} vraagt toelating`;
    case 'bevestigen': return `${wie}: ${a.komt ? 'ik kom' : 'toch niet'}`;
    case 'like': return `${wie} liket ${a.wie === JIJ ? 'jou' : a.wie}`;
    case 'unlike': return `${wie} haalt like weg`;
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
    gesloten: 'Het is nu dicht.',
    vol: 'Het is vol. Zet jezelf op de wachtlijst.',
    past_niet: 'Deze avond is voor een andere doelgroep.',
    niet_aangemeld: 'Meld je eerst aan.',
    al_aangemeld: 'Je bent al aangemeld.',
    max_likes: 'Je hebt al 7 likes. Haal er eerst een weg.',
    niet_toegelaten: 'Kong moet je profiel eerst goedkeuren.',
    profiel_onvolledig: 'Je profiel is nog niet compleet.',
  };
  if (e.code === 'past_niet') {
    const reden: Record<string, string> = {
      afstand: 'Deze avond is voor mensen die binnen 20 km wonen.',
      leeftijd: 'Deze avond is voor een andere leeftijd.',
      doelgroep: 'Deze avond is voor een andere doelgroep.',
    };
    return reden[e.message] ?? 'Deze avond past niet bij je profiel.';
  }
  return teksten[e.code] ?? 'Dat lukte niet.';
}
