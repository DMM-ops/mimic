import type { GebruikerId, Profiel, Wereld } from './types';

/** Afstand in km tussen twee globale regio's (haversine). */
export function afstandKm(a: Profiel['regio'], b: Profiel['regio']): number {
  const R = 6371;
  const rad = (g: number) => (g * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat);
  const dLon = rad(b.lon - a.lon);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

/** Eenzijdig: past b bij wat a zoekt? */
function pastBij(a: Profiel, b: Profiel): boolean {
  return (
    a.zoekt.includes(b.matchgeslacht) &&
    b.leeftijd >= a.leeftijdMin &&
    b.leeftijd <= a.leeftijdMax &&
    afstandKm(a.regio, b.regio) <= a.maxAfstandKm
  );
}

/** Harde voorkeuren moeten wederzijds passen. */
export function pastWederzijds(a: Profiel, b: Profiel): boolean {
  return a.id !== b.id && pastBij(a, b) && pastBij(b, a);
}

export function isGeblokkeerd(w: Wereld, a: GebruikerId, b: GebruikerId): boolean {
  return w.blokkades.some((x) => (x.door === a && x.wie === b) || (x.door === b && x.wie === a));
}

export function isWederzijdsBewaard(w: Wereld, a: GebruikerId, b: GebruikerId): boolean {
  return (
    w.bewaard.some((x) => x.door === a && x.wie === b) && w.bewaard.some((x) => x.door === b && x.wie === a)
  );
}

export function zijnVervolgcontact(w: Wereld, a: GebruikerId, b: GebruikerId): boolean {
  return Object.values(w.vervolgen).some(
    (v) => v.status === 'actief' && v.deelnemers.includes(a) && v.deelnemers.includes(b),
  );
}

export function isAfgekoeld(w: Wereld, a: GebruikerId, b: GebruikerId, nu: number): boolean {
  return !w.afkoelingen.some(
    (x) => x.tot > nu && x.paar.includes(a) && x.paar.includes(b),
  );
}
