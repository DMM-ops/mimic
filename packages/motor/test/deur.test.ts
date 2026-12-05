import { describe, expect, it } from 'vitest';
import {
  DEMO_PROFIELEN,
  HERINNERING_DAG_MS,
  HERINNERING_KWARTIER_MS,
  MimicFout,
  PILOT_AVOND,
  UITLEG_SPREKER,
  controleerInvarianten,
  leegWereld,
  voerUit,
  type Actie,
  type Gebeurtenis,
  type Profiel,
  type Wereld,
} from '../src';
import { profiel } from './hulp';

const UUR = 3_600_000;
const { weekdag, beginUur, beginMinuut, duurMinuten, ...KARAKTER } = PILOT_AVOND;

class Deurspel {
  w: Wereld;
  nu = 0;
  laatste: Gebeurtenis[] = [];
  constructor(extra: Profiel[] = []) {
    this.w = leegWereld([...DEMO_PROFIELEN, ...extra]);
  }
  doe(a: Actie): Gebeurtenis[] {
    const uit = voerUit(this.w, a, this.nu);
    this.w = uit.wereld;
    this.laatste = uit.gebeurtenissen;
    expect(controleerInvarianten(this.w)).toEqual([]);
    return uit.gebeurtenissen;
  }
  plan(id: string, begin: number, plaatsen = 20) {
    const groepen = PILOT_AVOND.groepen.map((g) => ({ ...g, plaatsen }));
    this.doe({ type: 'plan_avond', avond: { ...KARAKTER, id, begin, eind: begin + duurMinuten * 60_000, groepen } });
  }
  toelaten(...ids: string[]) {
    for (const id of ids) this.doe({ type: 'beoordeel', gebruiker: id, goedgekeurd: true });
  }
  naar(t: number): Gebeurtenis[] {
    const alle: Gebeurtenis[] = [];
    while (this.nu < t) {
      this.nu = Math.min(t, this.nu + 5 * 60_000);
      for (const id of Object.keys(this.w.aanwezig)) alle.push(...this.doe({ type: 'hartslag', door: id }));
      alle.push(...this.doe({ type: 'tik' }));
    }
    return alle;
  }
  uitleg(id: string, g = this.laatste) {
    return g.flatMap((x) => (x.type === 'mo_uitleg' && x.voor.includes(id) ? [x.sleutel] : []));
  }
  aanm(avond: string, id: string) {
    return this.w.aanmeldingen.find((x) => x.avond === avond && x.gebruiker === id && x.status !== 'afgemeld');
  }
}

describe('Kong: toelating', () => {
  it('zonder toelating geen aanmelding en niet naar binnen', () => {
    const s = new Deurspel();
    s.plan('wo', 10 * UUR);
    expect(() => s.doe({ type: 'aanmelden', door: 'jij', avond: 'wo' })).toThrow(/niet_toegelaten/);
  });

  it('aanvragen, beoordelen, en dan aanmelden', () => {
    const s = new Deurspel();
    s.plan('wo', 10 * UUR);
    s.doe({ type: 'vraag_toelating', door: 'jij' });
    expect(s.w.toelating['jij']?.status).toBe('in_beoordeling');
    expect(s.uitleg('jij')).toEqual(['toelating_aangevraagd']);
    s.doe({ type: 'beoordeel', gebruiker: 'jij', goedgekeurd: true });
    expect(s.uitleg('jij')).toEqual(['toegelaten']);
    s.doe({ type: 'aanmelden', door: 'jij', avond: 'wo' });
    expect(s.aanm('wo', 'jij')?.status).toBe('aangemeld');
  });

  it('een onvolledig profiel kan geen toelating vragen (geen foto of geen haakje)', () => {
    const s = new Deurspel([profiel('zonderfoto', { fotoUrl: '' }), profiel('zonderhaakje', { haakjes: [] })]);
    expect(() => s.doe({ type: 'vraag_toelating', door: 'zonderfoto' })).toThrow(/foto/);
    expect(() => s.doe({ type: 'vraag_toelating', door: 'zonderhaakje' })).toThrow(/haakje/);
  });

  it('afwijzen gebeurt met een uitlegbare reden en schrapt komende aanmeldingen', () => {
    const s = new Deurspel();
    s.plan('wo', 10 * UUR);
    s.toelaten('jij');
    s.doe({ type: 'aanmelden', door: 'jij', avond: 'wo' });
    s.doe({ type: 'beoordeel', gebruiker: 'jij', goedgekeurd: false, reden: 'Geen herkenbare foto' });
    expect(s.w.toelating['jij']).toMatchObject({ status: 'afgewezen', reden: 'Geen herkenbare foto' });
    expect(s.aanm('wo', 'jij')).toBeUndefined();
    expect(s.uitleg('jij')).toContain('niet_toegelaten');
  });

  it('Kong spreekt over de deur, Mo over binnen', () => {
    expect(UITLEG_SPREKER.toegelaten).toBe('kong');
    expect(UITLEG_SPREKER.avond_open).toBe('kong');
    expect(UITLEG_SPREKER.een_tegelijk).toBe('mo');
  });
});

