import { describe, expect, it } from 'vitest';
import {
  AFWEZIG_NA_MS,
  MimicFout,
  UITNODIGING_GELDIG_MS,
  VERVOLG_KEUZE_TERMIJN_MS,
  DEMO_PROFIELEN,
  controleerInvarianten,
  drukte,
  leegWereld,
  pastWederzijds,
  voerUit,
} from '../src';
import { OPEN_AVOND, Spel, laatIedereenToe, profiel } from './hulp';

const p = (id: string) => DEMO_PROFIELEN.find((x) => x.id === id)!;

describe('matching', () => {
  it('stelt alleen voor als de harde voorkeuren wederzijds passen', () => {
    expect(pastWederzijds(p('jij'), p('daan'))).toBe(true);
    expect(pastWederzijds(p('jij'), p('noor'))).toBe(false); // zoeken allebei een man
    expect(pastWederzijds(p('lotte'), p('eva'))).toBe(true);
    expect(pastWederzijds(p('jij'), { ...p('daan'), leeftijd: 45 })).toBe(false); // buiten leeftijd
  });
});

describe('wachtstatus en voorstellen', () => {
  it('meldt eerlijk dat er niemand beschikbaar is, maar één keer', () => {
    const s = new Spel();
    s.binnen('jij');
    expect(s.status('jij')).toBe('beschikbaar');
    expect(s.uitlegVoor('jij', s.alle)).toContain('niemand_beschikbaar');
    s.wacht(10_000);
    expect(s.uitlegVoor('jij')).not.toContain('niemand_beschikbaar');
  });

  it('nodigt twee passende mensen uit zodra ze allebei binnen zijn', () => {
    const s = new Spel();
    s.binnen('jij', 'daan');
    expect(s.status('jij')).toBe('uitgenodigd');
    expect(s.status('daan')).toBe('uitgenodigd');
    expect(s.openUitnodigingVoor('jij')?.deelnemers).toEqual(['jij', 'daan']);
  });

  it('geeft bij meerdere kandidaten voorrang aan de langste wachttijd', () => {
    const s = new Spel();
    s.binnen('youssef', 'daan', 'jij'); // youssef wacht het langst
    expect(s.openUitnodigingVoor('jij')?.deelnemers).toContain('youssef');
    expect(s.status('daan')).toBe('beschikbaar');
  });
});

describe('dubbele ja', () => {
  it('opent de kennismaking pas na twee keer ja', () => {
    const s = new Spel();
    s.binnen('jij', 'daan');
    const u = s.openUitnodigingVoor('jij')!;
    s.doe({ type: 'antwoorden', door: 'jij', uitnodiging: u.id, ja: true });
    expect(s.actiefGesprekVoor('jij')).toBeUndefined();
    s.doe({ type: 'antwoorden', door: 'daan', uitnodiging: u.id, ja: true });
    expect(s.actiefGesprekVoor('jij')?.deelnemers).toEqual(['jij', 'daan']);
    expect(s.status('jij')).toBe('in_gesprek');
  });

  it('dubbel antwoorden kan niet', () => {
    const s = new Spel();
    s.binnen('jij', 'daan');
    const u = s.openUitnodigingVoor('jij')!;
    s.doe({ type: 'antwoorden', door: 'jij', uitnodiging: u.id, ja: true });
    expect(() => s.doe({ type: 'antwoorden', door: 'jij', uitnodiging: u.id, ja: false })).toThrow(MimicFout);
  });
});

describe('geen match', () => {
  it('een nee vraagt geen uitleg en hetzelfde paar komt niet direct terug', () => {
    const s = new Spel();
    s.binnen('jij', 'daan');
    const u = s.openUitnodigingVoor('jij')!;
    s.doe({ type: 'antwoorden', door: 'daan', uitnodiging: u.id, ja: false });
    expect(s.uitlegVoor('jij')).toContain('afgewezen');
    expect(s.uitlegVoor('daan')).not.toContain('afgewezen');
    expect(s.status('jij')).toBe('beschikbaar');
    expect(s.openUitnodigingVoor('jij')).toBeUndefined(); // afkoeling
  });

  it('wie wel nee zei, krijgt meteen iemand anders als die er is', () => {
    const s = new Spel();
    s.binnen('jij', 'daan', 'youssef');
    const u = s.openUitnodigingVoor('jij')!;
    s.doe({ type: 'antwoorden', door: 'jij', uitnodiging: u.id, ja: false });
    expect(s.openUitnodigingVoor('jij')?.deelnemers).toContain('youssef');
  });
});

