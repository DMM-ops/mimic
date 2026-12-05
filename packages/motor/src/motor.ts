import {
  AFKOELING_MS,
  AFWEZIG_NA_MS,
  HERINNERING_DAG_MS,
  HERINNERING_KWARTIER_MS,
  NIET_GEKOMEN_GRENS,
  KOPPELEN_NA_OPENING_MS,
  LAATSTE_RONDE_MS,
  MAX_LIKES_PER_AVOND,
  MAX_VERVOLGCONTACTEN,
  MO_MAX_BEURTEN,
  MO_SCORE_DREMPEL,
  SCORE_MAX,
  SCORE_MIN,
  UITNODIGING_GELDIG_MS,
  VERVOLG_KEUZE_TERMIJN_MS,
} from './constanten';
import {
  aanmeldingVan,
  bezettePlaatsen,
  gastenlijst,
  groepVoor,
  isOpen,
  isToegelaten,
  likeRang,
  likesVan,
  nietGekomenAantal,
  pastNietBijAvond,
  toelatingsTekorten,
} from './agenda';
import { isAfgekoeld, isGeblokkeerd, isWederzijdsBewaard, pastWederzijds, zijnVervolgcontact } from './matching';
import { moHaakje } from './mo';
import {
  MimicFout,
  type Aanmelding,
  type Aanwezigheid,
  type Actie,
  type Avond,
  type AfrondReden,
  type Gebeurtenis,
  type GebruikerId,
  type Kennismaking,
  type Profiel,
  type Tijd,
  type Uitkomst,
  type Uitnodiging,
  type Vervolg,
  type Wereld,
} from './types';

/**
 * De motor van Mimic: een pure functie (wereld, actie, nu) → (nieuwe wereld, gebeurtenissen).
 * Geen netwerk, geen klok, geen schermen. Web, iOS en de Supabase-backend volgen dezelfde regels.
 * Na elke actie verwerkt de motor ook verlopen tijden en zoekt nieuwe voorstellen (koppelen).
 */

export function leegWereld(profielen: Profiel[] = []): Wereld {
  return {
    profielen: Object.fromEntries(profielen.map((p) => [p.id, p])),
    avonden: {},
    toelating: {},
    aanmeldingen: [],
    likes: [],
    aanwezig: {},
    uitnodigingen: {},
    kennismakingen: {},
    vervolgen: {},
    blokkades: [],
    rapporten: [],
    bewaard: [],
    afkoelingen: [],
    teller: 0,
  };
}

