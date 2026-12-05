'use client';

import { useEffect, useRef, useState } from 'react';
import { MO_MAX_BEURTEN, type Bericht, type Kennismaking, type Vervolg } from '@mimic/motor';
import { JIJ, type Demo, type DemoStaat } from '@/lib/demo';
import { PLEKKEN } from '@/lib/plekken';
import { useNu } from '@/lib/useDemo';
import { Avatar, IcoonMenu, IcoonVerstuur } from './onderdelen';

interface Props {
  demo: Demo;
  staat: DemoStaat;
}

const MELD_REDENEN = ['Nepprofiel of iemand anders', 'Ongepast of grof', 'Vraagt om geld', 'Iets anders'];

/* ---------------- Kennismaking ---------------- */

export function Kennismakingchat({ demo, staat, kennismaking: k }: Props & { kennismaking: Kennismaking }) {
  const anderId = k.deelnemers.find((d) => d !== JIJ)!;
  const ander = staat.wereld.profielen[anderId]!;
  const p = PLEKKEN[k.plek];
  const nu = useNu(demo);
  const mijnScore = k.scores[JIJ] ?? 0;
  const laatste = k.berichten.at(-1)?.tijd ?? k.gestart;
  const stil = nu - laatste > 60_000;
  const moOp = k.moBeurten >= MO_MAX_BEURTEN;
  const invlieg = useInvlieg(staat.moAnimatie);

  return (
    <div className={`chat sfeer-${k.plek} sfeer-dempt`} style={{ position: 'relative' }}>
      <div className="chat" style={{ position: 'relative', zIndex: 1 }}>
        <ChatKop
          titel={ander.voornaam}
          ondertitel={`${ander.leeftijd} · samen ${p.samen}`}
          avatar={<Avatar profiel={ander} />}
          onAfronden={() => demo.jij({ type: 'afronden', kennismaking: k.id })}
          onBlokkeer={() => demo.jij({ type: 'blokkeer', wie: anderId })}
          onMeld={(reden) => demo.jij({ type: 'meld', wie: anderId, reden, kennismaking: k.id })}
          naam={ander.voornaam}
        />
        <Berichten berichten={k.berichten} begin={`Jullie zitten samen ${p.samen}. Zeg maar hoi!`} plek={k.plek} />
        <div className="chat-hulp">
          <div>
            <span className="klein" id="score-uitleg">
              Hoe vind jij dit gesprek? Alleen jij ziet dit.
            </span>
            <div role="group" aria-labelledby="score-uitleg" style={{ display: 'flex' }}>
              {[1, 2, 3, 4, 5].map((i) => (
                <button
                  key={i}
                  className="score-knop"
                  aria-label={`${i} van 5 ${p.icoonNaam}`}
                  aria-pressed={mijnScore === i}
                  onClick={() => demo.jij({ type: 'score', kennismaking: k.id, waarde: i })}
                >
                  <img
                    src={`/mo/${p.icoon}-${i <= mijnScore ? 'vol' : 'leeg'}.png`}
                    alt=""
                    style={{ height: 24, width: 'auto', opacity: i <= mijnScore ? 1 : 0.4 }}
                  />
                </button>
              ))}
            </div>
          </div>
          <button
            className={`mo-knop${stil && !k.moActief && !moOp ? ' opvallend' : ''}`}
            onClick={() => demo.jij({ type: 'roep_mo', kennismaking: k.id })}
            disabled={k.moActief}
            aria-label={k.moActief ? 'Mo is aangeschoven' : moOp ? 'Mo is al twee keer aangeschoven' : 'Roep Mo erbij'}
          >
            <img src="/mo/hoofd.png" alt="" />
            {k.moActief ? 'Mo is er' : moOp ? 'Mo is op' : 'Roep Mo'}
          </button>
        </div>
        <Invoer onVerstuur={(tekst) => demo.jij({ type: 'bericht', kennismaking: k.id, tekst })} />
      </div>
      {invlieg && (
        <div className="mo-invlieg" key={staat.moAnimatie}>
          <img src={p.mo} alt="" />
        </div>
      )}
    </div>
  );
}

/* ---------------- Vervolgcontact ---------------- */

export function Vervolgchat({ demo, staat, vervolg: v, onTerug }: Props & { vervolg: Vervolg; onTerug: () => void }) {
  const anderId = v.deelnemers.find((d) => d !== JIJ)!;
  const ander = staat.wereld.profielen[anderId]!;
  const plek = staat.wereld.kennismakingen[v.vanKennismaking]?.plek ?? 'kroeg';
  return (
    <div className="chat">
      <ChatKop
        titel={ander.voornaam}
        ondertitel="Vervolgcontact"
        avatar={<Avatar profiel={ander} />}
        onTerug={onTerug}
        afrondTekst="Afronden"
        onAfronden={() => {
          demo.jij({ type: 'vervolg_afronden', vervolg: v.id });
          onTerug();
        }}
        onBlokkeer={() => {
          demo.jij({ type: 'blokkeer', wie: anderId });
          onTerug();
        }}
        onMeld={(reden) => {
          demo.jij({ type: 'meld', wie: anderId, reden });
          onTerug();
        }}
        naam={ander.voornaam}
      />
      <Berichten berichten={v.berichten} begin={`Jullie wilden allebei verder. Praat rustig verder met ${ander.voornaam}.`} plek={plek} />
      <Invoer onVerstuur={(tekst) => demo.jij({ type: 'vervolg_bericht', vervolg: v.id, tekst })} />
    </div>
  );
}