describe('karakter van de avond', () => {
  it('alleen binnen 20 km van de stad en binnen de leeftijdsband', () => {
    const ver = profiel('ver', { matchgeslacht: 'man', zoekt: ['vrouw'], regio: { lat: 52.37, lon: 4.9 } }); // Amsterdam
    const jong = profiel('jong', { matchgeslacht: 'man', zoekt: ['vrouw'], leeftijd: 22, leeftijdMin: 20 });
    const s = new Deurspel([ver, jong]);
    s.plan('wo', 10 * UUR);
    s.toelaten('ver', 'jong', 'daan');
    expect(() => s.doe({ type: 'aanmelden', door: 'ver', avond: 'wo' })).toThrow(/afstand/);
    expect(() => s.doe({ type: 'aanmelden', door: 'jong', avond: 'wo' })).toThrow(/leeftijd/);
    s.doe({ type: 'aanmelden', door: 'daan', avond: 'wo' });
  });

  it('twee steden tegelijk open: je ontmoet alleen mensen van je eigen avond', () => {
    const amsterdammer = profiel('adam', { matchgeslacht: 'man', zoekt: ['vrouw'], regio: { lat: 52.37, lon: 4.9 } });
    const amsterdamse = profiel('ada', { matchgeslacht: 'vrouw', zoekt: ['man'], regio: { lat: 52.37, lon: 4.9 }, maxAfstandKm: 100 });
    const s = new Deurspel([amsterdammer, amsterdamse]);
    s.plan('wo', 10 * UUR);
    const groepen = PILOT_AVOND.groepen;
    s.doe({ type: 'plan_avond', avond: { ...KARAKTER, id: 'wo-adam', stad: 'Amsterdam', middelpunt: { lat: 52.37, lon: 4.9 }, begin: 10 * UUR, eind: 10 * UUR + duurMinuten * 60_000, groepen } });
    s.toelaten('jij', 'adam', 'ada');
    s.doe({ type: 'aanmelden', door: 'jij', avond: 'wo' });
    s.doe({ type: 'aanmelden', door: 'adam', avond: 'wo-adam' });
    s.doe({ type: 'aanmelden', door: 'ada', avond: 'wo-adam' });
    s.naar(10 * UUR + 2 * 60_000);
    s.doe({ type: 'binnenkomen', door: 'jij', avond: 'wo' });
    s.doe({ type: 'binnenkomen', door: 'adam', avond: 'wo-adam' });
    s.doe({ type: 'binnenkomen', door: 'ada', avond: 'wo-adam' });
    const u = Object.values(s.w.uitnodigingen).find((x) => x.status === 'open');
    expect(u?.deelnemers.sort()).toEqual(['ada', 'adam']);
  });
});

