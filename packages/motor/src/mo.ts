import type { MoUitleg, Profiel } from './types';

/**
 * Wie zegt wat? Mo is de host binnen (welkom, voorstellen, gesprekken, uitleg). Kong de gorilla is de bouncer bij de deur:
 * toelating, gastenlijst, herinneringen, openen en sluiten. Kong heeft een discreet oortje en een V-embleem,
 * en draagt een portiersgilet in de Kroeg, een barista-schort bij Koffie en een crewvest op Festival.
 */
export type Spreker = 'mo' | 'kong';


/**
 * Mo, de spotlijster: de host van Mimic. Onzijdig, dus in teksten altijd 'Mo', nooit 'hij' of 'zij'.
 * Mo verstuurt nooit een bericht namens iemand en verzint geen overeenkomsten:
 * de haakjes komen letterlijk uit wat gebruikers zelf schreven.
 */

/** Korte uitleg in Mo's praatwolkje: wat er gebeurt en waarom. */
export const MO_UITLEG: Record<MoUitleg, string> = {
  toelating_aangevraagd: 'Even kijken. Ik check of je profiel echt en compleet is. Op uiterlijk let ik niet, op de huisregels wel.',
  toegelaten: 'Je staat goed. Welkom bij Mimic! Kies een sfeer en zet jezelf op de gastenlijst.',
  niet_toegelaten: 'Zo kan ik je nog niet binnenlaten. Pas je profiel aan en vraag het opnieuw.',
  herinnering_dag: 'Morgen gaat de deur open! Check even bij me in, dan houd ik je plek vast.',
  herinnering_kwartier: 'Over een kwartier gaat de deur open. Ik sta klaar.',
  bevestigd: 'Je bent ingecheckt. Tot straks bij de deur!',
  aangemeld:
    'Je staat op de lijst! Kijk wie er nog meer komt en like privé wie je leuk lijkt. Mo stelt wederzijdse likes als eerste aan elkaar voor.',
  wachtlijst:
    'Het is vol, dus je staat op de wachtlijst. Meldt iemand zich af, dan schuif je vanzelf door. Ik laat het je weten.',
  van_wachtlijst: 'Goed nieuws: er kwam een plek vrij. Je staat nu op de gastenlijst!',
  binnengelopen: 'Je liep zomaar binnen en er was nog plek. Kom erin!',
  avond_open: 'De deur is open! Kom binnen, Mo staat al klaar.',
  binnendruppelen:
    'Fijn dat je er bent! Iedereen druppelt nog even binnen. Over een minuutje stel ik iedereen voor, te beginnen met wie elkaar allebei geliked heeft.',
  laatste_ronde: 'Laatste ronde! Over een halfuur gaat de deur dicht. Loopt het gesprek goed? Denk alvast aan een vervolg.',
  sluitingstijd:
    'Sluitingstijd, mensen! Bedankt voor je komst. Wil je met iemand verder? Dat kun je nog 24 uur aangeven.',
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

/** Kong spreekt over de deur; Mo over alles binnen. */
export const UITLEG_SPREKER: Record<MoUitleg, Spreker> = {
  toelating_aangevraagd: 'kong',
  toegelaten: 'kong',
  niet_toegelaten: 'kong',
  herinnering_dag: 'kong',
  herinnering_kwartier: 'kong',
  bevestigd: 'kong',
  aangemeld: 'kong',
  wachtlijst: 'kong',
  van_wachtlijst: 'kong',
  binnengelopen: 'kong',
  avond_open: 'kong',
  sluitingstijd: 'kong',
  binnendruppelen: 'mo',
  laatste_ronde: 'mo',
  een_tegelijk: 'mo',
  uitnodiging_verlopen: 'mo',
  niet_beantwoord: 'mo',
  afgewezen: 'mo',
  niemand_beschikbaar: 'mo',
  eerst_vervolg_afronden: 'mo',
  afronden_kies_vervolg: 'mo',
  geen_vervolg: 'mo',
  vervolg_verlopen: 'mo',
  afwezig_vertrokken: 'mo',
  mo_op: 'mo',
  geblokkeerd: 'mo',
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
    return `Ik schuif even aan. ${ander.voornaam}, wat brengt jou hier vandaag?`;
  }
  return `Ik schuif even aan. ${wie.voornaam} schreef: "${haakje}". ${ander.voornaam}, wat vind jij daarvan?`;
}

/**
 * Aan de bar bij Mo: wie even geen gesprek heeft, krijgt van Mo een datingtip of een gespreksonderwerp.
 * Nooit iets over andere gasten.
 */
export const MO_BAR = {
  tips: [
    'Stel open vragen. "Wat" en "hoe" werken beter dan vragen waar je ja of nee op zegt.',
    'Haak in op iemands gesprekshaakje. Daar heeft die persoon zelf over nagedacht.',
    'Vertel ook iets over jezelf. Een gesprek is geen sollicitatie.',
    'Vraag door op wat iemand enthousiast maakt. Dan wordt het vanzelf leuk.',
    'Humor mag zeker, maar lach mét iemand, niet óm iemand.',
    'Klikt het niet? Rond vriendelijk af. Dat is netter dan stil worden.',
    'Wees gewoon jezelf. Wie bij je past, vindt precies dát leuk.',
    'Een korte zin met een vraag erachter houdt het gesprek gaande.',
  ],
  onderwerpen: [
    'Wat is je favoriete plek in de stad, en waarom?',
    'Wat heb je laatst voor het eerst gedaan?',
    'Waar kun je urenlang over praten?',
    'Wat is het leukste dat je deze week is overkomen?',
    'Welke reis staat nog op je lijstje?',
    'Wat doe je met een vrije dag zonder plannen?',
    'Welk talent heb je dat bijna niemand kent?',
    'Wat was je eerste concert?',
  ],
} as const;