export function voerUit(vorige: Wereld, actie: Actie, nu: Tijd): Uitkomst {
  const w = kloon(vorige);
  const g: Gebeurtenis[] = [];

  if (actie.type !== 'tik' && actie.type !== 'plan_avond' && actie.type !== 'beoordeel') {
    profiel(w, actie.door);
    const a = w.aanwezig[actie.door];
    if (a) a.laatstGezien = nu;
  }

  switch (actie.type) {
    case 'plan_avond': {
      const a = actie.avond;
      if (w.avonden[a.id]) throw new MimicFout('niet_toegestaan', `Avond ${a.id} bestaat al`);
      if (a.eind <= a.begin) throw new MimicFout('niet_toegestaan', 'Eindtijd moet na begintijd liggen');
      w.avonden[a.id] = { ...a, dagErvoorGemeld: false, kwartierErvoorGemeld: false, openGemeld: false, laatsteRondeGemeld: false, gesloten: false };
      break;
    }
    case 'vraag_toelating': {
      const tekort = toelatingsTekorten(profiel(w, actie.door));
      if (tekort.length) throw new MimicFout('profiel_onvolledig', `Nog nodig: ${tekort.join(', ')}`);
      if (isToegelaten(w, actie.door)) break;
      w.toelating[actie.door] = { status: 'in_beoordeling', tijd: nu };
      g.push({ type: 'toelating', voor: [actie.door], status: 'in_beoordeling' });
      g.push({ type: 'mo_uitleg', voor: [actie.door], sleutel: 'toelating_aangevraagd' });
      break;
    }
    case 'beoordeel': {
      profiel(w, actie.gebruiker);
      const status = actie.goedgekeurd ? 'goedgekeurd' : 'afgewezen';
      w.toelating[actie.gebruiker] = { status, tijd: nu, ...(actie.reden ? { reden: actie.reden } : {}) };
      g.push({ type: 'toelating', voor: [actie.gebruiker], status, ...(actie.reden ? { reden: actie.reden } : {}) });
      g.push({ type: 'mo_uitleg', voor: [actie.gebruiker], sleutel: actie.goedgekeurd ? 'toegelaten' : 'niet_toegelaten' });
      if (!actie.goedgekeurd) {
        // Afgewezen: aanmeldingen voor komende avonden vervallen.
        for (const x of w.aanmeldingen) {
          const av = w.avonden[x.avond];
          if (x.gebruiker === actie.gebruiker && x.status !== 'afgemeld' && av && !av.gesloten && w.aanwezig[actie.gebruiker]?.avond !== av.id) {
            meldAf(w, av, x, profiel(w, actie.gebruiker), g);
          }
        }
      }
      break;
    }
    case 'bevestigen': {
      const av = avond(w, actie.avond);
      const aanm = aanmeldingVan(w, av.id, actie.door);
      if (!aanm) throw new MimicFout('niet_aangemeld');
      if (av.gesloten || av.eind <= nu) throw new MimicFout('gesloten');
      if (nu < av.begin - HERINNERING_DAG_MS) throw new MimicFout('verkeerde_status', 'Bevestigen kan vanaf de dag ervoor');
      if (actie.komt) {
        aanm.bevestigd = true;
        g.push({ type: 'mo_uitleg', voor: [actie.door], sleutel: 'bevestigd' });
      } else {
        if (w.aanwezig[actie.door]?.avond === av.id) throw new MimicFout('verkeerde_status', 'Eerst naar buiten');
        meldAf(w, av, aanm, profiel(w, actie.door), g);
      }
      break;
    }
    case 'aanmelden': {
      const av = avond(w, actie.avond);
      if (av.gesloten || av.eind <= nu) throw new MimicFout('gesloten');
      if (!isToegelaten(w, actie.door)) throw new MimicFout('niet_toegelaten');
      const reden = pastNietBijAvond(av, profiel(w, actie.door));
      if (reden) throw new MimicFout('past_niet', reden);
      const groep = groepVoor(av, profiel(w, actie.door))!;
      if (aanmeldingVan(w, av.id, actie.door)) throw new MimicFout('al_aangemeld');
      const vrij = bezettePlaatsen(w, av, groep) < groep.plaatsen;
      w.aanmeldingen.push({ avond: av.id, gebruiker: actie.door, tijd: nu, status: vrij ? 'aangemeld' : 'wachtlijst', binnengelopen: false });
      g.push({ type: 'mo_uitleg', voor: [actie.door], sleutel: vrij ? 'aangemeld' : 'wachtlijst' });
      break;
    }
    case 'afmelden': {
      const av = avond(w, actie.avond);
      const aanm = aanmeldingVan(w, av.id, actie.door);
      if (!aanm) throw new MimicFout('niet_aangemeld');
      if (w.aanwezig[actie.door]?.avond === av.id) throw new MimicFout('verkeerde_status', 'Eerst naar buiten');
      meldAf(w, av, aanm, profiel(w, actie.door), g);
      break;
    }
    case 'like': {
      const av = avond(w, actie.avond);
      if (av.gesloten || av.eind <= nu) throw new MimicFout('gesloten');
      if (!aanmeldingVan(w, av.id, actie.door)) throw new MimicFout('niet_aangemeld');
      if (!gastenlijst(w, av.id, actie.door).some((p) => p.id === actie.wie)) throw new MimicFout('niet_toegestaan');
      if (likesVan(w, av.id, actie.door).includes(actie.wie)) break;
      if (likesVan(w, av.id, actie.door).length >= MAX_LIKES_PER_AVOND) throw new MimicFout('max_likes');
      w.likes.push({ avond: av.id, door: actie.door, wie: actie.wie });
      break;
    }
    case 'unlike':
      w.likes = w.likes.filter((l) => !(l.avond === actie.avond && l.door === actie.door && l.wie === actie.wie));
      break;
    case 'binnenkomen': {
      if (w.aanwezig[actie.door]) throw new MimicFout('al_binnen');
      const av = avond(w, actie.avond);
      if (!isOpen(av, nu)) throw new MimicFout('gesloten');
      if (!isToegelaten(w, actie.door)) throw new MimicFout('niet_toegelaten');
      const reden = pastNietBijAvond(av, profiel(w, actie.door));
      if (reden) throw new MimicFout('past_niet', reden);
      const groep = groepVoor(av, profiel(w, actie.door))!;
      let aanm = aanmeldingVan(w, av.id, actie.door);
      if (aanm?.status !== 'aangemeld') {
        // Binnenlopen kan alleen als er nog plek is; wie zich vooraf aanmeldde, gaat voor.
        if (bezettePlaatsen(w, av, groep) >= groep.plaatsen) throw new MimicFout('vol');
        if (aanm) aanm.status = 'aangemeld';
        else {
          aanm = { avond: av.id, gebruiker: actie.door, tijd: nu, status: 'aangemeld', binnengelopen: true };
          w.aanmeldingen.push(aanm);
        }
        g.push({ type: 'mo_uitleg', voor: [actie.door], sleutel: 'binnengelopen' });
      }
      aanm.binnenGeweest = true;
      w.aanwezig[actie.door] = {
        gebruiker: actie.door,
        avond: av.id,
        plek: av.plek,
        status: 'beschikbaar',
        wachtSinds: nu,
        laatstGezien: nu,
        niemandGemeld: false,
      };
      g.push({ type: 'mo_uitleg', voor: [actie.door], sleutel: 'een_tegelijk' });
      if (nu < av.begin + KOPPELEN_NA_OPENING_MS) {
        g.push({ type: 'mo_uitleg', voor: [actie.door], sleutel: 'binnendruppelen' });
        w.aanwezig[actie.door]!.niemandGemeld = true; // geen 'niemand beschikbaar' tijdens het binnendruppelen
      }
      meldWeerVrij(w, actie.door, g);
      break;
    }
    case 'pauzeren': {
      const a = binnen(w, actie.door);
      if (a.status !== 'beschikbaar') throw new MimicFout('verkeerde_status', `Pauzeren kan niet vanuit ${a.status}`);
      a.status = 'gepauzeerd';
      break;
    }
    case 'hervatten': {
      const a = binnen(w, actie.door);
      if (a.status !== 'gepauzeerd') throw new MimicFout('verkeerde_status', `Hervatten kan niet vanuit ${a.status}`);
      maakBeschikbaar(w, a, nu, g, true);
      break;
    }
    case 'vertrekken': {
      const a = binnen(w, actie.door);
      const k = actieveKennismaking(w, actie.door);
      if (k) sluitKennismaking(w, k, 'afgerond', actie.door, nu, g);
      const u = openUitnodiging(w, actie.door);
      delete w.aanwezig[a.gebruiker];
      if (u) trekIn(w, u, actie.door, nu, g);
      g.push({ type: 'vertrokken', voor: [actie.door] });
      break;
    }
    case 'hartslag':
      break;

    case 'antwoorden': {
      const u = w.uitnodigingen[actie.uitnodiging];
      if (!u) throw new MimicFout('onbekend', 'Onbekende uitnodiging');
      if (!u.deelnemers.includes(actie.door)) throw new MimicFout('geen_deelnemer');
      if (u.status !== 'open') throw new MimicFout('niet_actief', `Uitnodiging is ${u.status}`);
      if (actie.door in u.antwoorden) throw new MimicFout('al_gekozen');
      u.antwoorden[actie.door] = actie.ja;
      const [a, b] = u.deelnemers;
      if (!actie.ja) {
        u.status = 'afgewezen';
        voegAfkoelingToe(w, a, b, nu);
        for (const d of u.deelnemers) {
          const aw = w.aanwezig[d];
          if (aw) maakBeschikbaar(w, aw, nu, g, false);
        }
        g.push({ type: 'mo_uitleg', voor: [ander(u.deelnemers, actie.door)], sleutel: 'afgewezen' });
      } else if (u.antwoorden[a] === true && u.antwoorden[b] === true) {
        u.status = 'geaccepteerd';
        startKennismaking(w, u, nu, g);
      }
      break;
    }

    case 'bericht': {
      const k = actiefGesprek(w, actie.kennismaking, actie.door);
      const tekst = schoon(actie.tekst);
      const bericht = { id: nieuwId(w, 'b'), van: actie.door, tekst, tijd: nu };
      k.berichten.push(bericht);
      g.push({ type: 'bericht', voor: [...k.deelnemers], kennismaking: k.id, bericht });
      if (k.moActief && !k.reageerdeNaMo.includes(actie.door)) {
        k.reageerdeNaMo.push(actie.door);
        if (k.deelnemers.every((d) => k.reageerdeNaMo.includes(d))) {
          k.moActief = false;
          g.push({ type: 'mo_loopt_weg', voor: [...k.deelnemers], kennismaking: k.id });
        }
      }
      break;
    }
    case 'roep_mo': {
      const k = actiefGesprek(w, actie.kennismaking, actie.door);
      if (k.moActief) break; // Mo staat er al
      if (k.moBeurten >= MO_MAX_BEURTEN) {
        g.push({ type: 'mo_uitleg', voor: [actie.door], sleutel: 'mo_op' });
        break;
      }
      schuifMoAan(w, k, nu, g);
      break;
    }
    case 'score': {
      const k = actiefGesprek(w, actie.kennismaking, actie.door);
      if (!Number.isInteger(actie.waarde) || actie.waarde < SCORE_MIN || actie.waarde > SCORE_MAX) {
        throw new MimicFout('ongeldige_score');
      }
      k.scores[actie.door] = actie.waarde;
      // Onder de drempel vliegt Mo in, met dezelfde neutrale melding als bij roepen: de ander ziet niet waarom.
      if (actie.waarde < MO_SCORE_DREMPEL && !k.moActief && k.moBeurten < MO_MAX_BEURTEN) {
        schuifMoAan(w, k, nu, g);
      }
      break;
    }
    case 'afronden': {
      const k = actiefGesprek(w, actie.kennismaking, actie.door);
      sluitKennismaking(w, k, 'afgerond', actie.door, nu, g);
      break;
    }
    case 'kies_vervolg': {
      const k = w.kennismakingen[actie.kennismaking];
      if (!k) throw new MimicFout('onbekend', 'Onbekende kennismaking');
      if (!k.deelnemers.includes(actie.door)) throw new MimicFout('geen_deelnemer');
      if (k.status !== 'afgerond') throw new MimicFout('verkeerde_status', 'Eerst afronden');
      if (k.vervolgStatus === 'niet_mogelijk') throw new MimicFout('niet_toegestaan');
      if (k.vervolgStatus === 'verlopen') throw new MimicFout('termijn_voorbij');
      if (actie.door in k.vervolgKeuzes) throw new MimicFout('al_gekozen');
      k.vervolgKeuzes[actie.door] = actie.ja;
      const [a, b] = k.deelnemers;
      if (a in k.vervolgKeuzes && b in k.vervolgKeuzes) {
        if (k.vervolgKeuzes[a] && k.vervolgKeuzes[b]) {
          probeerVervolg(w, k, nu, g);
        } else {
          k.vervolgStatus = 'geen';
          g.push({ type: 'mo_uitleg', voor: [...k.deelnemers], sleutel: 'geen_vervolg' });
        }
      }
      break;
    }
    case 'vervolg_bericht': {
      const v = actiefVervolg(w, actie.vervolg, actie.door);
      const bericht = { id: nieuwId(w, 'b'), van: actie.door, tekst: schoon(actie.tekst), tijd: nu };
      v.berichten.push(bericht);
      g.push({ type: 'vervolg_bericht', voor: [...v.deelnemers], vervolg: v.id, bericht });
      break;
    }
    case 'vervolg_afronden': {
      const v = actiefVervolg(w, actie.vervolg, actie.door);
      v.status = 'afgerond';
      g.push({ type: 'vervolg_beeindigd', voor: [ander(v.deelnemers, actie.door)], vervolg: v.id });
      // Er is ruimte vrijgekomen: start een vervolg dat daarop wachtte.
      for (const k of Object.values(w.kennismakingen)) {
        if (k.vervolgStatus === 'wacht_op_ruimte' && k.deelnemers.includes(actie.door)) {
          probeerVervolg(w, k, nu, g);
        }
      }
      break;
    }
    case 'bewaar': {
      if (actie.wie === actie.door) throw new MimicFout('niet_toegestaan');
      profiel(w, actie.wie);
      const zagElkaar = Object.values(w.uitnodigingen).some(
        (u) => u.deelnemers.includes(actie.door) && u.deelnemers.includes(actie.wie),
      );
      if (!zagElkaar || isGeblokkeerd(w, actie.door, actie.wie)) throw new MimicFout('niet_toegestaan');
      if (!w.bewaard.some((x) => x.door === actie.door && x.wie === actie.wie)) {
        w.bewaard.push({ door: actie.door, wie: actie.wie });
      }
      const ander_ = w.aanwezig[actie.wie];
      if (ander_?.status === 'beschikbaar' && isWederzijdsBewaard(w, actie.door, actie.wie)) {
        g.push({ type: 'weer_vrij', voor: [actie.door], wie: actie.wie });
      }
      break;
    }
    case 'blokkeer':
      blokkeer(w, actie.door, actie.wie, nu, g);
      break;
    case 'meld':
      w.rapporten.push({
        id: nieuwId(w, 'r'),
        door: actie.door,
        wie: actie.wie,
        reden: actie.reden,
        ...(actie.kennismaking ? { kennismaking: actie.kennismaking } : {}),
        tijd: nu,
      });
      blokkeer(w, actie.door, actie.wie, nu, g);
      break;
    case 'tik':
      break;
  }

  verwerkTijd(w, nu, g);
  koppel(w, nu, g);
  return { wereld: w, gebeurtenissen: g };
}

