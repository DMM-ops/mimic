'use client';

import { useState } from 'react';
import {
  KOPPELEN_NA_OPENING_MS,
  MO_BAR,
  UITNODIGING_GELDIG_MS,
  aantalAangemeld,
  drukte,
  isOpen,
  likeRang,
  totaalPlaatsen,
  type Kennismaking,
  type Uitnodiging,
} from '@mimic/motor';
import { datumTekst, tijdTekst } from '@/lib/agenda';
import { JIJ, type Demo, type DemoStaat } from '@/lib/demo';
import { PLEKKEN, PLEK_VOLGORDE } from '@/lib/plekken';
import { useNu } from '@/lib/useDemo';
import { Foto, IcoonVink, Iconen, MoWolk, Woordmerk } from './onderdelen';

interface Props {
  demo: Demo;
  staat: DemoStaat;
}

/* ---------------- 0. Beginscherm ---------------- */

export function Beginscherm({ demo }: Props) {
  return (
    <main className="begin">
      <div className="merk">
        <img src="/mo/hoofd.png" alt="" />
        <h1 className="woord">mimic</h1>
        <p className="payoff">Online ontmoeten - zoals in het echte leven</p>
      </div>
      <div className="tegels" aria-label="Drie plekken: Koffie, Kroeg en Festival">
        <img src="/plekken/tegel-koffie.jpg" alt="Koffie" />
        <img src="/plekken/tegel-kroeg.jpg" alt="Kroeg" />
        <img src="/plekken/tegel-festival.jpg" alt="Festival" />
      </div>
      <button className="knop knop-primair knop-blok" onClick={() => demo.zetInstelling({ gestart: true })}>
        Ga naar binnen
      </button>
    </main>
  );
}

/* ---------------- 1. Zo werkt Mimic (wegklikbaar) ---------------- */

const UITLEG = [
  'Kies een sfeer: koffietent, kroeg of festival. Elke plek opent op een vast moment.',
  'Zet jezelf op de gastenlijst en like vooraf alvast wie je leuk lijkt.',
  'Voor de opening check je in bij Kong de bouncer.',
  'Binnen? Host Mo heet je van harte welkom!',
  'Je krijgt de gasten één voor één te zien. Kies wie je leuk lijkt.',
  'Bij wederzijdse interesse ga je in gesprek. Eén persoon tegelijk.',
  'Leuk gesprek? Tijd voor een vervolgstap.',
  'Klikt het niet? Rond af en wacht op je volgende gespreksgenoot.',
  'Stroperig gesprek? Roep Mo erbij!',
];

export function ZoWerktMimic({ demo }: Props) {
  const sluit = () => demo.zetInstelling({ regelsGezien: true });
  return (
    <div className="blad-achter" onClick={sluit}>
      <section className="blad" role="dialog" aria-modal="true" aria-labelledby="zo-werkt" onClick={(e) => e.stopPropagation()}>
        <span className="greep" aria-hidden="true" />
        <div className="kop">
          <h2 id="zo-werkt" className="titel-klein">Zo werkt Mimic</h2>
          <button className="ikoonknop" onClick={sluit} aria-label="Sluiten">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        </div>
        <p className="tekst" style={{ fontFamily: 'var(--serif)', fontSize: 20, color: 'var(--creme)' }}>
          Mimic maakt van online daten een live ontmoeting.
        </p>
        <ol className="uitleg">
          {UITLEG.map((r, i) => (
            <li key={r}>
              <span className="stip" aria-hidden="true">{i + 1}</span>
              {r}
            </li>
          ))}
        </ol>
        <button className="knop knop-primair knop-blok" onClick={sluit} autoFocus>
          Begrepen
        </button>
      </section>
    </div>
  );
}

/* ---------------- 2. Plek kiezen ---------------- */

