'use client';

import { useRef } from 'react';
import { aantalAangemeld, drukte, isOpen, totaalPlaatsen, type Avond, type GebruikerId, type Matchgeslacht } from '@mimic/motor';
import { datumTekst, overTekst, tijdTekst } from '@/lib/agenda';
import { JIJ, type Demo, type DemoStaat } from '@/lib/demo';
import { PLEKKEN, PLEK_VOLGORDE } from '@/lib/plekken';
import { useNu } from '@/lib/useDemo';
import { Iconen } from './onderdelen';

/**
 * De zaal (alleen op desktop): de illustratie van de plek met Mo, en onderin een band met wie er binnen is.
 * Gasten verschijnen één voor één als hoofdje met hun voornaam, in volgorde van binnenkomst.
 * De band laat alleen zien wie er is, nooit wie met wie praat.
 * Zolang je nog geen plek gekozen hebt, toont de zaal de drie plekken als repen onder elkaar.
 */

/** "woensdag 9 december om 20:00" */
function opTekst(t: number): string {
  return `${datumTekst(t).toLowerCase()} om ${tijdTekst(t)}`;
}

function Overzicht({ demo, staat }: { demo: Demo; staat: DemoStaat }) {
  const nu = useNu(demo, 5000);
  const kanKiezen = !!(staat.gestart && staat.regelsGezien);
  return (
    <aside className="zaal zaal-overzicht" aria-label="De drie plekken">
      {PLEK_VOLGORDE.map((id) => {
        const p = PLEKKEN[id];
        const av = demo.avondVoor(id);
        const open = av ? isOpen(av, nu) : false;
        const inhoud = (
          <>
            <span className="reep-naam">{p.moment}</span>
            <span className="reep-wanneer">
              {!av ? 'Binnenkort' : open ? `${p.is} nu open, tot ${tijdTekst(av.eind)}` : `${p.weerOpen} ${opTekst(av.begin)}`}
            </span>
            {av && (
              <span className="reep-klein">
                {aantalAangemeld(staat.wereld, av.id)} van {totaalPlaatsen(av)} op de gastenlijst
              </span>
            )}
          </>
        );
        return kanKiezen && av ? (
          <button key={id} className={`reep reep-${id}`} style={{ backgroundImage: `url(/plekken/zaal-${id}.jpg)` }} onClick={() => demo.zetInstelling({ gekozenPlek: id })}>
            {inhoud}
          </button>
        ) : (
          <div key={id} className={`reep reep-${id}`} style={{ backgroundImage: `url(/plekken/zaal-${id}.jpg)` }}>
            {inhoud}
          </div>
        );
      })}
    </aside>
  );
}

function Hoofdje({ geslacht }: { geslacht: Matchgeslacht | undefined }) {
  // Vrouw: hoofd met lang haar tot op de schouders. Man: kort haar.
  return (
    <svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true">
      {geslacht === 'vrouw' ? (
        <>
          <path d="M6 30c0-9 3-21 10-21s10 12 10 21z" className="haar" />
          <circle cx="16" cy="13" r="6.5" className="gezicht" />
          <path d="M9.4 12.5C10 7.5 13 5.5 16 5.5s6.2 2 6.6 7c-2.8-.6-5.4-2-6.6-4-1.4 2.2-4 3.6-6.6 4z" className="haar" />
          <path d="M7 32c1-5 4.6-7.5 9-7.5s8 2.5 9 7.5z" className="lijf" />
        </>
      ) : (
        <>
          <circle cx="16" cy="13" r="6.8" className="gezicht" />
          <path d="M9.2 12.5c-.2-4.6 2.8-7 6.8-7s7 2.4 6.8 7c-1.6-1.6-3.6-2.4-6.8-2.4s-5.2.8-6.8 2.4z" className="haar" />
          <path d="M6 32c1-6 4.8-8.5 10-8.5s9 2.5 10 8.5z" className="lijf" />
        </>
      )}
    </svg>
  );
}