/* ---------------- Tijd ---------------- */

function verwerkTijd(w: Wereld, nu: Tijd, g: Gebeurtenis[]): void {
  for (const av of Object.values(w.avonden)) {
    if (av.gesloten) continue;
    const gasten = Object.values(w.aanwezig).filter((a) => a.avond === av.id);
    const aangemeldNu = () => w.aanmeldingen.filter((x) => x.avond === av.id && x.status === 'aangemeld').map((x) => x.gebruiker);
    if (!av.dagErvoorGemeld && av.begin - HERINNERING_DAG_MS <= nu && nu < av.begin) {
      av.dagErvoorGemeld = true;
      const ids = aangemeldNu();
      if (ids.length) {
        g.push({ type: 'herinnering', voor: ids, avond: av.id, soort: 'dag_ervoor' });
        g.push({ type: 'mo_uitleg', voor: ids, sleutel: 'herinnering_dag' });
      }
    }
    if (!av.kwartierErvoorGemeld && av.begin - HERINNERING_KWARTIER_MS <= nu && nu < av.begin) {
      av.kwartierErvoorGemeld = true;
      const ids = aangemeldNu();
      if (ids.length) {
        g.push({ type: 'herinnering', voor: ids, avond: av.id, soort: 'kwartier_ervoor' });
        g.push({ type: 'mo_uitleg', voor: ids, sleutel: 'herinnering_kwartier' });
      }
    }
    if (!av.openGemeld && av.begin <= nu && nu < av.eind) {
      av.openGemeld = true;
      const aangemeld = w.aanmeldingen.filter((x) => x.avond === av.id && x.status === 'aangemeld').map((x) => x.gebruiker);
      if (aangemeld.length) {
        g.push({ type: 'avond_open', voor: aangemeld, avond: av.id });
        g.push({ type: 'mo_uitleg', voor: aangemeld, sleutel: 'avond_open' });
      }
    }
    if (!av.laatsteRondeGemeld && av.eind - LAATSTE_RONDE_MS <= nu && nu < av.eind) {
      av.laatsteRondeGemeld = true;
      if (gasten.length) g.push({ type: 'mo_uitleg', voor: gasten.map((a) => a.gebruiker), sleutel: 'laatste_ronde' });
    }
    if (nu >= av.eind) {
      // Sluitingstijd: gesprekken sluiten neutraal, iedereen gaat naar buiten. Vervolg kiezen kan nog.
      av.gesloten = true;
      for (const x of w.aanmeldingen) {
        if (x.avond === av.id && x.status === 'aangemeld' && !x.binnenGeweest) x.nietGekomen = true;
      }
      for (const a of gasten) {
        const k = actieveKennismaking(w, a.gebruiker);
        if (k) sluitKennismaking(w, k, 'sluitingstijd', null, nu, g);
        const u = openUitnodiging(w, a.gebruiker);
        if (u) u.status = 'ingetrokken';
      }
      for (const a of gasten) delete w.aanwezig[a.gebruiker];
      if (gasten.length) {
        const ids = gasten.map((a) => a.gebruiker);
        g.push({ type: 'avond_dicht', voor: ids, avond: av.id });
        g.push({ type: 'mo_uitleg', voor: ids, sleutel: 'sluitingstijd' });
        g.push({ type: 'vertrokken', voor: ids });
      }
    }
  }

  for (const u of Object.values(w.uitnodigingen)) {
    if (u.status !== 'open' || u.verlooptOp > nu) continue;
    u.status = 'verlopen';
    voegAfkoelingToe(w, u.deelnemers[0], u.deelnemers[1], nu);
    for (const d of u.deelnemers) {
      const a = w.aanwezig[d];
      if (!a) continue;
      if (u.antwoorden[d] === true) {
        maakBeschikbaar(w, a, nu, g, false);
        g.push({ type: 'mo_uitleg', voor: [d], sleutel: 'uitnodiging_verlopen' });
      } else {
        a.status = 'gepauzeerd';
        g.push({ type: 'mo_uitleg', voor: [d], sleutel: 'niet_beantwoord' });
      }
    }
  }

  for (const a of Object.values(w.aanwezig)) {
    if (nu - a.laatstGezien < AFWEZIG_NA_MS) continue;
    const k = actieveKennismaking(w, a.gebruiker);
    if (k) sluitKennismaking(w, k, 'afwezig', a.gebruiker, nu, g);
    const u = openUitnodiging(w, a.gebruiker);
    delete w.aanwezig[a.gebruiker];
    if (u) trekIn(w, u, a.gebruiker, nu, g);
    g.push({ type: 'mo_uitleg', voor: [a.gebruiker], sleutel: 'afwezig_vertrokken' });
    g.push({ type: 'vertrokken', voor: [a.gebruiker] });
  }

  for (const k of Object.values(w.kennismakingen)) {
    if (k.status !== 'afgerond' || (k.vervolgStatus !== 'open' && k.vervolgStatus !== 'wacht_op_ruimte')) continue;
    if (nu - (k.afgerondOp ?? nu) < VERVOLG_KEUZE_TERMIJN_MS) continue;
    k.vervolgStatus = 'verlopen';
    const jaZeggers = k.deelnemers.filter((d) => k.vervolgKeuzes[d] === true);
    if (jaZeggers.length) g.push({ type: 'mo_uitleg', voor: jaZeggers, sleutel: 'vervolg_verlopen' });
  }

  w.afkoelingen = w.afkoelingen.filter((x) => x.tot > nu);
}

