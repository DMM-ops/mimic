import { describe, expect, it } from 'vitest';
import {
  DEMO_PROFIELEN,
  KOPPELEN_NA_OPENING_MS,
  LAATSTE_RONDE_MS,
  MAX_LIKES_PER_AVOND,
  MimicFout,
  PILOT_AVOND,
  PILOT_MOMENTEN,
  controleerInvarianten,
  drukte,
  gastenlijst,
  leegWereld,
  voerUit,
  type Actie,
  type Gebeurtenis,
  type Profiel,
  type Wereld,
} from '../src';
import { laatIedereenToe, profiel } from './hulp';

const UUR = 3_600_000;
const BEGIN = 10 * UUR;
const EIND = BEGIN + PILOT_AVOND.duurMinuten * 60_000;

/** Een woensdagavond in de kroeg, zoals in de pilot, met instelbaar aantal plaatsen per groep. */
class Avondspel {
  w: Wereld;
  nu = 0;
  laatste: Gebeurtenis[] = [];

  constructor(plaatsen = 20, extra: Profiel[] = []) {
    this.w = leegWereld([...DEMO_PROFIELEN, ...extra]);
    const groepen = PILOT_AVOND.groepen.map((g) => ({ ...g, plaatsen }));
    const { weekdag, beginUur, beginMinuut, duurMinuten, ...karakter } = PILOT_AVOND;
    this.doe({ type: 'plan_avond', avond: { ...karakter, id: 'wo', begin: BEGIN, eind: EIND, groepen } });
    this.w = laatIedereenToe(this.w);
  }

  doe(a: Actie): Gebeurtenis[] {
    const uit = voerUit(this.w, a, this.nu);
    this.w = uit.wereld;
    this.laatste = uit.gebeurtenissen;
    expect(controleerInvarianten(this.w)).toEqual([]);
    return uit.gebeurtenissen;
  }

  naar(tijd: number): Gebeurtenis[] {
    // Wie binnen is, laat elke minuut iets van zich horen.
    const alle: Gebeurtenis[] = [];
    while (this.nu < tijd) {
      this.nu = Math.min(tijd, this.nu + 60_000);
      for (const id of Object.keys(this.w.aanwezig)) alle.push(...this.doe({ type: 'hartslag', door: id }));
      alle.push(...this.doe({ type: 'tik' }));
    }
    return alle;
  }

  meldAan(...ids: string[]) {
    for (const id of ids) this.doe({ type: 'aanmelden', door: id, avond: 'wo' });
  }
  binnen(...ids: string[]) {
    for (const id of ids) {
      this.doe({ type: 'binnenkomen', door: id, avond: 'wo' });
      this.nu += 1000;
    }
  }
  status(id: string) {
    return this.w.aanmeldingen.find((x) => x.gebruiker === id && x.status !== 'afgemeld')?.status;
  }
  uitnodigingVan(id: string) {
    return Object.values(this.w.uitnodigingen).find((u) => u.status === 'open' && u.deelnemers.includes(id));
  }
  uitleg(id: string, g = this.laatste) {
    return g.flatMap((x) => (x.type === 'mo_uitleg' && x.voor.includes(id) ? [x.sleutel] : []));
  }
}

const vrouw = (id: string) => profiel(id, { matchgeslacht: 'vrouw', zoekt: ['man'] });
const man = (id: string) => profiel(id, { matchgeslacht: 'man', zoekt: ['vrouw'] });

describe('aanmelden', () => {
  it('alleen wie bij de doelgroep van de avond past', () => {
    const s = new Avondspel();
    s.meldAan('jij', 'daan');
    expect(s.status('jij')).toBe('aangemeld');
    expect(s.uitleg('daan')).toContain('aangemeld');
    expect(() => s.doe({ type: 'aanmelden', door: 'lotte', avond: 'wo' })).toThrow(MimicFout); // zoekt een vrouw
    expect(() => s.doe({ type: 'aanmelden', door: 'sam', avond: 'wo' })).toThrow(MimicFout);
    expect(() => s.doe({ type: 'aanmelden', door: 'jij', avond: 'wo' })).toThrow(MimicFout); // al aangemeld
  });

  it('vol is wachtlijst; meldt iemand zich af, dan schuift de eerste door', () => {
    const s = new Avondspel(2, [vrouw('fleur'), vrouw('ilse')]);
    s.meldAan('jij', 'noor', 'fleur', 'ilse', 'daan');
    expect(s.status('fleur')).toBe('wachtlijst');
    expect(s.status('ilse')).toBe('wachtlijst');
    expect(s.status('daan')).toBe('aangemeld'); // mannen hebben hun eigen plaatsen
    s.doe({ type: 'afmelden', door: 'noor', avond: 'wo' });
    expect(s.status('fleur')).toBe('aangemeld');
    expect(s.uitleg('fleur')).toEqual(['van_wachtlijst']);
    expect(s.status('ilse')).toBe('wachtlijst');
  });

  it('20 vrouwen en 20 mannen in de pilot', () => {
    const vrouwen = Array.from({ length: 21 }, (_, i) => vrouw(`v${i}`));
    const mannen = Array.from({ length: 21 }, (_, i) => man(`m${i}`));
    const s = new Avondspel(20, [...vrouwen, ...mannen]);
    s.meldAan(...vrouwen.map((p) => p.id), ...mannen.map((p) => p.id));
    expect(drukte(s.w, 'wo')).toMatchObject({ aangemeld: 40, plaatsen: 40 });
    expect(s.status('v20')).toBe('wachtlijst');
    expect(s.status('m20')).toBe('wachtlijst');
  });
});

