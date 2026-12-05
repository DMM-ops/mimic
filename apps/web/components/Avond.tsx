'use client';

import {
  HERINNERING_DAG_MS,
  bezettePlaatsen,
  isToegelaten,
  MAX_LIKES_PER_AVOND,
  aanmeldingVan,
  drukte,
  gastenlijst,
  isOpen,
  likesVan,
  type Avond,
} from '@mimic/motor';
import { datumTekst, downloadAgenda, overTekst, tijdTekst } from '@/lib/agenda';
import { JIJ, type Demo, type DemoStaat } from '@/lib/demo';
import { PLEKKEN } from '@/lib/plekken';
import { useNu } from '@/lib/useDemo';
import { Avatar, Iconen, MoWolk } from './onderdelen';

interface Props {
  demo: Demo;
  staat: DemoStaat;
}

/** De avond van een plek: aanmelden, gastenlijst met likes, en naar binnen zodra de deur open is. */
export function Avondscherm({ demo, staat, avond, onTerug }: Props & { avond: Avond; onTerug: () => void }) {
  const nu = useNu(demo);
  const w = staat.wereld;
  const p = PLEKKEN[avond.plek];
  const open = isOpen(avond, nu);
  const aanm = aanmeldingVan(w, avond.id, JIJ);
  const d = drukte(w, avond.id);
  const gasten = aanm ? gastenlijst(w, avond.id, JIJ) : [];
  const mijnLikes = likesVan(w, avond.id, JIJ);
  const bezet = avond.groepen
    .map((g) => `${bezettePlaatsen(w, avond, g)} ${g.geslacht === 'vrouw' ? 'vrouwen' : g.geslacht === 'man' ? 'mannen' : 'gasten'}`)
    .join(', ');

  return (
    <main className={`scherm sfeer-${avond.plek}`}>
      <div className="kop">
        <button className="ikoonknop" onClick={onTerug} aria-label="Terug naar plek kiezen">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
            <path d="m15 18-6-6 6-6" />
          </svg>
        </button>
        <span className={`status-pil${open ? '' : ' pauze'}`}>{open ? `Open tot ${tijdTekst(avond.eind)}` : 'Nog dicht'}</span>
      </div>

      <div>
        <p className="klein">{datumTekst(avond.begin)}</p>
        <h1 className="titel">{p.naam}avond</h1>
        <p className="tekst">
          {tijdTekst(avond.begin)}–{tijdTekst(avond.eind)} · {avond.stad}
        </p>
        <p className="klein">
          Voor wie binnen {avond.straalKm} km van {avond.stad} woont · {avond.leeftijdMin}–{avond.leeftijdMax} jaar
          {avond.intentie ? ` · ${avond.intentie}` : ''}
        </p>
      </div>

      <div className="kaart">
        <div className="kop">
          <span className="tekst">{open ? 'Nu binnen' : 'Gastenlijst'}</span>
          <Iconen plek={avond.plek} waarde={open ? d.niveau : Math.ceil(((d.aangemeld ?? 0) / (d.plaatsen ?? 1)) * 5)} groot label={open ? 'Drukte binnen' : 'Aanmeldingen'} />
        </div>
        <p className="klein">
          {d.aangemeld} van de {d.plaatsen} plekken bezet ({bezet}).
          {open && d.binnen !== undefined ? ` Binnen: ${d.binnen}, in gesprek: ${d.inGesprek}.` : ''}
        </p>
        {!open && (
          <p className="tekst" style={{ color: 'var(--creme)' }}>
            De deur gaat open {overTekst(avond.begin - nu)}.
          </p>
        )}
      </div>

      {!aanm && (
        <>
          <MoWolk
            spreker="kong"
            tekst={`Zet jezelf op de gastenlijst voor de ${p.naam.toLowerCase()}avond. Dan zie je wie er komt en kun je vooraf privé tot ${MAX_LIKES_PER_AVOND} mensen liken. Een like betekent: deze persoon lijkt me leuk voor een gesprekje. Mo stelt je likes als eerste aan je voor.`}
          />
          <button
            className="knop knop-primair knop-blok"
            onClick={() => (isToegelaten(w, JIJ) ? demo.jij({ type: 'aanmelden', avond: avond.id }) : demo.zetInstelling({ naarDeur: true }))}
          >
            Top, zet me op de gastenlijst!
          </button>
        </>
      )}

      {aanm?.status === 'aangemeld' && !open && nu >= avond.begin - HERINNERING_DAG_MS && (
        <div className="kaart" style={{ gap: 10, boxShadow: 'inset 0 0 0 2px var(--oranje-licht)' }}>
          <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
            <img src="/kong/hoofd.png" alt="" style={{ width: 48, height: 'auto' }} />
            <strong style={{ fontFamily: 'var(--serif)', fontSize: 20, fontWeight: 500 }}>
              {aanm.bevestigd
                ? 'Je bent ingecheckt. Kong houdt je plek vast.'
                : `Check in voor ${new Date(avond.begin).toDateString() === new Date(nu).toDateString() ? 'vanavond' : 'morgen'}`}
            </strong>
          </div>
          {!aanm.bevestigd && (
            <div className="knop-rij">
              <button className="knop knop-tweede" onClick={() => demo.jij({ type: 'bevestigen', avond: avond.id, komt: false })}>
                Toch niet
              </button>
              <button className="knop knop-primair" onClick={() => demo.jij({ type: 'bevestigen', avond: avond.id, komt: true })}>
                Inchecken
              </button>
            </div>
          )}
          {!aanm.bevestigd && <p className="klein">Kun je toch niet? Zeg het nu, dan krijgt iemand op de wachtlijst je plek.</p>}
        </div>
      )}

      {aanm && (
        <div className="kaart" style={{ gap: 6 }}>
          <strong>{aanm.status === 'wachtlijst' ? 'Je staat op de wachtlijst' : 'Je staat op de gastenlijst'}</strong>
          <p className="klein">
            {aanm.status === 'wachtlijst'
              ? 'Komt er een plek vrij, dan schuif je vanzelf door.'
              : open
                ? 'De deur is open. Kom binnen!'
                : 'Je krijgt bericht zodra de deur opengaat.'}
          </p>
          {!open && (
            <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
              <button className="knop-tekst knop" style={{ padding: '6px 0' }} onClick={() => downloadAgenda(avond, `${p.naam}avond`)}>
                Zet in agenda
              </button>
              <button className="knop-tekst knop" style={{ padding: '6px 0' }} onClick={() => demo.jij({ type: 'afmelden', avond: avond.id })}>
                Afmelden
              </button>
            </div>
          )}
        </div>
      )}

      {open && (
        <button className="knop knop-primair knop-blok" onClick={() => demo.jij({ type: 'binnenkomen', avond: avond.id })}>
          Ga naar binnen
        </button>
      )}

      {!open && (
        <button className="knop knop-rand knop-blok" onClick={() => demo.springNaar(avond.begin)}>
          Demo: zet de klok op {tijdTekst(avond.begin)}
        </button>
      )}

      {aanm && (
        <section aria-labelledby="gasten-kop" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div className="kop">
            <h2 id="gasten-kop" className="titel-klein">Wie komt er?</h2>
            <span className="klein">
              {mijnLikes.length} van {MAX_LIKES_PER_AVOND} likes
            </span>
          </div>
          <p className="klein">
            Een like betekent: <em>deze persoon lijkt me leuk voor een gesprekje</em>. Privé: niemand ziet wie jij liket. Wederzijdse likes stelt Mo
            als eerste aan elkaar voor.
          </p>
          {gasten.length === 0 && <p className="klein">Nog niemand op de lijst die bij je past.</p>}
          {gasten.map((g) => {
            const geliked = mijnLikes.includes(g.id);
            return (
              <div key={g.id} className="gast">
                <Avatar profiel={g} maat={52} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <strong style={{ fontFamily: 'var(--serif)', fontSize: 19, fontWeight: 500 }}>
                    {g.voornaam}, {g.leeftijd}
                  </strong>
                  <span className="klein" style={{ display: 'block' }}>{g.haakjes[0]}</span>
                </div>
                <button
                  className={`hart${geliked ? ' aan' : ''}`}
                  aria-pressed={geliked}
                  aria-label={geliked ? `Like voor ${g.voornaam} weghalen` : `${g.voornaam} liken`}
                  onClick={() => demo.jij(geliked ? { type: 'unlike', avond: avond.id, wie: g.id } : { type: 'like', avond: avond.id, wie: g.id })}
                >
                  <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      d="M12 21s-7.5-4.6-9.6-9.2C.9 8.3 3 4.5 6.7 4.5c2.1 0 3.6 1.1 4.3 2.4.7-1.3 2.2-2.4 4.3-2.4 3.7 0 5.8 3.8 4.3 7.3C19.5 16.4 12 21 12 21Z"
                      fill={geliked ? 'currentColor' : 'none'}
                      stroke="currentColor"
                      strokeWidth="1.8"
                    />
                  </svg>
                </button>
              </div>
            );
          })}
        </section>
      )}
    </main>
  );
}