describe('verlopen uitnodiging', () => {
  it('na 2 minuten: wie ja zei blijft beschikbaar, wie niet reageerde gaat op pauze', () => {
    const s = new Spel();
    s.binnen('jij', 'daan');
    const u = s.openUitnodigingVoor('jij')!;
    s.doe({ type: 'antwoorden', door: 'jij', uitnodiging: u.id, ja: true });
    s.wacht(UITNODIGING_GELDIG_MS);
    expect(s.wereld.uitnodigingen[u.id]?.status).toBe('verlopen');
    expect(s.status('jij')).toBe('beschikbaar');
    expect(s.status('daan')).toBe('gepauzeerd');
    expect(s.uitlegVoor('jij')).toContain('uitnodiging_verlopen');
    expect(s.uitlegVoor('daan')).toContain('niet_beantwoord');
  });
});

describe('één kennismaking tegelijk', () => {
  it('wie in gesprek is, krijgt geen nieuwe voorstellen', () => {
    const s = new Spel();
    s.binnen('jij', 'daan');
    s.ontmoet('jij', 'daan');
    s.binnen('youssef', 'bram');
    expect(s.status('jij')).toBe('in_gesprek');
    expect(s.openUitnodigingVoor('youssef')).toBeUndefined();
    expect(s.openUitnodigingVoor('bram')).toBeUndefined();
  });

  it('pauzeren of hervatten kan niet midden in een gesprek', () => {
    const s = new Spel();
    s.binnen('jij', 'daan');
    s.ontmoet('jij', 'daan');
    expect(() => s.doe({ type: 'pauzeren', door: 'jij' })).toThrow(MimicFout);
  });
});

describe('Mo', () => {
  it('schuift aan met een echt haakje, loopt weg als beiden reageren, maximaal twee keer', () => {
    const s = new Spel();
    s.binnen('jij', 'daan');
    const k = s.ontmoet('jij', 'daan');

    const g1 = s.doe({ type: 'roep_mo', door: 'daan', kennismaking: k });
    const aan = g1.find((g) => g.type === 'mo_schuift_aan');
    expect(aan?.voor).toEqual(['jij', 'daan']); // neutraal: beiden zien het, niet wie riep
    expect(aan && 'bericht' in aan ? aan.bericht.tekst : '').toContain('vuurtoren');

    expect(s.doe({ type: 'roep_mo', door: 'jij', kennismaking: k }).some((g) => g.type === 'mo_schuift_aan')).toBe(false);

    s.doe({ type: 'bericht', door: 'jij', kennismaking: k, tekst: 'Echt waar!' });
    const weg = s.doe({ type: 'bericht', door: 'daan', kennismaking: k, tekst: 'Vertel!' });
    expect(weg.some((g) => g.type === 'mo_loopt_weg')).toBe(true);

    const g2 = s.doe({ type: 'roep_mo', door: 'jij', kennismaking: k });
    const tweede = g2.find((g) => g.type === 'mo_schuift_aan');
    expect(tweede && 'bericht' in tweede ? tweede.bericht.tekst : '').toContain('Oudegracht');

    s.doe({ type: 'bericht', door: 'jij', kennismaking: k, tekst: 'a' });
    s.doe({ type: 'bericht', door: 'daan', kennismaking: k, tekst: 'b' });
    s.doe({ type: 'roep_mo', door: 'jij', kennismaking: k });
    expect(s.uitlegVoor('jij')).toContain('mo_op');
    expect(s.wereld.kennismakingen[k]?.moBeurten).toBe(2);
  });
});