/* ---------------- Koppelen ---------------- */

/**
 * Stelt beschikbare mensen op dezelfde avond aan elkaar voor. Alleen wederzijds passend, nooit geblokkeerd,
 * nooit iemand die al vervolgcontact is. Volgorde: wederzijds geliked, dan één van beiden liket,
 * dan andere passende mensen. Bij gelijke stand: wederzijds bewaard, dan langste wachttijd.
 */
function koppel(w: Wereld, nu: Tijd, g: Gebeurtenis[]): void {
  const vrij = Object.values(w.aanwezig)
    .filter((a) => a.status === 'beschikbaar')
    .sort((x, y) => x.wachtSinds - y.wachtSinds || x.gebruiker.localeCompare(y.gebruiker));

  type Paar = { a: Aanwezigheid; b: Aanwezigheid; rang: number; bewaard: number; wacht: number };
  const paren: Paar[] = [];
  for (let i = 0; i < vrij.length; i++) {
    for (let j = i + 1; j < vrij.length; j++) {
      const a = vrij[i]!;
      const b = vrij[j]!;
      if (a.avond !== b.avond) continue;
      const av = w.avonden[a.avond];
      if (av && nu < av.begin + KOPPELEN_NA_OPENING_MS) continue; // nog binnendruppelen
      if (!pastWederzijds(profiel(w, a.gebruiker), profiel(w, b.gebruiker))) continue;
      if (isGeblokkeerd(w, a.gebruiker, b.gebruiker) || zijnVervolgcontact(w, a.gebruiker, b.gebruiker)) continue;
      const bewaard = isWederzijdsBewaard(w, a.gebruiker, b.gebruiker);
      if (!bewaard && !isAfgekoeld(w, a.gebruiker, b.gebruiker, nu)) continue;
      paren.push({ a, b, rang: likeRang(w, a.avond, a.gebruiker, b.gebruiker), bewaard: bewaard ? 0 : 1, wacht: a.wachtSinds });
    }
  }
  paren.sort(
    (x, y) =>
      x.rang - y.rang ||
      x.bewaard - y.bewaard ||
      x.wacht - y.wacht ||
      x.b.wachtSinds - y.b.wachtSinds ||
      x.a.gebruiker.localeCompare(y.a.gebruiker) ||
      x.b.gebruiker.localeCompare(y.b.gebruiker),
  );

  const bezet = new Set<GebruikerId>();
  for (const { a, b } of paren) {
    if (bezet.has(a.gebruiker) || bezet.has(b.gebruiker)) continue;
    const u: Uitnodiging = {
      id: nieuwId(w, 'u'),
      deelnemers: [a.gebruiker, b.gebruiker],
      aangemaakt: nu,
      verlooptOp: nu + UITNODIGING_GELDIG_MS,
      antwoorden: {},
      status: 'open',
    };
    w.uitnodigingen[u.id] = u;
    a.status = 'uitgenodigd';
    b.status = 'uitgenodigd';
    bezet.add(a.gebruiker).add(b.gebruiker);
    g.push({ type: 'uitnodiging', voor: [...u.deelnemers], uitnodiging: u.id });
  }

  for (const a of vrij) {
    if (!bezet.has(a.gebruiker) && a.status === 'beschikbaar' && !a.niemandGemeld) {
      a.niemandGemeld = true;
      g.push({ type: 'mo_uitleg', voor: [a.gebruiker], sleutel: 'niemand_beschikbaar' });
    }
  }
}

