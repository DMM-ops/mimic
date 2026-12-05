import { expect } from 'vitest';
import {
  DEMO_PROFIELEN,
  controleerInvarianten,
  leegWereld,
  voerUit,
  type Actie,
  type Gebeurtenis,
  type Profiel,
  type Wereld,
} from '../src';

export const OPEN_AVOND = {
  id: 'altijd',
  plek: 'kroeg' as const,
  stad: 'Overal',
  middelpunt: { lat: 52.0907, lon: 5.1214 },
  straalKm: 1000,
  leeftijdMin: 18,
  leeftijdMax: 99,
  begin: -(10 ** 9), // al lang open: geen binnendruppelen in deze tests
  eind: 10 ** 13,
  groepen: [
    { geslacht: 'vrouw' as const, plaatsen: 100 },
    { geslacht: 'man' as const, plaatsen: 100 },
    { geslacht: 'nonbinair' as const, plaatsen: 100 },
  ],
};

/** Kleine testopstelling: houdt wereld en klok bij en controleert na elke stap de invarianten. */
export class Spel {
  wereld: Wereld;
  nu = 0;
  laatste: Gebeurtenis[] = [];
  alle: Gebeurtenis[] = [];

  constructor(extra: Profiel[] = []) {
    this.wereld = leegWereld([...DEMO_PROFIELEN, ...extra]);
    // Standaard een avond die altijd open is, met ruim plek voor iedereen.
    this.wereld = voerUit(this.wereld, { type: 'plan_avond', avond: OPEN_AVOND }, 0).wereld;
    this.wereld = laatIedereenToe(this.wereld);
  }

  doe(actie: Actie): Gebeurtenis[] {
    const uit = voerUit(this.wereld, actie, this.nu);
    this.wereld = uit.wereld;
    this.laatste = uit.gebeurtenissen;
    this.alle.push(...uit.gebeurtenissen);
    expect(controleerInvarianten(this.wereld)).toEqual([]);
    return uit.gebeurtenissen;
  }

  wacht(ms: number): Gebeurtenis[] {
    this.nu += ms;
    return this.doe({ type: 'tik' });
  }

  binnen(...ids: string[]): void {
    for (const id of ids) {
      this.doe({ type: 'binnenkomen', door: id, avond: OPEN_AVOND.id });
      this.nu += 1000;
    }
  }

  status(id: string) {
    return this.wereld.aanwezig[id]?.status;
  }

  openUitnodigingVoor(id: string) {
    return Object.values(this.wereld.uitnodigingen).find((u) => u.status === 'open' && u.deelnemers.includes(id));
  }

  actiefGesprekVoor(id: string) {
    return Object.values(this.wereld.kennismakingen).find((k) => k.status === 'actief' && k.deelnemers.includes(id));
  }

  /** Laat twee mensen elkaar ontmoeten: zij moeten op dat moment samen uitgenodigd zijn. */
  ontmoet(a: string, b: string): string {
    const u = this.openUitnodigingVoor(a);
    if (!u || !u.deelnemers.includes(b)) throw new Error(`${a} en ${b} zijn niet samen uitgenodigd`);
    this.doe({ type: 'antwoorden', door: a, uitnodiging: u.id, ja: true });
    this.doe({ type: 'antwoorden', door: b, uitnodiging: u.id, ja: true });
    const k = this.actiefGesprekVoor(a);
    if (!k) throw new Error('Geen kennismaking gestart');
    return k.id;
  }

  uitlegVoor(id: string, gebeurtenissen = this.laatste): string[] {
    return gebeurtenissen.flatMap((g) => (g.type === 'mo_uitleg' && g.voor.includes(id) ? [g.sleutel] : []));
  }

  typesVoor(id: string, gebeurtenissen = this.laatste): string[] {
    return gebeurtenissen.filter((g) => g.voor.includes(id)).map((g) => g.type);
  }
}

/** Kong keurt iedereen goed (voor tests die niet over toelating gaan). */
export function laatIedereenToe(w: Wereld, nu = 0): Wereld {
  for (const id of Object.keys(w.profielen)) {
    w = voerUit(w, { type: 'beoordeel', gebruiker: id, goedgekeurd: true }, nu).wereld;
  }
  return w;
}

export function profiel(id: string, over: Partial<Profiel> = {}): Profiel {
  return {
    id,
    voornaam: id,
    leeftijd: 33,
    fotoUrl: `/demo/${id}.jpg`,
    matchgeslacht: 'man',
    zoekt: ['vrouw'],
    leeftijdMin: 25,
    leeftijdMax: 45,
    regio: { lat: 52.0907, lon: 5.1214 },
    maxAfstandKm: 30,
    haakjes: [`Haakje van ${id}`],
    ...over,
  };
}