describe('herinneringen en bevestigen', () => {
  it('de dag ervoor en een kwartier ervoor krijgt wie aangemeld is een seintje', () => {
    const s = new Deurspel();
    const begin = 48 * UUR;
    s.plan('wo', begin);
    s.toelaten('jij', 'noor');
    s.doe({ type: 'aanmelden', door: 'jij', avond: 'wo' });
    const dag = s.naar(begin - HERINNERING_DAG_MS);
    expect(dag.find((g) => g.type === 'herinnering')).toMatchObject({ voor: ['jij'], soort: 'dag_ervoor' });
    expect(s.uitleg('jij', dag)).toContain('herinnering_dag');
    const kwartier = s.naar(begin - HERINNERING_KWARTIER_MS);
    expect(kwartier.find((g) => g.type === 'herinnering')).toMatchObject({ voor: ['jij'], soort: 'kwartier_ervoor' });
    const open = s.naar(begin);
    expect(open.find((g) => g.type === 'avond_open')?.voor).toEqual(['jij']);
  });

  it('bevestigen kan vanaf de dag ervoor; "Toch niet" geeft je plek aan de wachtlijst', () => {
    const vrouwen = ['fleur', 'ilse'].map((id) => profiel(id, { matchgeslacht: 'vrouw', zoekt: ['man'] }));
    const s = new Deurspel(vrouwen);
    const begin = 48 * UUR;
    s.plan('wo', begin, 1);
    s.toelaten('jij', 'fleur', 'ilse');
    s.doe({ type: 'aanmelden', door: 'jij', avond: 'wo' });
    s.doe({ type: 'aanmelden', door: 'fleur', avond: 'wo' });
    expect(s.aanm('wo', 'fleur')?.status).toBe('wachtlijst');
    expect(() => s.doe({ type: 'bevestigen', door: 'jij', avond: 'wo', komt: true })).toThrow(MimicFout); // te vroeg
    s.naar(begin - HERINNERING_DAG_MS);
    s.doe({ type: 'bevestigen', door: 'jij', avond: 'wo', komt: false });
    expect(s.aanm('wo', 'jij')).toBeUndefined();
    expect(s.aanm('wo', 'fleur')?.status).toBe('aangemeld');
    s.doe({ type: 'bevestigen', door: 'fleur', avond: 'wo', komt: true });
    expect(s.aanm('wo', 'fleur')?.bevestigd).toBe(true);
    expect(s.uitleg('fleur')).toEqual(['bevestigd']);
  });

  it('wie twee keer niet kwam zonder af te zeggen, staat achteraan op de wachtlijst', () => {
    const vrouwen = ['fleur', 'ilse'].map((id) => profiel(id, { matchgeslacht: 'vrouw', zoekt: ['man'] }));
    const s = new Deurspel(vrouwen);
    s.toelaten('jij', 'fleur', 'ilse', 'noor');
    // Twee avonden waarop Fleur zich aanmeldt en niet komt.
    for (const [id, begin] of [['a1', 10 * UUR], ['a2', 40 * UUR]] as const) {
      s.plan(id, begin);
      s.doe({ type: 'aanmelden', door: 'fleur', avond: id });
      s.naar(begin + duurMinuten * 60_000);
    }
    expect(s.w.aanmeldingen.filter((x) => x.gebruiker === 'fleur' && x.nietGekomen)).toHaveLength(2);
    // Derde avond met één plek: Fleur meldt zich eerst aan voor de wachtlijst, Ilse later.
    s.plan('a3', 100 * UUR, 1);
    s.doe({ type: 'aanmelden', door: 'jij', avond: 'a3' });
    s.doe({ type: 'aanmelden', door: 'fleur', avond: 'a3' });
    s.nu += 1000;
    s.doe({ type: 'aanmelden', door: 'ilse', avond: 'a3' });
    s.doe({ type: 'afmelden', door: 'jij', avond: 'a3' });
    expect(s.aanm('a3', 'ilse')?.status).toBe('aangemeld');
    expect(s.aanm('a3', 'fleur')?.status).toBe('wachtlijst');
  });
});
