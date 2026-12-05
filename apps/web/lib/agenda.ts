import { PILOT_MOMENTEN, type Avond, type NieuweAvond, type Plek, type Tijd } from '@mimic/motor';

/**
 * Agenda van de demo: per plek de eerstvolgende pilotmomenten (kroeg wo-avond, koffie vr-ochtend,
 * festival za-middag), in de tijdzone van de browser. De spelregels (plaatsen, groepen) komen uit de motor.
 */
export function pilotAvonden(nu: Tijd, aantal = 2): NieuweAvond[] {
  return (Object.keys(PILOT_MOMENTEN) as Plek[]).flatMap((plek) => momentenVoor(plek, nu, aantal));
}

function momentenVoor(plek: Plek, nu: Tijd, aantal: number): NieuweAvond[] {
  const { weekdag, beginUur, beginMinuut, duurMinuten, groepen, ...karakter } = PILOT_MOMENTEN[plek];
  const avonden: NieuweAvond[] = [];
  const d = new Date(nu);
  d.setHours(beginUur, beginMinuut, 0, 0);
  while (avonden.length < aantal) {
    const begin = d.getTime();
    const eind = begin + duurMinuten * 60_000;
    if (d.getDay() === weekdag && eind > nu) {
      avonden.push({ ...karakter, id: `${plek}-${d.toISOString().slice(0, 10)}`, begin, eind, groepen: groepen.map((g) => ({ ...g })) });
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

/** Agenda-bestand (.ics) voor "Zet in agenda". Werkt in Agenda (iPhone/Mac), Google en Outlook. */
export function agendaBestand(avond: Avond, naam: string, url: string): string {
  const stempel = (t: Tijd) => new Date(t).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Mimic//Pilot//NL',
    'BEGIN:VEVENT',
    `UID:${avond.id}@mimic`,
    `DTSTAMP:${stempel(Date.now())}`,
    `DTSTART:${stempel(avond.begin)}`,
    `DTEND:${stempel(avond.eind)}`,
    `SUMMARY:Mimic: ${naam} ${avond.stad}`,
    `DESCRIPTION:De deur gaat open om ${tijdTekst(avond.begin)}. Open Mimic en ga naar binnen: ${url}`,
    `URL:${url}`,
    'BEGIN:VALARM',
    'TRIGGER:-PT15M',
    'ACTION:DISPLAY',
    'DESCRIPTION:Over een kwartier gaat de deur open',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
}

export function downloadAgenda(avond: Avond, naam: string): void {
  const blob = new Blob([agendaBestand(avond, naam, window.location.origin)], { type: 'text/calendar;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `mimic-${avond.id}.ics`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
