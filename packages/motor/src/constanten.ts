/**
 * Vaste spelregels van Mimic. Eén plek, zodat web, iOS en backend dezelfde getallen gebruiken.
 * Wijzig een getal alleen samen met ARCHITECTUUR.md (hoofdstuk Spelregels).
 */

export const MOTOR_VERSIE = 'motor-5dec-C';

const MINUUT = 60_000;
const UUR = 60 * MINUUT;

/** Een uitnodiging vervalt na 2 minuten zonder dubbel antwoord (oogcontact dat niet wordt beantwoord). */
export const UITNODIGING_GELDIG_MS = 2 * MINUUT;

/** Wie zo lang niets van zich laat horen (app dicht, geen verbinding), vertrekt automatisch. Een lopende kennismaking sluit dan neutraal. */
export const AFWEZIG_NA_MS = 15 * MINUUT;

/** Zo lang na het afronden kunnen beiden nog privé aangeven of ze verder willen. */
export const VERVOLG_KEUZE_TERMIJN_MS = 24 * UUR;

/** Hoeveel vervolgcontacten iemand tegelijk mag hebben. */
export const MAX_VERVOLGCONTACTEN = 3;

/** Hoe vaak Mo per kennismaking mag aanschuiven. */
export const MO_MAX_BEURTEN = 2;

/** Gespreksscore in pinda's/bonen/bandjes: 1 t/m 5. Lager dan de drempel laat Mo invliegen. */
export const SCORE_MIN = 1;
export const SCORE_MAX = 5;
export const MO_SCORE_DREMPEL = 3;

/** Na een afwijzing, verlopen uitnodiging of afgeronde kennismaking stelt Mimic hetzelfde paar zo lang niet opnieuw voor. Wederzijds bewaard gaat hier voor. */
export const AFKOELING_MS = 12 * UUR;

/** Drukte-meter: vanaf dit aantal mensen binnen gaat er een icoon (pinda, boon, bandje) bij. 0 t/m 5. Afstemmen op de pilot. */
export const DRUKTE_DREMPELS = [1, 4, 10, 20, 40] as const;

/** Onder dit aantal mensen binnen toont Mimic geen exacte aantallen, alleen het niveau. */
export const DRUKTE_MIN_VOOR_AANTAL = 5;

/* ---------------- Avonden ---------------- */

/** Zoveel mensen op de gastenlijst mag je per avond privé liken. */
export const MAX_LIKES_PER_AVOND = 7;

/**
 * Binnendruppelen: in de eerste minuut na openingstijd stelt Mo nog niemand voor, zodat iedereen die op tijd
 * komt binnen is en wederzijdse likes echt voorgaan. Daarna koppelt Mo direct.
 */
export const KOPPELEN_NA_OPENING_MS = 1 * MINUUT;

/** Herinneringen: de dag ervoor (vanaf dan kun je ook bevestigen) en een kwartier ervoor. */
export const HERINNERING_DAG_MS = 24 * UUR;
export const HERINNERING_KWARTIER_MS = 15 * MINUUT;

/** Wie zo vaak aangemeld was maar niet kwam (en niet afzei), staat achteraan op de wachtlijst. */
export const NIET_GEKOMEN_GRENS = 2;

/** Minimumleeftijd voor Mimic. */
export const MINIMUM_LEEFTIJD = 18;

/** Zo lang voor sluitingstijd roept Mo: laatste ronde! */
export const LAATSTE_RONDE_MS = 30 * MINUUT;

/**
 * Pilot Utrecht: de Kroeg op woensdag 20:00–22:30, voor heteroseksuelen:
 * 20 vrouwen die een man zoeken en 20 mannen die een vrouw zoeken.
 * Koffie (overdag) en Festival (weekend) volgen zodra de kroeg loopt.
 */
export const PILOT_AVOND = {
  plek: 'kroeg' as const,
  stad: 'Utrecht',
  middelpunt: { lat: 52.0907, lon: 5.1214 },
  straalKm: 20,
  leeftijdMin: 25,
  leeftijdMax: 45,
  weekdag: 3, // woensdag (0 = zondag)
  beginUur: 20,
  beginMinuut: 0,
  duurMinuten: 150,
  groepen: [
    { geslacht: 'vrouw' as const, zoekt: 'man' as const, plaatsen: 20 },
    { geslacht: 'man' as const, zoekt: 'vrouw' as const, plaatsen: 20 },
  ],
};