/* ---------------- Kennismaking ---------------- */

function startKennismaking(w: Wereld, u: Uitnodiging, nu: Tijd, g: Gebeurtenis[]): void {
  for (const d of u.deelnemers) {
    // Harde regel: nooit twee actieve kennismakingen. De backend borgt dit ook met een databaseconstraint.
    if (actieveKennismaking(w, d)) throw new MimicFout('niet_toegestaan', `${d} heeft al een kennismaking`);
  }
  const eerste = w.aanwezig[u.deelnemers[0]];
  const k: Kennismaking = {
    id: nieuwId(w, 'k'),
    deelnemers: [...u.deelnemers],
    plek: eerste?.plek ?? 'kroeg',
    gestart: nu,
    status: 'actief',
    berichten: [],
    moBeurten: 0,
    moActief: false,
    reageerdeNaMo: [],
    scores: {},
    vervolgKeuzes: {},
    vervolgStatus: 'open',
  };
  w.kennismakingen[k.id] = k;
  for (const d of k.deelnemers) {
    const a = w.aanwezig[d];
    if (a) a.status = 'in_gesprek';
  }
  g.push({ type: 'kennismaking_gestart', voor: [...k.deelnemers], kennismaking: k.id });
}

function schuifMoAan(w: Wereld, k: Kennismaking, nu: Tijd, g: Gebeurtenis[]): void {
  const [a, b] = k.deelnemers.map((d) => profiel(w, d)) as [Profiel, Profiel];
  const bericht = { id: nieuwId(w, 'b'), van: 'mo' as const, tekst: moHaakje(a, b, k.moBeurten), tijd: nu };
  k.berichten.push(bericht);
  k.moBeurten += 1;
  k.moActief = true;
  k.reageerdeNaMo = [];
  g.push({ type: 'mo_schuift_aan', voor: [...k.deelnemers], kennismaking: k.id, bericht });
}

