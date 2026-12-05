'use client';

import { toelatingsTekorten, type Plek } from '@mimic/motor';
import { JIJ, type Demo, type DemoStaat } from '@/lib/demo';
import { PLEKKEN } from '@/lib/plekken';
import { MoWolk } from './onderdelen';

const HUISREGELS = [
  ['Echt jij', 'Een recente foto waarop je gezicht goed te zien is. Geen zonnebril, geen groepsfoto.'],
  ['Respect', 'Geen grofheid, geen geld vragen, geen screenshots van gesprekken delen.'],
  ['Eén gesprek tegelijk', 'Weglopen mag altijd. Ghosten niet: rond netjes af.'],
  ['Kom je niet?', 'Zeg op tijd af, dan krijgt iemand op de wachtlijst je plek.'],
] as const;

/**
 * Kong de gorilla, de uitsmijter van Mimic. Checkt echtheid, volledigheid en de huisregels.
 * Nooit uiterlijk. Afwijzen gebeurt altijd met een uitlegbare reden.
 */
export function Deur({ demo, staat, plek, onTerug }: { demo: Demo; staat: DemoStaat; plek: Plek; onTerug: () => void }) {
  const p = PLEKKEN[plek];
  const toelating = staat.wereld.toelating[JIJ];
  const tekort = toelatingsTekorten(staat.wereld.profielen[JIJ]!);
  const bezig = toelating?.status === 'in_beoordeling';

  return (
    <main className={`scherm sfeer-${plek}`}>
      <div className="kop">
        <button className="ikoonknop" onClick={onTerug} aria-label="Terug naar plek kiezen">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
            <path d="m15 18-6-6 6-6" />
          </svg>
        </button>
        <span className="status-pil pauze">Bij de deur</span>
      </div>

      <div className="hero-mo">
        <img src={p.kong} alt="Kong de gorilla, de uitsmijter van Mimic" style={{ height: 210 }} />
      </div>

      {!toelating && (
        <>
          <MoWolk
            spreker="kong"
            tekst={`Hoi, ik ben Kong. Voordat je de ${p.naam.toLowerCase()} in gaat, kijk ik even naar je profiel. Ik let op echtheid en gedrag. Niet op uiterlijk.`}
          />
          <section className="kaart" aria-labelledby="huisregels">
            <h2 id="huisregels" className="titel-klein">De huisregels</h2>
            <ol className="uitleg">
              {HUISREGELS.map(([kop, tekst], i) => (
                <li key={kop}>
                  <span className="stip" aria-hidden="true">{i + 1}</span>
                  <span>
                    <strong>{kop.endsWith('?') ? kop : `${kop}.`}</strong> {tekst}
                  </span>
                </li>
              ))}
            </ol>
          </section>
          {tekort.length > 0 && <p className="klein">Nog nodig in je profiel: {tekort.join(', ')}.</p>}
          <button
            className="knop knop-primair knop-blok"
            disabled={tekort.length > 0}
            onClick={() => demo.jij({ type: 'vraag_toelating' })}
          >
            Akkoord, laat Kong kijken
          </button>
        </>
      )}

      {bezig && <MoWolk spreker="kong" sleutel="toelating_aangevraagd" />}

      {toelating?.status === 'afgewezen' && (
        <>
          <MoWolk spreker="kong" tekst={`Zo kan ik je nog niet binnenlaten. ${toelating.reden ?? ''}`} />
          <p className="klein">In de echte app pas je hier je profiel aan. In de demo kun je het meteen opnieuw vragen.</p>
          <button
            className="knop knop-primair knop-blok"
            onClick={() => {
              demo.zetInstelling({ kongWijstAf: false });
              demo.jij({ type: 'vraag_toelating' });
            }}
          >
            Opnieuw laten kijken
          </button>
        </>
      )}
    </main>
  );
}
