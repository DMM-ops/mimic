import type { MoUitleg, Profiel } from './types';

/**
 * Mo, de spotlijster: Mimic's wingman. Onzijdig, dus in teksten altijd 'Mo', nooit 'hij' of 'zij'.
 * Mo verstuurt nooit een bericht namens iemand en verzint geen overeenkomsten:
 * de haakjes komen letterlijk uit wat gebruikers zelf schreven.
 */

/** Korte uitleg in Mo's praatwolkje: wat er gebeurt en waarom. */
export const MO_UITLEG: Record<MoUitleg, string> = {
  aangemeld:
    'Je staat op de gastenlijst! Kijk wie er nog meer komt en like privé wie je leuk lijkt. Wederzijdse likes stel ik als eerste aan elkaar voor.',
  wachtlijst:
    'Het is vol, dus je staat op de wachtlijst. Meldt iemand zich af, dan schuif je vanzelf door. Ik laat het je weten.',
  van_wachtlijst: 'Goed nieuws: er kwam een plek vrij. Je staat nu op de gastenlijst!',
  binnengelopen: 'Je liep zomaar binnen en er was nog plek. Welkom!',
  avond_open: 'De deur is open! Kom binnen, dan stel ik je voor aan je likes.',
  binnendruppelen:
    'Fijn dat je er bent! Iedereen druppelt nog even binnen. Over een minuutje stel ik iedereen voor, te beginnen met wie elkaar allebei geliked heeft.',
  laatste_ronde: 'Laatste ronde! Over een halfuur gaat de deur dicht. Loopt het gesprek goed? Denk alvast aan een vervolg.',
  sluitingstijd:
    'Sluitingstijd! Bedankt voor je komst. Wil je met iemand verder? Dat kun je nog 24 uur aangeven.',
  een_tegelijk:
    'Hier praat je met één persoon tegelijk, net als aan de bar. Zo krijgt de ander je volle aandacht.',
  uitnodiging_verlopen:
    'Die uitnodiging is verlopen. Niet persoonlijk opvatten: misschien was de ander even weg. Je blijft gewoon binnen.',
  niet_beantwoord:
    'Je reageerde niet op tijd, dus ik heb je even op pauze gezet. Tik op Terug naar binnen als je weer zin hebt.',
  afgewezen:
    'Deze keer geen gesprek. Daar hoeft niemand iets over uit te leggen. Ik kijk wie er nog meer binnen is.',
  niemand_beschikbaar:
    'Er is nu even niemand vrij die bij je past. Blijf gerust binnen: ik meld het zodra er iemand binnenkomt.',
  eerst_vervolg_afronden:
    'Jullie willen allebei verder. Je hebt al 3 vervolgcontacten, dus rond er eerst één af. Zo blijft het overzichtelijk.',
  afronden_kies_vervolg:
    'Het gesprek is afgerond. Wil je verder praten? Geef het privé aan. Alleen als jullie allebei ja zeggen, gaat het verder.',
  geen_vervolg: 'Er komt geen vervolg. Dat gebeurt, ook in het echte leven. Op naar de volgende!',
  vervolg_verlopen: 'De tijd om voor een vervolg te kiezen is voorbij.',
  afwezig_vertrokken:
    'Je was een tijd weg, dus je bent naar buiten gelopen. Een lopend gesprek is netjes afgesloten.',
  mo_op: 'Ik ben in dit gesprek al twee keer aangeschoven. Nu is het aan jullie!',
  geblokkeerd: 'Geregeld. Jullie komen elkaar in Mimic niet meer tegen.',
};

/** De neutrale afsluiting die de ander ziet, ongeacht de reden. */
export const BEDANKT_TEKST = 'Bedankt voor het gesprek';

/**
 * Gescripte Mo-opening (demo). Beurt 0 gebruikt een haakje van de eerste deelnemer, beurt 1 van de tweede.
 * Het haakje is letterlijk wat de gebruiker zelf schreef.
 */
export function moHaakje(a: Profiel, b: Profiel, beurt: number): string {
  const [wie, ander] = beurt % 2 === 0 ? [a, b] : [b, a];
  const haakje = wie.haakjes[Math.floor(beurt / 2) % Math.max(wie.haakjes.length, 1)];
  if (!haakje) {
    return `Ik schuif even aan. ${ander.voornaam}, wat brengt jou hier vanavond?`;
  }
  return `Ik schuif even aan. ${wie.voornaam} schreef: "${haakje}". ${ander.voornaam}, wat vind jij daarvan?`;
}
