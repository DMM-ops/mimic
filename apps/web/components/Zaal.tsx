'use client';

import { actieveKennismaking, drukte, isOpen, type Avond, type GebruikerId, type Kennismaking } from '@mimic/motor';
import { overTekst, tijdTekst } from '@/lib/agenda';
import { JIJ, type Demo, type DemoStaat } from '@/lib/demo';
import { PLEKKEN } from '@/lib/plekken';
import { useNu } from '@/lib/useDemo';
import { Iconen } from './onderdelen';

/**
 * De zaal (alleen op desktop): de kroeg van bovenaf gezien, met Mo achter de bar, Kong bij de deur,
 * tweetallen aan tafeltjes en wachtenden aan de bar. Gasten zijn onherkenbare silhouetten zonder naam;
 * alleen jouw eigen tafel toont namen. Zo zie je dat het leeft, zonder privacy prijs te geven.
 */

// Tafelplekken in procenten van de zaal: achterste rij kleiner (perspectief).
const TAFELS: { x: number; y: number; s: number }[] = [
  { x: 14, y: 60, s: 0.76 }, { x: 34, y: 59, s: 0.76 }, { x: 54, y: 60, s: 0.76 }, { x: 76, y: 61, s: 0.76 },
  { x: 12, y: 74, s: 0.88 }, { x: 34, y: 75, s: 0.88 }, { x: 56, y: 74, s: 0.88 }, { x: 80, y: 76, s: 0.88 },
  { x: 22, y: 88, s: 1 }, { x: 46, y: 89, s: 1 }, { x: 70, y: 88, s: 1 },
];

/** Plekken vóór de bar voor wie wacht: gelijk verdeeld, bij veel mensen in twee rijen. */
function barPlek(i: number, n: number): { x: number; y: number } {
  const perRij = 10;
  const rij = Math.floor(i / perRij);
  const inRij = Math.min(perRij, n - rij * perRij);
  const plek = i % perRij;
  const stap = inRij > 1 ? Math.min(6, 52 / (inRij - 1)) : 0;
  return { x: 8 + plek * stap + rij * 3, y: 47 + rij * 4 };
}

const TINTEN = ['#d8c5b1', '#c9b29a', '#e0cdb8', '#bfa58c', '#d4bfa8', '#c4ad96'];

function hash(t: string): number {
  let h = 0;
  for (const c of t) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return h;
}

/** Stabiele tafel per gesprek: eerste vrije plek vanaf een vaste startplek. */
function tafelIndeling(gesprekken: Kennismaking[]): Map<string, number> {
  const bezet = new Map<string, number>();
  const vrij = new Set(TAFELS.map((_, i) => i));
  for (const k of [...gesprekken].sort((a, b) => a.gestart - b.gestart || a.id.localeCompare(b.id))) {
    if (!vrij.size) break;
    let i = hash(k.id) % TAFELS.length;
    while (!vrij.has(i)) i = (i + 1) % TAFELS.length;
    vrij.delete(i);
    bezet.set(k.id, i);
  }
  return bezet;
}

function Silhouet({ id, kijkt, jij, naam }: { id: GebruikerId; kijkt: 'links' | 'rechts' | 'voor'; jij?: boolean; naam?: string }) {
  const kleur = jij ? 'var(--oranje-licht)' : TINTEN[hash(id) % TINTEN.length];
  return (
    <div className={`silhouet${jij ? ' jij' : ''}`} style={{ transform: kijkt === 'links' ? 'scaleX(-1)' : undefined }}>
      {naam && <span className="naamkaart" style={{ transform: kijkt === 'links' ? 'scaleX(-1)' : undefined }}>{naam}</span>}
      <svg viewBox="0 0 40 52" width="40" height="52" aria-hidden="true">
        <circle cx={kijkt === 'voor' ? 20 : 22} cy="13" r="9" fill={kleur} />
        <path d="M4 52C4 36 10 27 20 27C30 27 36 36 36 52Z" fill={kleur} />
      </svg>
    </div>
  );
}