describe('gespreksscore', () => {
  it('is privé en laat Mo invliegen onder de drie', () => {
    const s = new Spel();
    s.binnen('jij', 'daan');
    const k = s.ontmoet('jij', 'daan');

    const hoog = s.doe({ type: 'score', door: 'jij', kennismaking: k, waarde: 4 });
    expect(hoog).toEqual([]); // de ander merkt niets

    const laag = s.doe({ type: 'score', door: 'jij', kennismaking: k, waarde: 2 });
    expect(laag.map((g) => g.type)).toEqual(['mo_schuift_aan']);
    expect(s.wereld.kennismakingen[k]?.scores).toEqual({ jij: 2 });
  });

  it('weigert scores buiten 1 t/m 5', () => {
    const s = new Spel();
    s.binnen('jij', 'daan');
    const k = s.ontmoet('jij', 'daan');
    expect(() => s.doe({ type: 'score', door: 'jij', kennismaking: k, waarde: 6 })).toThrow(MimicFout);
    expect(() => s.doe({ type: 'score', door: 'jij', kennismaking: k, waarde: 2.5 })).toThrow(MimicFout);
  });
});

describe('afronden en vervolg', () => {
  it('weglopen kan altijd meteen; de ander ziet alleen Bedankt voor het gesprek', () => {
    const s = new Spel();
    s.binnen('jij', 'daan');
    const k = s.ontmoet('jij', 'daan');
    const g = s.doe({ type: 'afronden', door: 'jij', kennismaking: k });
    expect(g.find((x) => x.type === 'bedankt_voor_het_gesprek')?.voor).toEqual(['daan']);
    expect(s.status('jij')).toBe('gepauzeerd');
    expect(s.status('daan')).toBe('gepauzeerd');
  });

  it('twee keer ja opent vervolgcontact', () => {
    const s = new Spel();
    s.binnen('jij', 'daan');
    const k = s.ontmoet('jij', 'daan');
    s.doe({ type: 'afronden', door: 'daan', kennismaking: k });
    s.doe({ type: 'kies_vervolg', door: 'jij', kennismaking: k, ja: true });
    const g = s.doe({ type: 'kies_vervolg', door: 'daan', kennismaking: k, ja: true });
    expect(g.some((x) => x.type === 'vervolg_gestart')).toBe(true);
    const v = Object.values(s.wereld.vervolgen)[0]!;
    s.doe({ type: 'vervolg_bericht', door: 'daan', vervolg: v.id, tekst: 'Koffie zondag?' });
    expect(v.id).toBeTruthy();
  });

  it('een nee wordt pas gemeld als beiden gekozen hebben', () => {
    const s = new Spel();
    s.binnen('jij', 'daan');
    const k = s.ontmoet('jij', 'daan');
    s.doe({ type: 'afronden', door: 'jij', kennismaking: k });
    expect(s.doe({ type: 'kies_vervolg', door: 'daan', kennismaking: k, ja: false })).toEqual([]);
    s.doe({ type: 'kies_vervolg', door: 'jij', kennismaking: k, ja: true });
    expect(s.uitlegVoor('jij')).toContain('geen_vervolg');
  });

  it('de keuzetermijn verloopt', () => {
    const s = new Spel();
    s.binnen('jij', 'daan');
    const k = s.ontmoet('jij', 'daan');
    s.doe({ type: 'afronden', door: 'jij', kennismaking: k });
    s.doe({ type: 'kies_vervolg', door: 'jij', kennismaking: k, ja: true });
    s.doe({ type: 'vertrekken', door: 'jij' });
    s.doe({ type: 'vertrekken', door: 'daan' });
    s.wacht(VERVOLG_KEUZE_TERMIJN_MS);
    expect(s.wereld.kennismakingen[k]?.vervolgStatus).toBe('verlopen');
    expect(() => s.doe({ type: 'kies_vervolg', door: 'daan', kennismaking: k, ja: true })).toThrow(MimicFout);
  });

  it('maximaal 3 vervolgcontacten: eerst één afronden, daarna start het vierde', () => {
    const extra = ['tim', 'joris', 'pieter', 'koen'].map((id) => profiel(id));
    const s = new Spel(extra);
    s.binnen('jij');
    const vervolgen: string[] = [];
    for (const man of ['tim', 'joris', 'pieter']) {
      s.binnen(man);
      const k = s.ontmoet('jij', man);
      s.doe({ type: 'afronden', door: man, kennismaking: k });
      s.doe({ type: 'kies_vervolg', door: 'jij', kennismaking: k, ja: true });
      s.doe({ type: 'kies_vervolg', door: man, kennismaking: k, ja: true });
      s.doe({ type: 'vertrekken', door: man });
      s.doe({ type: 'hervatten', door: 'jij' });
    }
    expect(Object.values(s.wereld.vervolgen).filter((v) => v.status === 'actief')).toHaveLength(3);

    s.binnen('koen');
    const k4 = s.ontmoet('jij', 'koen');
    s.doe({ type: 'afronden', door: 'koen', kennismaking: k4 });
    s.doe({ type: 'kies_vervolg', door: 'koen', kennismaking: k4, ja: true });
    s.doe({ type: 'kies_vervolg', door: 'jij', kennismaking: k4, ja: true });
    expect(s.uitlegVoor('jij')).toContain('eerst_vervolg_afronden');
    expect(s.uitlegVoor('koen')).not.toContain('eerst_vervolg_afronden');
    expect(s.wereld.kennismakingen[k4]?.vervolgStatus).toBe('wacht_op_ruimte');

    vervolgen.push(...Object.values(s.wereld.vervolgen).map((v) => v.id));
    const g = s.doe({ type: 'vervolg_afronden', door: 'jij', vervolg: vervolgen[0]! });
    expect(g.some((x) => x.type === 'vervolg_gestart')).toBe(true);
    expect(g.find((x) => x.type === 'vervolg_beeindigd')?.voor).toEqual(['tim']);
    expect(s.wereld.kennismakingen[k4]?.vervolgStatus).toBe('gestart');
  });

  it('vervolgcontact mag naast een nieuwe kennismaking bestaan', () => {
    const s = new Spel();
    s.binnen('jij', 'daan');
    const k = s.ontmoet('jij', 'daan');
    s.doe({ type: 'afronden', door: 'jij', kennismaking: k });
    s.doe({ type: 'kies_vervolg', door: 'jij', kennismaking: k, ja: true });
    s.doe({ type: 'kies_vervolg', door: 'daan', kennismaking: k, ja: true });
    s.doe({ type: 'hervatten', door: 'jij' });
    s.binnen('youssef');
    s.ontmoet('jij', 'youssef');
    expect(s.status('jij')).toBe('in_gesprek');
    expect(Object.values(s.wereld.vervolgen).filter((v) => v.status === 'actief')).toHaveLength(1);
  });
});