/**
 * Sluit een kennismaking. Wie weggaat ziet de keuze voor vervolg; de ander ziet altijd
 * alleen 'Bedankt voor het gesprek', welke reden er ook was.
 */
function sluitKennismaking(
  w: Wereld,
  k: Kennismaking,
  reden: AfrondReden,
  door: GebruikerId | null,
  nu: Tijd,
  g: Gebeurtenis[],
): void {
  k.status = 'afgerond';
  k.afgerondOp = nu;
  k.reden = reden;
  k.moActief = false;
  k.vervolgStatus = reden === 'geblokkeerd' ? 'niet_mogelijk' : 'open';
  voegAfkoelingToe(w, k.deelnemers[0], k.deelnemers[1], nu);

  for (const d of k.deelnemers) {
    const a = w.aanwezig[d];
    if (a && a.status === 'in_gesprek') a.status = 'gepauzeerd';
  }
  const anderen = k.deelnemers.filter((d) => d !== door);
  g.push({ type: 'bedankt_voor_het_gesprek', voor: anderen, kennismaking: k.id });
  if (reden !== 'geblokkeerd') {
    g.push({ type: 'mo_uitleg', voor: [...k.deelnemers], sleutel: 'afronden_kies_vervolg' });
  }
}

function probeerVervolg(w: Wereld, k: Kennismaking, nu: Tijd, g: Gebeurtenis[]): void {
  if (isGeblokkeerd(w, k.deelnemers[0], k.deelnemers[1])) {
    k.vervolgStatus = 'niet_mogelijk';
    return;
  }
  const vol = k.deelnemers.filter((d) => aantalVervolg(w, d) >= MAX_VERVOLGCONTACTEN);
  if (vol.length) {
    if (k.vervolgStatus !== 'wacht_op_ruimte') {
      g.push({ type: 'mo_uitleg', voor: vol, sleutel: 'eerst_vervolg_afronden' });
    }
    k.vervolgStatus = 'wacht_op_ruimte';
    return;
  }
  const v: Vervolg = {
    id: nieuwId(w, 'v'),
    deelnemers: [...k.deelnemers],
    vanKennismaking: k.id,
    gestart: nu,
    status: 'actief',
    berichten: [],
  };
  w.vervolgen[v.id] = v;
  k.vervolgStatus = 'gestart';
  g.push({ type: 'vervolg_gestart', voor: [...v.deelnemers], vervolg: v.id });
}

