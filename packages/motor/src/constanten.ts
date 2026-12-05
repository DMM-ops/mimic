/**
 * Vaste spelregels van Mimic. Eén plek, zodat web, iOS en backend dezelfde getallen gebruiken.
 * Wijzig een getal alleen samen met ARCHITECTUUR.md (hoofdstuk Spelregels).
 */

export const MOTOR_VERSIE = 'motor-5dec-A';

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