describe('onderbreking', () => {
  it('kort weg en terug: het gesprek loopt door', () => {
    const s = new Spel();
    s.binnen('jij', 'daan');
    const k = s.ontmoet('jij', 'daan');
    s.nu += AFWEZIG_NA_MS - 60_000;
    s.doe({ type: 'hartslag', door: 'daan' });
    s.doe({ type: 'hartslag', door: 'jij' }); // terug net op tijd
    s.wacht(120_000);
    expect(s.wereld.kennismakingen[k]?.status).toBe('actief');
  });

  it('te lang weg: neutraal afgesloten, de ander ziet Bedankt voor het gesprek', () => {
    const s = new Spel();
    s.binnen('jij', 'daan');
    const k = s.ontmoet('jij', 'daan');
    s.nu += AFWEZIG_NA_MS - 1000;
    s.doe({ type: 'hartslag', door: 'daan' });
    const g = s.wacht(2000);
    expect(s.wereld.kennismakingen[k]?.reden).toBe('afwezig');
    expect(s.status('jij')).toBeUndefined();
    expect(s.uitlegVoor('jij', g)).toContain('afwezig_vertrokken');
    expect(g.find((x) => x.type === 'bedankt_voor_het_gesprek')?.voor).toEqual(['daan']);
    expect(s.status('daan')).toBe('gepauzeerd');
  });
});