describe('openingstijden', () => {
  it('binnenkomen kan pas als de kroeg open is; aangemelden krijgen bericht', () => {
    const s = new Avondspel();
    s.meldAan('jij');
    expect(() => s.doe({ type: 'binnenkomen', door: 'jij', avond: 'wo' })).toThrow(MimicFout);
    const g = s.naar(BEGIN);
    expect(g.find((x) => x.type === 'avond_open')?.voor).toEqual(['jij']);
    s.binnen('jij');
    expect(s.w.aanwezig['jij']?.plek).toBe('kroeg');
  });

  it('binnenlopen zonder aanmelding mag als er plek is, maar aangemelden gaan voor', () => {
    const s = new Avondspel(1, [vrouw('fleur')]);
    s.meldAan('jij'); // de enige vrouwenplek
    s.naar(BEGIN);
    expect(() => s.doe({ type: 'binnenkomen', door: 'fleur', avond: 'wo' })).toThrow(MimicFout); // vol, ook al is jij er nog niet
    s.binnen('daan'); // mannenplek nog vrij
    expect(s.uitleg('daan')).toContain('binnengelopen');
    expect(s.w.aanmeldingen.find((x) => x.gebruiker === 'daan')?.binnengelopen).toBe(true);
  });

  it('laatste ronde, en bij sluitingstijd gaat iedereen naar buiten', () => {
    const s = new Avondspel();
    s.meldAan('jij', 'daan');
    s.naar(BEGIN);
    s.binnen('jij', 'daan');
    s.naar(BEGIN + KOPPELEN_NA_OPENING_MS);
    const u = s.uitnodigingVan('jij')!;
    s.doe({ type: 'antwoorden', door: 'jij', uitnodiging: u.id, ja: true });
    s.doe({ type: 'antwoorden', door: 'daan', uitnodiging: u.id, ja: true });
    const k = Object.values(s.w.kennismakingen)[0]!;

    const rond = s.naar(EIND - LAATSTE_RONDE_MS);
    expect(s.uitleg('jij', rond)).toContain('laatste_ronde');

    const dicht = s.naar(EIND);
    expect(s.uitleg('jij', dicht)).toContain('sluitingstijd');
    expect(s.w.kennismakingen[k.id]?.reden).toBe('sluitingstijd');
    expect(Object.keys(s.w.aanwezig)).toEqual([]);
    expect(s.w.avonden['wo']?.gesloten).toBe(true);
    expect(() => s.doe({ type: 'binnenkomen', door: 'jij', avond: 'wo' })).toThrow(MimicFout);

    // Vervolg kiezen kan na sluitingstijd nog.
    s.doe({ type: 'kies_vervolg', door: 'jij', kennismaking: k.id, ja: true });
    const g = s.doe({ type: 'kies_vervolg', door: 'daan', kennismaking: k.id, ja: true });
    expect(g.some((x) => x.type === 'vervolg_gestart')).toBe(true);
  });
});

describe('binnendruppelen', () => {
  it('de eerste minuut na opening stelt Mo niemand voor; daarna gaan wederzijdse likes voor', () => {
    const s = new Avondspel();
    s.meldAan('jij', 'daan', 'youssef');
    s.doe({ type: 'like', door: 'jij', avond: 'wo', wie: 'daan' });
    s.doe({ type: 'like', door: 'daan', avond: 'wo', wie: 'jij' });
    s.naar(BEGIN);
    s.binnen('jij', 'youssef'); // Daan is er nog niet
    expect(s.uitleg('youssef')).toContain('binnendruppelen');
    expect(s.uitnodigingVan('jij')).toBeUndefined();
    s.binnen('daan');
    s.naar(BEGIN + KOPPELEN_NA_OPENING_MS);
    expect(s.uitnodigingVan('jij')?.deelnemers).toContain('daan');
  });

  it('wie later binnenloopt, wordt meteen voorgesteld', () => {
    const s = new Avondspel();
    s.meldAan('jij', 'daan');
    s.naar(BEGIN + KOPPELEN_NA_OPENING_MS + 60_000);
    s.binnen('jij', 'daan');
    expect(s.uitnodigingVan('jij')?.deelnemers).toContain('daan');
  });
});

