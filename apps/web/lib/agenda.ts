import { PILOT_AVOND, type Avond, type Tijd } from '@mimic/motor';

/**
 * Agenda van de demo: de eerstvolgende pilotavonden in de Kroeg (woensdag 20:00–22:30),
 * in de tijdzone van de browser. De spelregels (plaatsen, groepen) komen uit de motor.
 */
export function pilotAvonden(nu: Tijd, aantal = 2): Omit<Avond, 'openGemeld' | 'laatsteRondeGemeld' | 'gesloten'>[] {
  const avonden = [];
  const d = new Date(nu);
  d.setHours(PILOT_AVOND.beginUur, PILOT_AVOND.beginMinuut, 0, 0);
  while (avonden.length < aantal) {
    const begin = d.getTime();
    const eind = begin + PILOT_AVOND.duurMinuten * 60_000;
    if (d.getDay() === PILOT_AVOND.weekdag && eind > nu) {
      avonden.push({
        id: `kroeg-${d.toISOString().slice(0, 10)}`,
        plek: PILOT_AVOND.plek,
        begin,
        eind,
        groepen: PILOT_AVOND.groepen.map((g) => ({ ...g })),
      });
    }
    d.setDate(d.getDate() + 1);
  }
  return avonden;
}

const DAG = new Intl.DateTimeFormat('nl-NL', { weekday: 'long', day: 'numeric', month: 'long' });
const TIJD = new Intl.DateTimeFormat('nl-NL', { hour: '2-digit', minute: '2-digit' });

/** "Woensdag 9 december" */
export function datumTekst(t: Tijd): string {
  const tekst = DAG.format(new Date(t));
  return tekst.charAt(0).toUpperCase() + tekst.slice(1);
}

export function tijdTekst(t: Tijd): string {
  return TIJD.format(new Date(t));
}

/** "over 3 dagen en 2 uur", "over 45 minuten" */
export function overTekst(ms: number): string {
  const min = Math.max(0, Math.ceil(ms / 60_000));
  const dagen = Math.floor(min / 1440);
  const uren = Math.floor((min % 1440) / 60);
  const minuten = min % 60;
  if (dagen > 0) return `over ${dagen} ${dagen === 1 ? 'dag' : 'dagen'}${uren ? ` en ${uren} uur` : ''}`;
  if (uren > 0) return `over ${uren} uur${minuten ? ` en ${minuten} min` : ''}`;
  return `over ${minuten} ${minuten === 1 ? 'minuut' : 'minuten'}`;
}