/* ---------------- Gedeelde onderdelen ---------------- */

function ChatKop(props: {
  titel: string;
  ondertitel: string;
  avatar: React.ReactNode;
  naam: string;
  afrondTekst?: string;
  onTerug?: () => void;
  onAfronden: () => void;
  onBlokkeer: () => void;
  onMeld: (reden: string) => void;
}) {
  const [menu, zetMenu] = useState<'dicht' | 'open' | 'melden'>('dicht');
  return (
    <header className="chat-kop">
      {props.onTerug && (
        <button className="ikoonknop" onClick={props.onTerug} aria-label="Terug naar Contacten">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
            <path d="m15 18-6-6 6-6" />
          </svg>
        </button>
      )}
      {props.avatar}
      <div className="wie">
        <strong>{props.titel}</strong>
        <span>{props.ondertitel}</span>
      </div>
      <button className="knop knop-rand" style={{ minHeight: 44, padding: '8px 14px', fontSize: 15 }} onClick={props.onAfronden}>
        {props.afrondTekst ?? 'Afronden'}
      </button>
      <button className="ikoonknop" aria-label="Meer: blokkeren of melden" aria-expanded={menu !== 'dicht'} onClick={() => zetMenu(menu === 'dicht' ? 'open' : 'dicht')}>
        <IcoonMenu />
      </button>
      {menu === 'open' && (
        <div className="menu" role="menu">
          <button role="menuitem" className="gevaar" onClick={() => { zetMenu('dicht'); props.onBlokkeer(); }}>
            Blokkeer {props.naam}
          </button>
          <button role="menuitem" className="gevaar" onClick={() => zetMenu('melden')}>
            Meld {props.naam}
          </button>
          <button role="menuitem" onClick={() => zetMenu('dicht')}>
            Annuleren
          </button>
        </div>
      )}
      {menu === 'melden' && (
        <div className="menu" role="menu" aria-label="Waarom meld je?">
          <span className="klein" style={{ padding: '8px 14px' }}>Waarom meld je {props.naam}? Je meldt privé en blokkeert meteen.</span>
          {MELD_REDENEN.map((r) => (
            <button key={r} role="menuitem" onClick={() => { zetMenu('dicht'); props.onMeld(r); }}>
              {r}
            </button>
          ))}
          <button role="menuitem" onClick={() => zetMenu('dicht')}>
            Annuleren
          </button>
        </div>
      )}
    </header>
  );
}

function Berichten({ berichten, begin }: { berichten: Bericht[]; begin: string; plek: string }) {
  const eind = useRef<HTMLDivElement>(null);
  useEffect(() => {
    eind.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [berichten.length]);
  return (
    <div className="berichten" aria-live="polite">
      <span className="systeem">{begin}</span>
      {berichten.map((b) =>
        b.van === 'mo' ? (
          <div key={b.id} className="bericht bericht-mo">
            <img src="/mo/hoofd.png" alt="" />
            <div>
              <span className="naam">Mo schuift aan</span>
              {b.tekst}
            </div>
          </div>
        ) : (
          <div key={b.id} className={`bericht ${b.van === JIJ ? 'bericht-jij' : 'bericht-ander'}`}>
            <span className="sr-only">{b.van === JIJ ? 'Jij: ' : 'Ander: '}</span>
            {b.tekst}
          </div>
        ),
      )}
      <div ref={eind} />
    </div>
  );
}

function Invoer({ onVerstuur }: { onVerstuur: (tekst: string) => boolean }) {
  const [tekst, zetTekst] = useState('');
  return (
    <form
      className="invoer"
      onSubmit={(e) => {
        e.preventDefault();
        if (tekst.trim() && onVerstuur(tekst)) zetTekst('');
      }}
    >
      <label htmlFor="bericht" className="sr-only">
        Schrijf een bericht
      </label>
      <input id="bericht" value={tekst} onChange={(e) => zetTekst(e.target.value)} placeholder="Schrijf een bericht…" autoComplete="off" enterKeyHint="send" />
      <button type="submit" aria-label="Verstuur">
        <IcoonVerstuur />
      </button>
    </form>
  );
}

/** Mo vliegt even in beeld zodra Mo aanschuift. */
function useInvlieg(teller: number): boolean {
  const [zichtbaar, zet] = useState(false);
  const eerste = useRef(teller);
  useEffect(() => {
    if (teller === eerste.current) return;
    zet(true);
    const t = setTimeout(() => zet(false), 2700);
    return () => clearTimeout(t);
  }, [teller]);
  return zichtbaar;
}
