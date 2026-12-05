import { MAX_LIKES_PER_AVOND, MINIMUM_LEEFTIJD } from './constanten';
import { afstandKm, isGeblokkeerd, pastWederzijds } from './matching';
import type { Aanmelding, Avond, AvondGroep, GebruikerId, PastNietReden, Plek, Profiel, Tijd, Wereld } from './types';

/** In welke groep van de avond past dit profiel? */
export function groepVoor(avond: Avond, p: Profiel): AvondGroep | undefined {
  return avond.groepen.find((g) => g.geslacht === p.matchgeslacht && (!g.zoekt || p.zoekt.includes(g.zoekt)));
}

/** Past dit profiel bij het karakter van de avond? Geeft de reden terug als het niet past. */
export function pastNietBijAvond(avond: Avond, p: Profiel): PastNietReden | undefined {
  if (!groepVoor(avond, p)) return 'doelgroep';
  if (p.leeftijd < avond.leeftijdMin || p.leeftijd > avond.leeftijdMax) return 'leeftijd';
  if (afstandKm(p.regio, avond.middelpunt) > avond.straalKm) return 'afstand';
  return undefined;
}

/**
 * Wat Kong controleert voordat iemand toelating kan aanvragen: echtheid en volledigheid, nooit uiterlijk.
 * De redactie beoordeelt daarna (stap 3: echte foto met gezicht, selfie-verificatie).
 */
export function toelatingsTekorten(p: Profiel): ('foto' | 'haakje' | 'leeftijd')[] {
  const tekort: ('foto' | 'haakje' | 'leeftijd')[] = [];
  if (!p.fotoUrl) tekort.push('foto');
  if (p.haakjes.filter((h) => h.trim()).length === 0) tekort.push('haakje');
  if (p.leeftijd < MINIMUM_LEEFTIJD) tekort.push('leeftijd');
  return tekort;
}

export function isToegelaten(w: Wereld, id: GebruikerId): boolean {
  return w.toelating[id]?.status === 'goedgekeurd';
}

/** Hoe vaak was iemand aangemeld, zei niet af, en kwam niet? */
export function nietGekomenAantal(w: Wereld, id: GebruikerId): number {
  return w.aanmeldingen.filter((x) => x.gebruiker === id && x.nietGekomen).length;
}

export function isOpen(avond: Avond, nu: Tijd): boolean {
  return !avond.gesloten && avond.begin <= nu && nu < avond.eind;
}

/** De avond die nu open is op deze plek. */
export function openAvond(w: Wereld, plek: Plek, nu: Tijd): Avond | undefined {
  return Object.values(w.avonden).find((a) => a.plek === plek && isOpen(a, nu));
}

/** De eerstvolgende avond op deze plek die nog niet voorbij is (open of nog niet begonnen). */
export function volgendeAvond(w: Wereld, plek: Plek, nu: Tijd): Avond | undefined {
  return Object.values(w.avonden)
    .filter((a) => a.plek === plek && !a.gesloten && a.eind > nu)
    .sort((a, b) => a.begin - b.begin)[0];
}

export function aanmeldingVan(w: Wereld, avond: string, id: GebruikerId): Aanmelding | undefined {
  return w.aanmeldingen.find((x) => x.avond === avond && x.gebruiker === id && x.status !== 'afgemeld');
}

/** Bezette plaatsen in een groep: iedereen die aangemeld is (ook binnengelopen). */
export function bezettePlaatsen(w: Wereld, avond: Avond, groep: AvondGroep): number {
  return w.aanmeldingen.filter((x) => {
    if (x.avond !== avond.id || x.status !== 'aangemeld') return false;
    const p = w.profielen[x.gebruiker];
    return p !== undefined && groepVoor(avond, p) === groep;
  }).length;
}

export function totaalPlaatsen(avond: Avond): number {
  return avond.groepen.reduce((t, g) => t + g.plaatsen, 0);
}

export function aantalAangemeld(w: Wereld, avond: string): number {
  return w.aanmeldingen.filter((x) => x.avond === avond && x.status === 'aangemeld').length;
}

/**
 * De gastenlijst die iemand ziet: aangemelde mensen die wederzijds passen en niet geblokkeerd zijn.
 * Geen swipe-stapel: alleen de mensen van deze avond.
 */
export function gastenlijst(w: Wereld, avond: string, voor: GebruikerId): Profiel[] {
  const ik = w.profielen[voor];
  if (!ik) return [];
  return w.aanmeldingen
    .filter((x) => x.avond === avond && x.status === 'aangemeld' && x.gebruiker !== voor)
    .map((x) => w.profielen[x.gebruiker])
    .filter((p): p is Profiel => p !== undefined && pastWederzijds(ik, p) && !isGeblokkeerd(w, voor, p.id));
}

export function likesVan(w: Wereld, avond: string, door: GebruikerId): GebruikerId[] {
  return w.likes.filter((l) => l.avond === avond && l.door === door).map((l) => l.wie);
}

export function likesOver(w: Wereld, avond: string, door: GebruikerId): number {
  return MAX_LIKES_PER_AVOND - likesVan(w, avond, door).length;
}

/** 0 = wederzijds geliked, 1 = één van beiden liket, 2 = geen like. Lager gaat voor. */
export function likeRang(w: Wereld, avond: string, a: GebruikerId, b: GebruikerId): number {
  const ab = w.likes.some((l) => l.avond === avond && l.door === a && l.wie === b);
  const ba = w.likes.some((l) => l.avond === avond && l.door === b && l.wie === a);
  return ab && ba ? 0 : ab || ba ? 1 : 2;
}