export function PlekKiezen({ demo, staat }: Props) {
  const nu = useNu(demo, 5000);
  const kroeg = demo.avondVoor('kroeg');
  return (
    <main className="scherm">
      <div className="kop">
        <Woordmerk klein />
        <button className="knop-tekst knop" onClick={() => demo.zetInstelling({ regelsGezien: false })}>
          Zo werkt Mimic
        </button>
      </div>
      <h1 className="titel">Waar heb je zin in?</h1>
      <div role="list" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {PLEK_VOLGORDE.map((id) => {
          const p = PLEKKEN[id];
          const av = id === 'kroeg' ? kroeg : undefined;
          const open = av ? isOpen(av, nu) : false;
          const wanneer = av
            ? open
              ? `Nu open tot ${tijdTekst(av.eind)}`
              : `${datumTekst(av.begin).split(' ')[0]} ${tijdTekst(av.begin)}–${tijdTekst(av.eind)}`
            : id === 'koffie'
              ? 'Binnenkort, overdag'
              : 'Binnenkort, in het weekend';
          return (
            <div role="listitem" key={id}>
              <button
                className={`plekkaart sfeer-${id}`}
                aria-disabled={!av}
                onClick={() => av && demo.zetInstelling({ gekozenPlek: id })}
                aria-label={`${p.naam}: ${wanneer}`}
              >
                <div>
                  <div className="naam">{p.naam}</div>
                  <div className="zin">{p.zin}</div>
                  <span className={`wanneer${open ? ' open' : ''}`}>{wanneer}</span>
                  {av && (
                    <div className="klein" style={{ marginTop: 6 }}>
                      {aantalAangemeld(staat.wereld, av.id)} van {totaalPlaatsen(av)} aangemeld
                    </div>
                  )}
                </div>
                <img className="mo-mini" src={p.mo} alt="" />
              </button>
            </div>
          );
        })}
      </div>
      <p className="klein">De pilot begint met de kroegavond in Utrecht. Koffie en Festival volgen.</p>
    </main>
  );
}

/* ---------------- 3. Binnen: wachten of pauze ---------------- */

export function Binnen({ demo, staat }: Props) {
  const nu = useNu(demo);
  const a = staat.wereld.aanwezig[JIJ]!;
  const p = PLEKKEN[a.plek];
  const d = drukte(staat.wereld, a.avond);
  const av = staat.wereld.avonden[a.avond];
  const pauze = a.status === 'gepauzeerd';
  return (
    <main className={`scherm sfeer-${a.plek}`}>
      <div className="kop">
        <Woordmerk klein />
        <span className={`status-pil${pauze ? ' pauze' : ''}`}>{pauze ? 'Op pauze' : `Binnen · ${p.naam}`}</span>
      </div>
      <div className="hero-mo" style={{ marginTop: 8 }}>
        <img src={p.mo} alt={`Mo ${p.moPlekje}`} />
      </div>
      <MoWolk
        tekst={
          pauze
            ? 'Je staat even op pauze. Niemand krijgt je nu voorgesteld. Kom terug wanneer je zin hebt.'
            : av && nu < av.begin + KOPPELEN_NA_OPENING_MS
              ? `Welkom! Iedereen druppelt nog binnen. Om ${tijdTekst(av.begin + KOPPELEN_NA_OPENING_MS)} stel ik iedereen voor, te beginnen met wie elkaar allebei geliked heeft.`
              : `Welkom! Ik sta ${p.moPlekje}. Ik kijk wie er binnen is en bij je past. Even geduld.`
        }
      />
      <div className="kaart">
        <div className="kop">
          <span className="tekst">Drukte</span>
          <Iconen plek={a.plek} waarde={d.niveau} groot label="Drukte binnen" />
        </div>
        <p className="klein">
          {d.binnen !== undefined ? `${d.binnen} mensen binnen, ${d.inGesprek} in gesprek. Het leeft!` : 'Er zijn nog maar een paar mensen binnen.'}
          {av ? ` De deur sluit om ${tijdTekst(av.eind)}.` : ''}
        </p>
      </div>
      {!pauze && <BarBijMo />}
      <div style={{ flex: 1 }} />
      {pauze ? (
        <div className="knop-rij">
          <button className="knop knop-tweede" onClick={() => demo.jij({ type: 'vertrekken' })}>
            Naar buiten
          </button>
          <button className="knop knop-primair" onClick={() => demo.jij({ type: 'hervatten' })}>
            Terug naar binnen
          </button>
        </div>
      ) : (
        <div className="knop-rij">
          <button className="knop knop-tweede" onClick={() => demo.jij({ type: 'vertrekken' })}>
            Naar buiten
          </button>
          <button className="knop knop-rand" onClick={() => demo.jij({ type: 'pauzeren' })}>
            Even pauze
          </button>
        </div>
      )}
    </main>
  );
}