export function Zaal({ demo, staat }: { demo: Demo; staat: DemoStaat }) {
  const nu = useNu(demo);
  const w = staat.wereld;
  const mijnAvondId = w.aanwezig[JIJ]?.avond;
  const avond: Avond | undefined = (mijnAvondId ? w.avonden[mijnAvondId] : undefined) ?? demo.avondVoor(staat.gekozenPlek ?? 'kroeg');
  if (!avond) return <aside className="zaal" aria-hidden="true" />;

  const p = PLEKKEN[avond.plek];
  const open = isOpen(avond, nu);
  const gasten = Object.values(w.aanwezig).filter((a) => a.avond === avond.id);
  const gesprekken = Object.values(w.kennismakingen).filter(
    (k) => k.status === 'actief' && k.deelnemers.every((d) => w.aanwezig[d]?.avond === avond.id),
  );
  const indeling = tafelIndeling(gesprekken);
  const aanTafel = new Set(gesprekken.flatMap((k) => k.deelnemers));
  const aanDeBar = gasten.filter((a) => !aanTafel.has(a.gebruiker)).sort((a, b) => hash(a.gebruiker) - hash(b.gebruiker));
  const mijnGesprek = actieveKennismaking(w, JIJ);
  const d = drukte(w, avond.id);
  const samenvatting = open
    ? `${p.naam}: ${gasten.length} gasten binnen, ${gesprekken.length} tafels in gesprek.${mijnGesprek ? ` Jij zit aan tafel met ${w.profielen[mijnGesprek.deelnemers.find((x) => x !== JIJ)!]?.voornaam}.` : w.aanwezig[JIJ] ? ' Jij staat aan de bar.' : ''}`
    : `${p.naam} is nog dicht.`;

  return (
    <aside className={`zaal zaal-${avond.plek}${open ? ' open' : ''}`} role="img" aria-label={samenvatting}>
      <div className="zaal-achter" />
      <div className="zaal-bar" />
      <img className="zaal-mo" src={p.mo} alt="" />
      <div className={`zaal-deur${open ? ' open' : ''}`} />
      <img className="zaal-kong" src={p.kong} alt="" />

      {/* Wachtenden aan de bar */}
      {aanDeBar.map((a, i) => (
        <div key={a.gebruiker} className="zaal-plek" style={{ left: `${barPlek(i, aanDeBar.length).x}%`, top: `${barPlek(i, aanDeBar.length).y}%`, ['--s' as string]: 0.66 }}>
          <Silhouet id={a.gebruiker} kijkt="voor" jij={a.gebruiker === JIJ} naam={a.gebruiker === JIJ ? 'Jij' : undefined} />
        </div>
      ))}

      {/* Tweetallen aan tafeltjes */}
      {gesprekken.map((k) => {
        const t = TAFELS[indeling.get(k.id) ?? -1];
        if (!t) return null;
        const mijn = k.deelnemers.includes(JIJ);
        const [a, b] = mijn ? [JIJ, k.deelnemers.find((x) => x !== JIJ)!] : k.deelnemers;
        return (
          <div key={k.id} className={`zaal-tafel${mijn ? ' mijn' : ''}`} style={{ left: `${t.x}%`, top: `${t.y}%`, ['--s' as string]: t.s }}>
            <Silhouet id={a} kijkt="rechts" jij={mijn} naam={mijn ? 'Jij' : undefined} />
            <div className="tafelblad">
              <span className="kaarsje" />
              {k.moActief && <img className="mo-aan-tafel" src="/mo/hoofd.png" alt="" />}
            </div>
            <Silhouet id={b} kijkt="links" jij={mijn} naam={mijn ? w.profielen[b]?.voornaam : undefined} />
            <span className="praat" aria-hidden="true">…</span>
          </div>
        );
      })}

      <div className="zaal-info">
        <strong>
          {p.naam} {avond.stad}
        </strong>
        {open ? (
          <>
            <span>Open tot {tijdTekst(avond.eind)}</span>
            <span>
              {gasten.length} binnen · {gesprekken.length} {gesprekken.length === 1 ? 'tafel' : 'tafels'} in gesprek
            </span>
            <Iconen plek={avond.plek} waarde={d.niveau} label="Drukte" />
          </>
        ) : (
          <span>
            {p.gaatOpen} open {overTekst(avond.begin - nu)}
          </span>
        )}
      </div>
      {!open && (
        <div className="zaal-dicht">
          <p>{p.gaatOpen} open om {tijdTekst(avond.begin)}</p>
        </div>
      )}
    </aside>
  );
}
