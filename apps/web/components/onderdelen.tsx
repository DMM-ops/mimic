'use client';

import { MO_UITLEG, UITLEG_SPREKER, type MoUitleg, type Plek, type Profiel, type Spreker } from '@mimic/motor';
import { PLEKKEN } from '@/lib/plekken';

export function Woordmerk({ klein = false }: { klein?: boolean }) {
  return (
    <div className="woordmerk" style={klein ? { fontSize: 22 } : undefined}>
      <img src="/mo/hoofd.png" alt="" />
      <span>mimic</span>
    </div>
  );
}

const KLEUREN = ['#8a4a2b', '#6b5a3a', '#4f5f6e', '#7a3f55', '#3f6656', '#6d4a7a', '#8a6a2b', '#5a4a3f'];

/** Demo: nog geen echte foto's, dus initialen op een warme kleur. */
export function Avatar({ profiel, maat = 44 }: { profiel: Profiel; maat?: number }) {
  const kleur = KLEUREN[profiel.id.charCodeAt(0) % KLEUREN.length];
  return (
    <div
      className="avatar"
      style={{ width: maat, height: maat, fontSize: maat * 0.45, background: `linear-gradient(145deg, ${kleur}, #2a1a12)` }}
      aria-hidden="true"
    >
      {profiel.voornaam[0]}
    </div>
  );
}

export function Foto({ profiel }: { profiel: Profiel }) {
  const kleur = KLEUREN[profiel.id.charCodeAt(0) % KLEUREN.length];
  return (
    <div className="foto" style={{ background: `linear-gradient(160deg, ${kleur}, #1d120d)` }} role="img" aria-label={`Foto van ${profiel.voornaam} (demo)`}>
      {profiel.voornaam[0]}
      <span className="label">Demofoto</span>
    </div>
  );
}

/** Rij van 5 iconen van de plek: pinda's, bonen of bandjes. */
export function Iconen({ plek, waarde, groot = false, label }: { plek: Plek; waarde: number; groot?: boolean; label: string }) {
  const p = PLEKKEN[plek];
  return (
    <span className={`iconen${groot ? ' iconen-groot' : ''}`} role="img" aria-label={`${label}: ${waarde} van 5 ${p.icoonNaam}`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <img key={i} src={`/mo/${p.icoon}-${i <= waarde ? 'vol' : 'leeg'}.png`} alt="" className={i <= waarde ? '' : 'leeg'} />
      ))}
    </span>
  );
}

/** Praatwolkje van Mo (binnen) of Kong (de deur). */
export function MoWolk({ sleutel, tekst, onSluit, spreker }: { sleutel?: MoUitleg; tekst?: string; onSluit?: () => void; spreker?: Spreker }) {
  const wie = spreker ?? (sleutel ? UITLEG_SPREKER[sleutel] : 'mo');
  return (
    <div className="mo-wolk" role="status">
      <img src={wie === 'kong' ? '/kong/hoofd.png' : '/mo/hoofd.png'} alt="" />
      <div style={{ flex: 1 }}>
        <span className="naam">{wie === 'kong' ? 'Kong' : 'Mo'}</span>
        <p>{tekst ?? (sleutel ? MO_UITLEG[sleutel] : '')}</p>
        {onSluit && (
          <button className="knop-tekst" onClick={onSluit}>
            Begrepen
          </button>
        )}
      </div>
    </div>
  );
}

export function IcoonVerstuur() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff7ee" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M22 2 11 13" />
      <path d="M22 2 15 22l-4-9-9-4Z" />
    </svg>
  );
}

export function IcoonMenu() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <circle cx="5" cy="12" r="2" />
      <circle cx="12" cy="12" r="2" />
      <circle cx="19" cy="12" r="2" />
    </svg>
  );
}

export function IcoonVink() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M20 6 9 17l-5-5" />
    </svg>
  );
}