/** Aan de bar bij Mo: datingtips en gespreksonderwerpen terwijl je wacht. Nooit iets over andere gasten. */
function BarBijMo() {
  const [soort, zetSoort] = useState<'tips' | 'onderwerpen'>('tips');
  const [nr, zetNr] = useState(0);
  const lijst = MO_BAR[soort];
  const kies = (s: 'tips' | 'onderwerpen') => {
    zetSoort(s);
    zetNr(Math.floor(Math.random() * MO_BAR[s].length));
  };
  return (
    <section className="kaart" aria-labelledby="bar-kop">
      <div className="kop">
        <h2 id="bar-kop" className="titel-klein" style={{ fontSize: 20 }}>
          Aan de bar bij Mo
        </h2>
        <img src="/mo/hoofd.png" alt="" style={{ width: 36, height: 'auto' }} />
      </div>
      <div className="knop-rij" role="group" aria-label="Waar wil je het over hebben?">
        <button className={`knop ${soort === 'tips' ? 'knop-primair' : 'knop-tweede'}`} style={{ minHeight: 44, fontSize: 15 }} aria-pressed={soort === 'tips'} onClick={() => kies('tips')}>
          Datingtip
        </button>
        <button className={`knop ${soort === 'onderwerpen' ? 'knop-primair' : 'knop-tweede'}`} style={{ minHeight: 44, fontSize: 15 }} aria-pressed={soort === 'onderwerpen'} onClick={() => kies('onderwerpen')}>
          Gespreksonderwerp
        </button>
      </div>
      <p className="tekst" style={{ color: 'var(--creme)', fontSize: 17 }} aria-live="polite">
        {lijst[nr % lijst.length]}
      </p>
      <button className="knop-tekst knop" style={{ alignSelf: 'flex-start', padding: '6px 0' }} onClick={() => zetNr(nr + 1)}>
        Nog eentje, Mo
      </button>
    </section>
  );
}

/* ---------------- 4. Voorstel ---------------- */

export function Voorstel({ demo, staat, uitnodiging }: Props & { uitnodiging: Uitnodiging }) {
  const nu = useNu(demo, 500);
  const anderId = uitnodiging.deelnemers.find((d) => d !== JIJ)!;
  const ander = staat.wereld.profielen[anderId]!;
  const a = staat.wereld.aanwezig[JIJ]!;
  const over = Math.max(0, uitnodiging.verlooptOp - nu);
  const procent = (over / UITNODIGING_GELDIG_MS) * 100;
  const zeiJa = uitnodiging.antwoorden[JIJ] === true;
  const sec = Math.ceil(over / 1000);

  return (
    <main className={`scherm sfeer-${a.plek}`}>
      <div className="kop">
        <Woordmerk klein />
        <span className="klein">Nog {Math.floor(sec / 60)}:{String(sec % 60).padStart(2, '0')}</span>
      </div>
      <h1 className="titel-klein">Mo stelt je iemand voor</h1>
      <article className="voorstel" aria-label={`Voorstel: ${ander.voornaam}, ${ander.leeftijd}`}>
        <Foto profiel={ander} />
        {likeRang(staat.wereld, a.avond, JIJ, anderId) === 0 && (
          <span style={{ alignSelf: 'flex-start', fontSize: 13, fontWeight: 600, padding: '5px 10px', borderRadius: 9, background: 'var(--oranje)', color: '#fff7ee' }}>
            Jullie hebben elkaar allebei geliked
          </span>
        )}
        <div>
          <span className="naam">{ander.voornaam}</span>
          <span className="tekst">, {ander.leeftijd}</span>
          {ander.genderLabel && <p className="klein">{ander.genderLabel}{ander.voornaamwoorden ? ` · ${ander.voornaamwoorden}` : ''}</p>}
        </div>
        {ander.haakjes[0] && (
          <div className="haakje">
            <span className="label">Gesprekshaakje</span>
            {ander.haakjes[0]}
          </div>
        )}
        <div className="afteller" aria-hidden="true">
          <div style={{ width: `${procent}%` }} />
        </div>
      </article>
      {zeiJa ? (
        <MoWolk tekst={`Je zei ja. Even kijken of ${ander.voornaam} ook nieuwsgierig is…`} />
      ) : (
        <>
          <p className="klein" style={{ textAlign: 'center' }}>
            Je keuze is privé. {ander.voornaam} ziet niet wat je kiest.
          </p>
          <div className="knop-rij">
            <button className="knop knop-tweede" onClick={() => demo.jij({ type: 'antwoorden', uitnodiging: uitnodiging.id, ja: false })}>
              Nee, dank je
            </button>
            <button className="knop knop-primair" onClick={() => demo.jij({ type: 'antwoorden', uitnodiging: uitnodiging.id, ja: true })}>
              Ja, graag
            </button>
          </div>
        </>
      )}
    </main>
  );
}

