'use client';

import { useEffect, useState } from 'react';
import { MAX_VERVOLGCONTACTEN, actieveKennismaking, isToegelaten, openUitnodiging } from '@mimic/motor';
import { JIJ, laatsteKennismaking } from '@/lib/demo';
import { useDemo } from '@/lib/useDemo';
import { Kennismakingchat, Vervolgchat } from './Chat';
import { DemoPaneel } from './DemoPaneel';
import { Avatar, MoWolk } from './onderdelen';
import { Afronding, Beginscherm, Binnen, PlekKiezen, Voorstel, ZoWerktMimic } from './Schermen';
import { Avondscherm } from './Avond';
import { Deur } from './Deur';
import { Zaal } from './Zaal';

type Tab = 'binnen' | 'contacten';

export default function MimicApp() {
  const { demo, staat } = useDemo();
  const [tab, zetTab] = useState<Tab>('binnen');
  const [vervolgId, zetVervolg] = useState<string>();
  const [paneel, zetPaneel] = useState(false);

  const w = staat.wereld;
  const k = actieveKennismaking(w, JIJ);
  const u = openUitnodiging(w, JIJ);
  const vorige = laatsteKennismaking(w, JIJ);
  const toonAfronding = !k && vorige?.status === 'afgerond' && !staat.afrondingGezien.includes(vorige.id);
  const vervolgen = Object.values(w.vervolgen).filter((v) => v.status === 'actief' && v.deelnemers.includes(JIJ));
  const vervolg = vervolgId ? w.vervolgen[vervolgId] : undefined;

  // Een nieuwe kennismaking of uitnodiging haalt je altijd terug naar binnen.
  useEffect(() => {
    if (k || u) {
      zetTab('binnen');
      zetVervolg(undefined);
    }
  }, [k?.id, u?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  // Meldingen verdwijnen vanzelf.
  useEffect(() => {
    const eerste = staat.toasts[0];
    if (!eerste) return;
    const t = setTimeout(() => demo.sluitToast(eerste.id), 5000);
    return () => clearTimeout(t);
  }, [staat.toasts, demo]);
  useEffect(() => {
    if (!staat.fout) return;
    const t = setTimeout(() => demo.sluitFout(), 3500);
    return () => clearTimeout(t);
  }, [staat.fout, demo]);

  let inhoud: React.ReactNode;
  let toonNav = true;
  if (!staat.gestart) {
    inhoud = <Beginscherm demo={demo} staat={staat} />;
    toonNav = false;
  } else if (tab === 'contacten') {
    inhoud =
      vervolg && vervolg.status === 'actief' ? (
        <Vervolgchat demo={demo} staat={staat} vervolg={vervolg} onTerug={() => zetVervolg(undefined)} />
      ) : (
        <main className="scherm">
          <h1 className="titel-klein">Contacten</h1>
          <p className="klein">
            {vervolgen.length} van {MAX_VERVOLGCONTACTEN} vervolgcontacten. Met wie het klikte, praat je hier verder, zonder je nummer te delen.
          </p>
          {vervolgen.length === 0 && <MoWolk tekst="Nog geen vervolgcontacten. Als jullie na een kennismaking allebei verder willen, vind je ze hier." />}
          {vervolgen.map((v) => {
            const anderId = v.deelnemers.find((d) => d !== JIJ)!;
            const ander = w.profielen[anderId]!;
            const laatste = v.berichten.at(-1);
            return (
              <button key={v.id} className="contact" onClick={() => zetVervolg(v.id)}>
                <Avatar profiel={ander} maat={48} />
                <span style={{ flex: 1, minWidth: 0 }}>
                  <strong style={{ fontFamily: 'var(--serif)', fontSize: 19, fontWeight: 500 }}>{ander.voornaam}</strong>
                  <span className="klein" style={{ display: 'block', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {laatste ? laatste.tekst : 'Nog geen berichten'}
                  </span>
                </span>
              </button>
            );
          })}
          {vervolgen.length > 0 && (
            <p className="klein">Tip van Mo: wil je later buiten Mimic verder? Deel dan bijvoorbeeld een gebruikersnaam in Signal in plaats van je telefoonnummer.</p>
          )}
        </main>
      );
  } else if (k) {
    inhoud = <Kennismakingchat demo={demo} staat={staat} kennismaking={k} />;
  } else if (toonAfronding && vorige) {
    inhoud = <Afronding demo={demo} staat={staat} kennismaking={vorige} onContacten={() => { demo.afrondingGezien(vorige.id); zetTab('contacten'); }} />;
  } else if (u) {
    inhoud = <Voorstel demo={demo} staat={staat} uitnodiging={u} />;
  } else if (w.aanwezig[JIJ]) {
    inhoud = <Binnen demo={demo} staat={staat} />;
  } else if (staat.gekozenPlek && staat.naarDeur && !isToegelaten(w, JIJ)) {
    inhoud = <Deur demo={demo} staat={staat} plek={staat.gekozenPlek} onTerug={() => demo.zetInstelling({ naarDeur: false })} />;
  } else if (staat.gekozenPlek && demo.avondVoor(staat.gekozenPlek)) {
    inhoud = (
      <Avondscherm
        demo={demo}
        staat={staat}
        avond={demo.avondVoor(staat.gekozenPlek)!}
        onTerug={() => demo.zetInstelling({ gekozenPlek: undefined })}
      />
    );
  } else {
    inhoud = <PlekKiezen demo={demo} staat={staat} />;
  }

  const moMelding = staat.moMeldingen[0];

  return (
    <div className="opstelling">
      <Zaal demo={demo} staat={staat} />
    <div className="app">
      {inhoud}

      {toonNav && (
        <nav className="nav" aria-label="Hoofdmenu">
          <button aria-current={tab === 'binnen' ? 'page' : undefined} onClick={() => { zetTab('binnen'); zetVervolg(undefined); }}>
            {k ? 'Gesprek' : 'Binnen'}
          </button>
          <button aria-current={tab === 'contacten' ? 'page' : undefined} onClick={() => zetTab('contacten')}>
            Contacten {vervolgen.length > 0 && <span className="teller">{vervolgen.length}</span>}
          </button>
        </nav>
      )}

      <div className="toasts" aria-live="polite">
        {moMelding && staat.gestart && staat.regelsGezien && (
          <MoWolk sleutel={moMelding.sleutel} onSluit={() => demo.sluitMoMelding(moMelding.id)} />
        )}
        {staat.fout && (
          <div className="toast toast-fout" role="alert">
            {staat.fout}
            <button onClick={() => demo.sluitFout()}>Oké</button>
          </div>
        )}
        {staat.toasts.slice(0, 2).map((t) => (
          <div key={t.id} className="toast">
            <img src="/mo/hoofd.png" alt="" style={{ width: 28, height: 28, objectFit: 'contain' }} />
            {t.tekst}
            <button onClick={() => demo.sluitToast(t.id)}>Oké</button>
          </div>
        ))}
      </div>

      {staat.gestart && !staat.regelsGezien && <ZoWerktMimic demo={demo} staat={staat} />}

      {!paneel && (
        <button className="demo-knop" onClick={() => zetPaneel(true)} aria-expanded={false}>
          Demo
        </button>
      )}
      {paneel && <DemoPaneel demo={demo} staat={staat} onSluit={() => zetPaneel(false)} />}
    </div>
    </div>
  );
}