/* ---------------- Blokkeren ---------------- */

function blokkeer(w: Wereld, door: GebruikerId, wie: GebruikerId, nu: Tijd, g: Gebeurtenis[]): void {
  if (door === wie) throw new MimicFout('niet_toegestaan');
  profiel(w, wie);
  if (!w.blokkades.some((x) => x.door === door && x.wie === wie)) w.blokkades.push({ door, wie, tijd: nu });

  for (const u of Object.values(w.uitnodigingen)) {
    if (u.status === 'open' && u.deelnemers.includes(door) && u.deelnemers.includes(wie)) trekIn(w, u, door, nu, g);
  }
  for (const k of Object.values(w.kennismakingen)) {
    if (!(k.deelnemers.includes(door) && k.deelnemers.includes(wie))) continue;
    if (k.status === 'actief') sluitKennismaking(w, k, 'geblokkeerd', door, nu, g);
    else if (k.vervolgStatus === 'open' || k.vervolgStatus === 'wacht_op_ruimte') k.vervolgStatus = 'niet_mogelijk';
  }
  for (const v of Object.values(w.vervolgen)) {
    if (v.status === 'actief' && v.deelnemers.includes(door) && v.deelnemers.includes(wie)) {
      v.status = 'afgerond';
      g.push({ type: 'vervolg_beeindigd', voor: [wie], vervolg: v.id });
    }
  }
  w.bewaard = w.bewaard.filter((x) => !((x.door === door && x.wie === wie) || (x.door === wie && x.wie === door)));
  g.push({ type: 'mo_uitleg', voor: [door], sleutel: 'geblokkeerd' });
}

/* ---------------- Hulpfuncties ---------------- */

/** De wereld is gewone JSON; zo werkt het kopiëren ook in React Native (Hermes). */
function kloon<T>(x: T): T {
  return JSON.parse(JSON.stringify(x)) as T;
}

function profiel(w: Wereld, id: GebruikerId): Profiel {
  const p = w.profielen[id];
  if (!p) throw new MimicFout('onbekend_profiel', `Onbekend profiel ${id}`);
  return p;
}

function avond(w: Wereld, id: string): Avond {
  const a = w.avonden[id];
  if (!a) throw new MimicFout('onbekend', `Onbekende avond ${id}`);
  return a;
}

/** Afmelden (ook "Toch niet" op de dag zelf): likes vervallen en de wachtlijst schuift door. */
function meldAf(w: Wereld, av: Avond, aanm: Aanmelding, p: Profiel, g: Gebeurtenis[]): void {
  const wasAangemeld = aanm.status === 'aangemeld';
  aanm.status = 'afgemeld';
  w.likes = w.likes.filter((l) => !(l.avond === av.id && l.door === aanm.gebruiker));
  if (wasAangemeld) schuifDoor(w, av, p, g);
}