/* ---------------- 5. Afronden en vervolg ---------------- */

export function Afronding({ demo, staat, kennismaking: k, onContacten }: Props & { kennismaking: Kennismaking; onContacten: () => void }) {
  const anderId = k.deelnemers.find((d) => d !== JIJ)!;
  const ander = staat.wereld.profielen[anderId]!;
  const doorAnder = staat.bedanktVan.includes(k.id);
  const gekozen = k.vervolgKeuzes[JIJ];
  const bewaard = staat.wereld.bewaard.some((b) => b.door === JIJ && b.wie === anderId);
  const geblokkeerd = k.vervolgStatus === 'niet_mogelijk';

  let uitkomst: string | undefined;
  if (k.vervolgStatus === 'gestart') uitkomst = `Jullie willen allebei verder! Je vindt ${ander.voornaam} bij Contacten.`;
  else if (k.vervolgStatus === 'geen') uitkomst = 'Er komt geen vervolg. Dat gebeurt, ook in het echte leven.';
  else if (k.vervolgStatus === 'wacht_op_ruimte') uitkomst = 'Jullie willen allebei verder, maar je hebt al 3 vervolgcontacten. Rond er eerst één af.';
  else if (k.vervolgStatus === 'verlopen') uitkomst = 'De tijd om te kiezen is voorbij.';
  else if (gekozen !== undefined) uitkomst = `Je keuze is doorgegeven. Je hoort het zodra ${ander.voornaam} ook gekozen heeft.`;

  return (
    <main className={`scherm sfeer-${k.plek} scherm-midden`}>
      <div className="kaart" style={{ alignItems: 'center', textAlign: 'center', padding: 22 }}>
        <p className="klein">{k.reden === 'sluitingstijd' ? `Je gesprek met ${ander.voornaam}` : doorAnder ? ander.voornaam : 'Gesprek afgerond'}</p>
        <h1 className="titel-klein">
          {k.reden === 'sluitingstijd' ? 'Sluitingstijd!' : doorAnder ? 'Bedankt voor het gesprek' : `Je rondde het gesprek met ${ander.voornaam} af`}
        </h1>
      </div>

      {!geblokkeerd && gekozen === undefined && k.vervolgStatus === 'open' && (
        <div className="kaart">
          <h2 className="titel-klein">Wil je verder praten met {ander.voornaam}?</h2>
          <p className="klein">Privé: alleen als jullie allebei ja zeggen, gaat het verder.</p>
          <div className="knop-rij">
            <button className="knop knop-tweede" onClick={() => demo.jij({ type: 'kies_vervolg', kennismaking: k.id, ja: false })}>
              Nee
            </button>
            <button className="knop knop-primair" onClick={() => demo.jij({ type: 'kies_vervolg', kennismaking: k.id, ja: true })}>
              Ja, graag
            </button>
          </div>
        </div>
      )}

      {uitkomst && <MoWolk tekst={uitkomst} />}

      {!geblokkeerd && (
        <label className="kaart" style={{ flexDirection: 'row', alignItems: 'center', cursor: 'pointer' }}>
          <input
            type="checkbox"
            checked={bewaard}
            disabled={bewaard}
            onChange={() => demo.jij({ type: 'bewaar', wie: anderId })}
            style={{ width: 22, height: 22, accentColor: 'var(--oranje)' }}
          />
          <span>
            <strong>Bewaar {ander.voornaam}</strong>
            <span className="klein" style={{ display: 'block' }}>
              Privé. Bewaren jullie elkaar allebei, dan hoor je het als {ander.voornaam} weer vrij is.
            </span>
          </span>
        </label>
      )}

      <div className="knop-rij">
        {k.vervolgStatus === 'wacht_op_ruimte' || k.vervolgStatus === 'gestart' ? (
          <button className="knop knop-tweede" onClick={onContacten}>
            Naar Contacten
          </button>
        ) : null}
        <button
          className="knop knop-primair"
          disabled={!geblokkeerd && gekozen === undefined && k.vervolgStatus === 'open'}
          onClick={() => demo.afrondingGezien(k.id)}
        >
          Verder
        </button>
      </div>
    </main>
  );
}