describe('blokkeren en melden', () => {
  it('blokkeren werkt direct, ook zonder afscheid, en de ander ziet alleen Bedankt', () => {
    const s = new Spel();
    s.binnen('jij', 'daan');
    const k = s.ontmoet('jij', 'daan');
    const g = s.doe({ type: 'blokkeer', door: 'daan', wie: 'jij' });
    expect(s.typesVoor('jij', g)).toEqual(['bedankt_voor_het_gesprek']);
    expect(s.wereld.kennismakingen[k]?.vervolgStatus).toBe('niet_mogelijk');
    expect(() => s.doe({ type: 'kies_vervolg', door: 'jij', kennismaking: k, ja: true })).toThrow(MimicFout);

    s.doe({ type: 'hervatten', door: 'jij' });
    s.doe({ type: 'hervatten', door: 'daan' });
    s.wacht(13 * 3_600_000);
    s.doe({ type: 'hartslag', door: 'jij' });
    expect(s.openUitnodigingVoor('jij')).toBeUndefined();
  });

  it('melden legt een rapport vast en blokkeert', () => {
    const s = new Spel();
    s.binnen('jij', 'daan');
    const k = s.ontmoet('jij', 'daan');
    s.doe({ type: 'meld', door: 'jij', wie: 'daan', reden: 'nepprofiel', kennismaking: k });
    expect(s.wereld.rapporten).toHaveLength(1);
    expect(s.wereld.blokkades).toEqual([{ door: 'jij', wie: 'daan', tijd: s.nu }]);
  });
});

describe('weer vrij', () => {
  it('alleen bij wederzijds bewaard, en dan mag het paar weer samen', () => {
    const s = new Spel();
    s.binnen('jij', 'daan');
    const k = s.ontmoet('jij', 'daan');
    s.doe({ type: 'afronden', door: 'daan', kennismaking: k });
    s.doe({ type: 'bewaar', door: 'jij', wie: 'daan' });
    s.doe({ type: 'hervatten', door: 'jij' });
    const eenzijdig = s.doe({ type: 'hervatten', door: 'daan' });
    expect(eenzijdig.some((g) => g.type === 'weer_vrij')).toBe(false);
    expect(s.openUitnodigingVoor('jij')).toBeUndefined(); // afkoeling

    s.doe({ type: 'pauzeren', door: 'daan' });
    s.doe({ type: 'bewaar', door: 'daan', wie: 'jij' });
    const g = s.doe({ type: 'hervatten', door: 'daan' });
    expect(g.find((x) => x.type === 'weer_vrij')).toMatchObject({ voor: ['jij'], wie: 'daan' });
    expect(s.openUitnodigingVoor('jij')?.deelnemers).toContain('daan');
  });

  it('bewaren kan alleen bij iemand die je echt hebt gezien', () => {
    const s = new Spel();
    s.binnen('jij');
    expect(() => s.doe({ type: 'bewaar', door: 'jij', wie: 'bram' })).toThrow(MimicFout);
  });
});

describe('drukte', () => {
  it('toont het niveau, en aantallen pas vanaf 5 mensen binnen', () => {
    const s = new Spel();
    s.binnen('jij', 'daan', 'noor');
    expect(drukte(s.wereld)).toMatchObject({ niveau: 1 });
    expect(drukte(s.wereld).binnen).toBeUndefined();
    s.binnen('lotte', 'eva');
    expect(drukte(s.wereld)).toMatchObject({ niveau: 2, binnen: 5 });
  });
});