/** Er komt een plaats vrij: de eerste op de wachtlijst in dezelfde groep schuift door. */
function schuifDoor(w: Wereld, av: Avond, vertrekker: Profiel, g: Gebeurtenis[]): void {
  const groep = groepVoor(av, vertrekker);
  if (!groep || bezettePlaatsen(w, av, groep) >= groep.plaatsen) return;
  const volgende = w.aanmeldingen
    .filter((x) => x.avond === av.id && x.status === 'wachtlijst')
    .filter((x) => {
      const p = w.profielen[x.gebruiker];
      return p !== undefined && groepVoor(av, p) === groep;
    })
    // Wie vaker niet kwam zonder af te zeggen, staat achteraan; verder wie zich het eerst aanmeldde.
    .sort(
      (x, y) =>
        Number(nietGekomenAantal(w, x.gebruiker) >= NIET_GEKOMEN_GRENS) - Number(nietGekomenAantal(w, y.gebruiker) >= NIET_GEKOMEN_GRENS) ||
        x.tijd - y.tijd,
    )[0];
  if (!volgende) return;
  volgende.status = 'aangemeld';
  g.push({ type: 'mo_uitleg', voor: [volgende.gebruiker], sleutel: 'van_wachtlijst' });
}

function binnen(w: Wereld, id: GebruikerId): Aanwezigheid {
  const a = w.aanwezig[id];
  if (!a) throw new MimicFout('niet_binnen');
  return a;
}

function nieuwId(w: Wereld, prefix: string): string {
  w.teller += 1;
  return `${prefix}-${w.teller}`;
}

function ander(paar: [GebruikerId, GebruikerId], id: GebruikerId): GebruikerId {
  return paar[0] === id ? paar[1] : paar[0];
}

function schoon(tekst: string): string {
  const t = tekst.trim();
  if (!t) throw new MimicFout('lege_tekst');
  return t;
}

export function actieveKennismaking(w: Wereld, id: GebruikerId): Kennismaking | undefined {
  return Object.values(w.kennismakingen).find((k) => k.status === 'actief' && k.deelnemers.includes(id));
}

export function openUitnodiging(w: Wereld, id: GebruikerId): Uitnodiging | undefined {
  return Object.values(w.uitnodigingen).find((u) => u.status === 'open' && u.deelnemers.includes(id));
}

export function aantalVervolg(w: Wereld, id: GebruikerId): number {
  return Object.values(w.vervolgen).filter((v) => v.status === 'actief' && v.deelnemers.includes(id)).length;
}

function actiefGesprek(w: Wereld, id: string, door: GebruikerId): Kennismaking {
  const k = w.kennismakingen[id];
  if (!k) throw new MimicFout('onbekend', 'Onbekende kennismaking');
  if (!k.deelnemers.includes(door)) throw new MimicFout('geen_deelnemer');
  if (k.status !== 'actief') throw new MimicFout('niet_actief');
  return k;
}

function actiefVervolg(w: Wereld, id: string, door: GebruikerId): Vervolg {
  const v = w.vervolgen[id];
  if (!v) throw new MimicFout('onbekend', 'Onbekend vervolg');
  if (!v.deelnemers.includes(door)) throw new MimicFout('geen_deelnemer');
  if (v.status !== 'actief') throw new MimicFout('niet_actief');
  return v;
}

function voegAfkoelingToe(w: Wereld, a: GebruikerId, b: GebruikerId, nu: Tijd): void {
  w.afkoelingen.push({ paar: [a, b], tot: nu + AFKOELING_MS });
}

/** Zet iemand op beschikbaar. Nieuwe wachttijd alleen als iemand opnieuw begint (binnenkomen, hervatten). */
function maakBeschikbaar(w: Wereld, a: Aanwezigheid, nu: Tijd, g: Gebeurtenis[], nieuweWachttijd: boolean): void {
  a.status = 'beschikbaar';
  a.niemandGemeld = false;
  if (nieuweWachttijd) a.wachtSinds = nu;
  meldWeerVrij(w, a.gebruiker, g);
}

/** Alleen wie wederzijds bewaard is of vervolgcontact heeft, hoort dat iemand weer vrij is. */
function meldWeerVrij(w: Wereld, id: GebruikerId, g: Gebeurtenis[]): void {
  for (const ander_ of Object.values(w.aanwezig)) {
    const b = ander_.gebruiker;
    if (b === id || isGeblokkeerd(w, id, b)) continue;
    if (isWederzijdsBewaard(w, id, b) || zijnVervolgcontact(w, id, b)) {
      g.push({ type: 'weer_vrij', voor: [b], wie: id });
    }
  }
}

/**
 * Trekt een open uitnodiging in (vertrekken, afwezig, blokkeren). Wie nog binnen is wordt weer beschikbaar;
 * alleen de ander krijgt uitleg. Wie vertrekt is al uit 'aanwezig' gehaald voordat dit wordt aangeroepen.
 */
function trekIn(w: Wereld, u: Uitnodiging, door: GebruikerId, nu: Tijd, g: Gebeurtenis[]): void {
  u.status = 'ingetrokken';
  voegAfkoelingToe(w, u.deelnemers[0], u.deelnemers[1], nu);
  for (const d of u.deelnemers) {
    const a = w.aanwezig[d];
    if (!a || a.status !== 'uitgenodigd') continue;
    maakBeschikbaar(w, a, nu, g, false);
    if (d !== door) g.push({ type: 'mo_uitleg', voor: [d], sleutel: 'uitnodiging_verlopen' });
  }
}
