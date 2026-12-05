'use client';

import { PLEKKEN } from '@/lib/plekken';
import { HERINNERING_DAG_MS, HERINNERING_KWARTIER_MS, LAATSTE_RONDE_MS, MOTOR_VERSIE, actieveKennismaking, isOpen, openUitnodiging } from '@mimic/motor';
import { JIJ, SPEELBAAR, WEB_VERSIE, laatsteKennismaking, type Demo, type DemoStaat } from '@/lib/demo';

const STATUS: Record<string, string> = {
  beschikbaar: 'wacht',
  gepauzeerd: 'pauze',
  uitgenodigd: 'uitgenodigd',
  in_gesprek: 'in gesprek',
};

/**
 * Demopaneel: speel de andere persoon, zet de tijd vooruit en laat mensen binnenkomen.
 * Alleen voor het prototype; verdwijnt zodra er echte accounts zijn.
 */
export function DemoPaneel({ demo, staat, onSluit }: { demo: Demo; staat: DemoStaat; onSluit: () => void }) {
  const w = staat.wereld;
  const anderId = demo.tegenpartij();
  const ander = anderId ? w.profielen[anderId] : undefined;
  const u = openUitnodiging(w, JIJ);
  const k = actieveKennismaking(w, JIJ);
  const vorige = !k ? laatsteKennismaking(w, JIJ) : undefined;
  const plek = w.aanwezig[JIJ]?.plek ?? staat.gekozenPlek ?? 'kroeg';
  const kroeg = demo.avondVoor(plek);
  const kanVervolgKiezen = vorige?.status === 'afgerond' && vorige.vervolgStatus === 'open' && anderId && !(anderId in vorige.vervolgKeuzes);

  return (
    <aside className="demo-paneel" aria-label="Demopaneel">
      <div className="kop">
        <h2>Demopaneel</h2>
        <button className="d" onClick={onSluit} style={{ border: 0, borderRadius: 10, background: '#1d3a50', color: '#e8f1f8', minHeight: 38, padding: '8px 12px', cursor: 'pointer' }}>
          Sluiten
        </button>
      </div>
      <p style={{ margin: '6px 0 0', color: '#8fb3cc' }}>
        Jij bent {w.profielen[JIJ]?.voornaam}. Hier speel je de ander en de rest van de zaal. Dit paneel is alleen voor de beheerder.
      </p>

      <h3>Beheer: bekijk de app als</h3>
      <div className="rij">
        {SPEELBAAR.map((s) => (
          <button key={s.id} className={`d${JIJ === s.id ? ' aan' : ''}`} onClick={() => JIJ !== s.id && demo.reset(s.id)}>
            {s.label}
          </button>
        ))}
      </div>
      <p style={{ margin: '6px 0 0', color: '#8fb3cc', fontSize: 12 }}>Wisselen begint de demo opnieuw.</p>

      <h3>De ander{ander ? `: ${ander.voornaam}` : ''}</h3>
      {!ander && <p style={{ margin: 0 }}>Nog niemand. Ga naar binnen; Daan komt na een paar seconden binnen.</p>}
      {ander && (
        <div className="rij">
          {u && !(anderId! in u.antwoorden) && (
            <>
              <button className="d" onClick={() => demo.ander({ type: 'antwoorden', uitnodiging: u.id, ja: true })}>Zegt ja</button>
              <button className="d" onClick={() => demo.ander({ type: 'antwoorden', uitnodiging: u.id, ja: false })}>Zegt nee</button>
            </>
          )}
          {k && (
            <>
              <button className="d" onClick={() => demo.ander({ type: 'bericht', kennismaking: k.id, tekst: demo.volgendeZin(anderId!) })}>Stuurt bericht</button>
              <button className="d" onClick={() => demo.ander({ type: 'roep_mo', kennismaking: k.id })}>Roept Mo</button>
              <button className="d" onClick={() => demo.ander({ type: 'afronden', kennismaking: k.id })}>Rondt af</button>
              <button className="d" onClick={() => demo.ander({ type: 'blokkeer', wie: JIJ })}>Blokkeert jou</button>
            </>
          )}
          {kanVervolgKiezen && (
            <>
              <button className="d" onClick={() => demo.ander({ type: 'kies_vervolg', kennismaking: vorige!.id, ja: true })}>Wil verder</button>
              <button className="d" onClick={() => demo.ander({ type: 'kies_vervolg', kennismaking: vorige!.id, ja: false })}>Wil niet verder</button>
            </>
          )}
          <button className={`d${staat.stil[anderId!] ? ' aan' : ''}`} onClick={() => demo.zetStil(anderId!, !staat.stil[anderId!])}>
            {staat.stil[anderId!] ? 'Verbinding terug' : 'Verbinding weg'}
          </button>
        </div>
      )}

      <h3>Kong bij de deur</h3>
      <label>
        <input type="checkbox" checked={staat.kongWijstAf} onChange={(e) => demo.zetInstelling({ kongWijstAf: e.target.checked })} />
        Kong wijst mijn volgende aanvraag af (om te testen)
      </label>

      <h3>Automatisch</h3>
      <label>
        <input type="checkbox" checked={staat.auto} onChange={(e) => demo.zetInstelling({ auto: e.target.checked })} />
        Anderen reageren vanzelf
      </label>
      <label>
        <input type="checkbox" checked={staat.anderZegtJa} onChange={(e) => demo.zetInstelling({ anderZegtJa: e.target.checked })} />
        Op een voorstel met jou zegt de ander ja
      </label>
      <label>
        <input type="checkbox" checked={staat.anderWilVervolg} onChange={(e) => demo.zetInstelling({ anderWilVervolg: e.target.checked })} />
        Na afronden wil de ander verder
      </label>

      <h3>De {PLEKKEN[plek].moment.toLowerCase()}</h3>
      <div className="rij">
        {kroeg && !isOpen(kroeg, demo.nu()) && (
          <>
            <button className="d" onClick={() => demo.springNaar(kroeg.begin - HERINNERING_DAG_MS)}>Naar dag ervoor</button>
            <button className="d" onClick={() => demo.springNaar(kroeg.begin - HERINNERING_KWARTIER_MS)}>Naar kwartier ervoor</button>
            <button className="d" onClick={() => demo.springNaar(kroeg.begin)}>Klok naar openingstijd</button>
          </>
        )}
        {kroeg && isOpen(kroeg, demo.nu()) && (
          <>
            <button className="d" onClick={() => demo.springNaar(kroeg.eind - LAATSTE_RONDE_MS)}>Naar laatste ronde</button>
            <button className="d" onClick={() => demo.springNaar(kroeg.eind)}>Naar sluitingstijd</button>
          </>
        )}
      </div>

      <h3>Jij en de tijd</h3>
      <div className="rij">
        <button className={`d${staat.stil[JIJ] ? ' aan' : ''}`} onClick={() => demo.zetStil(JIJ, !staat.stil[JIJ])}>
          {staat.stil[JIJ] ? 'Mijn verbinding terug' : 'Mijn verbinding weg'}
        </button>
        <button className="d" onClick={() => demo.tijdVooruit(60_000)}>+1 min</button>
        <button className="d" onClick={() => demo.tijdVooruit(2 * 60_000)}>+2 min</button>
        <button className="d" onClick={() => demo.tijdVooruit(15 * 60_000)}>+15 min</button>
        <button className="d" onClick={() => demo.tijdVooruit(24 * 3_600_000)}>+1 dag</button>
      </div>

      <h3>Wie is er binnen</h3>
      <div className="mensen">
        {Object.values(w.profielen)
          .filter((p) => p.id !== JIJ)
          .map((p) => {
            const a = w.aanwezig[p.id];
            return (
              <div key={p.id} style={{ display: 'contents' }}>
                <span>
                  {p.voornaam} <span style={{ color: '#8fb3cc' }}>· {a ? `${STATUS[a.status]}${staat.stil[p.id] ? ', stil' : ''}` : 'buiten'}</span>
                </span>
                {a ? (
                  <button className="d" aria-label={`Laat ${p.voornaam} gaan`} onClick={() => demo.laatVertrekken(p.id)}>Laat gaan</button>
                ) : (
                  <button className="d" aria-label={`Laat ${p.voornaam} binnen`} onClick={() => demo.laatBinnenkomen(p.id)}>Laat binnen</button>
                )}
              </div>
            );
          })}
      </div>

      <h3>Zo test je alles</h3>
      <ul style={{ margin: 0, paddingLeft: 18, lineHeight: 1.5, color: '#c7dbe8' }}>
        <li><b>Kong:</b> kies een plek, lees de huisregels en laat Kong kijken. Na een paar seconden ben je binnen.</li>
        <li><b>Avond:</b> zet jezelf op de gastenlijst, like Daan (of als Daan: Noor), en zet de klok op openingstijd. Die liket jou ook: dat is je eerste voorstel.</li>
        <li><b>Herinneringen:</b> “Naar dag ervoor” geeft de vraag “Kom je morgen?”; “Toch niet” geeft je plek aan de wachtlijst.</li>
        <li><b>Dubbele ja:</b> ga binnen en zeg ja.</li>
        <li><b>Geen match:</b> zet “zegt ja” uit, of kies zelf nee.</li>
        <li><b>Verlopen:</b> zet automatisch uit, zeg ja, dan +2 min.</li>
        <li><b>Mo:</b> roep Mo, of geef 1 of 2 {''}pinda’s.</li>
        <li><b>Onderbreking:</b> “Verbinding weg” bij de ander, +15 min. Of je eigen verbinding, korter dan 15 min.</li>
        <li><b>Vervolg en max. 3:</b> rond af, kies ja; herhaal met anderen.</li>
        <li><b>Sluitingstijd:</b> “Naar laatste ronde”, dan “Naar sluitingstijd”.</li>
        <li><b>Blokkeren:</b> via ⋯ in de chat, of “Blokkeert jou”.</li>
      </ul>

      <h3>Logboek</h3>
      <div className="log" aria-live="off">
        {staat.logboek.slice().reverse().map((r, i) => (
          <div key={i}>{r}</div>
        ))}
      </div>

      <div className="rij" style={{ marginTop: 14, justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ color: '#8fb3cc', fontSize: 12 }}>
          {WEB_VERSIE} · {MOTOR_VERSIE}
        </span>
        <button className="d" onClick={() => demo.reset()}>Demo opnieuw</button>
      </div>
    </aside>
  );
}