describe('motor', () => {
  it('verandert de oude wereld nooit', () => {
    const w = laatIedereenToe(voerUit(leegWereld(DEMO_PROFIELEN), { type: 'plan_avond', avond: OPEN_AVOND }, 0).wereld);
    const kopie = JSON.parse(JSON.stringify(w));
    voerUit(w, { type: 'binnenkomen', door: 'jij', avond: OPEN_AVOND.id }, 0);
    expect(w).toEqual(kopie);
  });

  it('houdt alle regels vast bij 20.000 willekeurige acties', () => {
    let w = leegWereld([...DEMO_PROFIELEN, ...['tim', 'joris'].map((id) => profiel(id))]);
    w = voerUit(w, { type: 'plan_avond', avond: { ...OPEN_AVOND, groepen: OPEN_AVOND.groepen.map((g) => ({ ...g, plaatsen: 5 })) } }, 0).wereld;
    w = laatIedereenToe(w);
    const ids = Object.keys(w.profielen);
    let seed = 42; // mulberry32: reproduceerbaar willekeurig
    const rnd = (n: number) => {
      seed = (seed + 0x6d2b79f5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return Math.floor((((t ^ (t >>> 14)) >>> 0) / 4294967296) * n);
    };
    const kies = <T>(xs: T[]): T | undefined => xs[rnd(Math.max(xs.length, 1))];
    let nu = 0;
    let gelukt = 0;

    for (let i = 0; i < 20000; i++) {
      nu += rnd(20_000);
      const door = kies(ids)!;
      const k = Object.values(w.kennismakingen).find((x) => x.status === 'actief' && x.deelnemers.includes(door)) ?? kies(Object.values(w.kennismakingen).filter((x) => x.deelnemers.includes(door)));
      const u = Object.values(w.uitnodigingen).find((x) => x.status === 'open' && x.deelnemers.includes(door)) ?? kies(Object.values(w.uitnodigingen).filter((x) => x.deelnemers.includes(door)));
      const v = kies(Object.values(w.vervolgen).filter((x) => x.deelnemers.includes(door)));
      const wie = kies(ids)!;
      const acties = [
        { type: 'binnenkomen', door, avond: OPEN_AVOND.id },
        { type: 'aanmelden', door, avond: OPEN_AVOND.id },
        { type: 'afmelden', door, avond: OPEN_AVOND.id },
        { type: 'like', door, avond: OPEN_AVOND.id, wie },
        { type: 'pauzeren', door },
        { type: 'hervatten', door },
        { type: 'vertrekken', door },
        { type: 'hartslag', door },
        { type: 'hartslag', door },
        { type: 'antwoorden', door, uitnodiging: u?.id ?? 'x', ja: rnd(4) > 0 },
        { type: 'antwoorden', door, uitnodiging: u?.id ?? 'x', ja: true },
        { type: 'bericht', door, kennismaking: k?.id ?? 'x', tekst: 'hoi' },
        { type: 'roep_mo', door, kennismaking: k?.id ?? 'x' },
        { type: 'score', door, kennismaking: k?.id ?? 'x', waarde: 1 + rnd(5) },
        { type: 'afronden', door, kennismaking: k?.id ?? 'x' },
        { type: 'kies_vervolg', door, kennismaking: k?.id ?? 'x', ja: rnd(3) > 0 },
        { type: 'vervolg_bericht', door, vervolg: v?.id ?? 'x', tekst: 'hoi' },
        { type: 'vervolg_afronden', door, vervolg: v?.id ?? 'x' },
        { type: 'bewaar', door, wie },
        { type: 'blokkeer', door, wie },
        { type: 'tik' },
      ] as const;
      // Gedraag je een beetje als een mens: reageer meestal op je eigen uitnodiging; blokkeren en tik zelden.
      const openU = u?.status === 'open' && rnd(2) === 0;
      const antwoord = acties.filter((x) => x.type === 'antwoorden');
      const actie = openU ? antwoord[rnd(5) === 0 ? 0 : 1]! : acties[rnd(rnd(60) === 0 ? acties.length : acties.length - 2)]!;
      try {
        w = voerUit(w, actie, nu).wereld;
        gelukt++;
      } catch (e) {
        if (!(e instanceof MimicFout)) throw e;
      }
      const fouten = controleerInvarianten(w);
      if (fouten.length) throw new Error(`Stap ${i} (${actie.type}): ${fouten.join('; ')}`);
    }
    expect(gelukt).toBeGreaterThan(1000);
    expect(Object.values(w.kennismakingen).length).toBeGreaterThan(20);
    expect(Object.values(w.vervolgen).length).toBeGreaterThan(3);
  });
});