/** Houdt bij in welke volgorde gasten binnenkwamen, zodat nieuwkomers achteraan in de band verschijnen. */
function useVolgorde(avondId: string, aanwezig: GebruikerId[], wachtSinds: Map<GebruikerId, number>): GebruikerId[] {
  const ref = useRef<{ avond: string; lijst: GebruikerId[] }>({ avond: '', lijst: [] });
  if (ref.current.avond !== avondId) ref.current = { avond: avondId, lijst: [] };
  const nu = new Set(aanwezig);
  const blijft = ref.current.lijst.filter((id) => nu.has(id));
  const nieuw = aanwezig.filter((id) => !blijft.includes(id)).sort((a, b) => (wachtSinds.get(a) ?? 0) - (wachtSinds.get(b) ?? 0));
  ref.current.lijst = [...blijft, ...nieuw];
  return ref.current.lijst;
}

export function Zaal({ demo, staat }: { demo: Demo; staat: DemoStaat }) {
  const nu = useNu(demo);
  const w = staat.wereld;
  const mijnAvondId = w.aanwezig[JIJ]?.avond;
  const avond: Avond | undefined = (mijnAvondId ? w.avonden[mijnAvondId] : undefined) ?? (staat.gekozenPlek ? demo.avondVoor(staat.gekozenPlek) : undefined);
  const binnen = avond ? Object.values(w.aanwezig).filter((a) => a.avond === avond.id) : [];
  const volgorde = useVolgorde(
    avond?.id ?? '',
    binnen.map((a) => a.gebruiker),
    new Map(binnen.map((a) => [a.gebruiker, a.wachtSinds])),
  );
  if (!avond) return <Overzicht demo={demo} staat={staat} />;

  const p = PLEKKEN[avond.plek];
  const open = isOpen(avond, nu);
  const gesprekken = Object.values(w.kennismakingen).filter(
    (k) => k.status === 'actief' && k.deelnemers.every((d) => w.aanwezig[d]?.avond === avond.id),
  ).length;
  const d = drukte(w, avond.id);
  const namen = volgorde.map((id) => (id === JIJ ? 'jij' : w.profielen[id]?.voornaam ?? 'gast'));
  const samenvatting = open
    ? `${p.naam}: ${volgorde.length} gasten binnen${namen.length ? `: ${namen.join(', ')}` : ''}.`
    : `${p.naam} is nog dicht.`;

  return (
    <aside className={`zaal zaal-${avond.plek}${open ? ' open' : ''}`} aria-label={samenvatting}>
      <div className="zaal-beeld" style={{ backgroundImage: `url(/plekken/zaal-${avond.plek}.jpg)` }} />

      <div className="zaal-info">
        <strong>
          {p.naam} {avond.stad}
        </strong>
        {open ? (
          <>
            <span>Open tot {tijdTekst(avond.eind)}</span>
            <span>
              {volgorde.length} binnen · {gesprekken} {gesprekken === 1 ? 'gesprek' : 'gesprekken'}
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
          <p>
            {p.gaatOpen} weer open op {opTekst(avond.begin)}
          </p>
        </div>
      )}

      {open && (
        <div className="gastenband">
          <span className="gastenband-kop">Binnen</span>
          {volgorde.length === 0 && <span className="gastenband-leeg">Nog niemand. Jij bent de eerste?</span>}
          <ul>
            {volgorde.map((id) => {
              const jij = id === JIJ;
              const prof = w.profielen[id];
              return (
                <li key={id} className={`gast ${prof?.matchgeslacht ?? ''}${jij ? ' jij' : ''}`}>
                  <span className="gast-hoofd">
                    <Hoofdje geslacht={prof?.matchgeslacht} />
                  </span>
                  <span className="gast-naam">{jij ? 'Jij' : prof?.voornaam}</span>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </aside>
  );
}
