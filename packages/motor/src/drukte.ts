import { DRUKTE_DREMPELS, DRUKTE_MIN_VOOR_AANTAL } from './constanten';
import { aantalAangemeld, totaalPlaatsen } from './agenda';
import type { Plek, Wereld } from './types';

export interface Drukte {
  /** 0 t/m 5 iconen (pinda's in de Kroeg, bonen bij Koffie, bandjes op het Festival). */
  niveau: number;
  /** Alleen gevuld als er genoeg mensen binnen zijn, zodat niemand herleidbaar is. */
  binnen?: number;
  inGesprek?: number;
  /** Per plek alleen het niveau: iedereen zit in één groep, de plek is sfeer. */
  perPlek: Record<Plek, number>;
  /** Alleen bij een avond: aangemeld en het maximum. */
  aangemeld?: number;
  plaatsen?: number;
}

function niveau(aantal: number): number {
  return DRUKTE_DREMPELS.filter((d) => aantal >= d).length;
}

/** Hoe druk is het binnen (op één avond, of overal)? Alleen geaggregeerd, nooit wie. */
export function drukte(w: Wereld, avond?: string): Drukte {
  const aanwezigen = Object.values(w.aanwezig).filter((a) => !avond || a.avond === avond);
  const av = avond ? w.avonden[avond] : undefined;
  const binnen = aanwezigen.length;
  const inGesprek = aanwezigen.filter((a) => a.status === 'in_gesprek').length;
  const tel = (p: Plek) => aanwezigen.filter((a) => a.plek === p).length;
  const toonAantal = binnen >= DRUKTE_MIN_VOOR_AANTAL;
  return {
    niveau: niveau(binnen),
    ...(toonAantal ? { binnen, inGesprek } : {}),
    perPlek: { koffie: niveau(tel('koffie')), kroeg: niveau(tel('kroeg')), festival: niveau(tel('festival')) },
    ...(av ? { aangemeld: aantalAangemeld(w, av.id), plaatsen: totaalPlaatsen(av) } : {}),
  };
}