describe('gastenlijst en likes', () => {
  it('je ziet alleen aangemelde mensen die bij je passen', () => {
    const s = new Avondspel();
    s.meldAan('jij', 'noor', 'daan', 'youssef');
    expect(gastenlijst(s.w, 'wo', 'jij').map((p) => p.id).sort()).toEqual(['daan', 'youssef']);
  });

  it('liken is privé, maximaal 7 per avond, en alleen op de gastenlijst', () => {
    const mannen = Array.from({ length: 8 }, (_, i) => man(`m${i}`));
    const s = new Avondspel(20, mannen);
    s.meldAan('jij', ...mannen.map((p) => p.id));
    for (let i = 0; i < MAX_LIKES_PER_AVOND; i++) {
      expect(s.doe({ type: 'like', door: 'jij', avond: 'wo', wie: `m${i}` })).toEqual([]); // niemand merkt iets
    }
    expect(() => s.doe({ type: 'like', door: 'jij', avond: 'wo', wie: 'm7' })).toThrow(MimicFout);
    s.doe({ type: 'unlike', door: 'jij', avond: 'wo', wie: 'm0' });
    s.doe({ type: 'like', door: 'jij', avond: 'wo', wie: 'm7' });
    expect(() => s.doe({ type: 'like', door: 'jij', avond: 'wo', wie: 'noor' })).toThrow(MimicFout); // niet op jouw lijst
  });

  it('wederzijdse likes gaan voor, ook boven wie het langst wacht', () => {
    const s = new Avondspel();
    s.meldAan('jij', 'daan', 'youssef', 'bram');
    s.doe({ type: 'like', door: 'jij', avond: 'wo', wie: 'bram' });
    s.doe({ type: 'like', door: 'bram', avond: 'wo', wie: 'jij' });
    s.naar(BEGIN);
    s.binnen('daan', 'youssef', 'bram', 'jij');
    s.naar(BEGIN + KOPPELEN_NA_OPENING_MS);
    expect(s.uitnodigingVan('jij')?.deelnemers).toContain('bram');
  });

  it('een eenzijdige like gaat voor op geen like', () => {
    const s = new Avondspel();
    s.meldAan('jij', 'daan', 'youssef');
    s.doe({ type: 'like', door: 'youssef', avond: 'wo', wie: 'jij' });
    s.naar(BEGIN);
    s.binnen('daan', 'youssef', 'jij');
    s.naar(BEGIN + KOPPELEN_NA_OPENING_MS);
    expect(s.uitnodigingVan('jij')?.deelnemers).toContain('youssef');
  });

  it('zonder likes: wie het langst wacht', () => {
    const s = new Avondspel();
    s.meldAan('jij', 'daan', 'youssef');
    s.naar(BEGIN);
    s.binnen('daan', 'youssef', 'jij');
    s.naar(BEGIN + KOPPELEN_NA_OPENING_MS);
    expect(s.uitnodigingVan('jij')?.deelnemers).toContain('daan');
  });
});

describe('pilotmomenten per plek', () => {
  it('kroeg, koffie en festival zijn plannen als avond met 20 + 20 plaatsen', () => {
    for (const [plek, m] of Object.entries(PILOT_MOMENTEN)) {
      const { weekdag, beginUur, beginMinuut, duurMinuten, ...karakter } = m;
      const begin = 10 * 86_400_000;
      const { wereld } = voerUit(leegWereld(DEMO_PROFIELEN), { type: 'plan_avond', avond: { ...karakter, id: plek, begin, eind: begin + duurMinuten * 60_000 } }, 0);
      const av = wereld.avonden[plek]!;
      expect(av.plek).toBe(plek);
      expect(av.groepen.reduce((n, g) => n + g.plaatsen, 0)).toBe(40);
      expect(duurMinuten).toBeGreaterThan(LAATSTE_RONDE_MS / 60_000);
    }
    expect(new Set(Object.values(PILOT_MOMENTEN).map((m) => m.weekdag)).size).toBe(3);
  });
});
