/**
 * Begrippen van Mimic. Bewust gescheiden: setting (plek), aanwezigheid, uitnodiging (voorstel),
 * kennismaking (eerste gesprek), vervolg (vervolgcontact). Geen schermlogica hier.
 */

export type GebruikerId = string;
export type Tijd = number; // milliseconden sinds epoch; de motor krijgt 'nu' altijd van buiten

export type Plek = 'koffie' | 'kroeg' | 'festival';

/** Privé matchingveld: nooit getoond, alleen gebruikt om wederzijds te matchen. */
export type Matchgeslacht = 'man' | 'vrouw' | 'nonbinair';

export interface Profiel {
  id: GebruikerId;
  voornaam: string;
  leeftijd: number;
  fotoUrl: string;
  /** Optioneel zichtbaar label en voornaamwoorden. Niet gebruikt voor matching. */
  genderLabel?: string;
  voornaamwoorden?: string;
  /** Privé: wie ben ik en wie wil ik ontmoeten. */
  matchgeslacht: Matchgeslacht;
  zoekt: Matchgeslacht[];
  leeftijdMin: number;
  leeftijdMax: number;
  /** Globale woonplek; nooit exact getoond. */
  regio: { lat: number; lon: number };
  maxAfstandKm: number;
  /** Persoonlijke gesprekshaakjes die de gebruiker zelf schreef. Mo gebruikt alleen deze. */
  haakjes: string[];
}

export type AanwezigheidStatus = 'beschikbaar' | 'gepauzeerd' | 'uitgenodigd' | 'in_gesprek';

export interface Aanwezigheid {
  gebruiker: GebruikerId;
  plek: Plek;
  status: AanwezigheidStatus;
  /** Sinds wanneer iemand wacht op een voorstel; langste wachttijd gaat voor. */
  wachtSinds: Tijd;
  laatstGezien: Tijd;
  /** Voorkomt dat 'niemand beschikbaar' bij elke tik opnieuw komt. */
  niemandGemeld: boolean;
}

export type UitnodigingStatus = 'open' | 'geaccepteerd' | 'afgewezen' | 'verlopen' | 'ingetrokken';

export interface Uitnodiging {
  id: string;
  deelnemers: [GebruikerId, GebruikerId];
  aangemaakt: Tijd;
  verlooptOp: Tijd;
  antwoorden: Record<GebruikerId, boolean>;
  status: UitnodigingStatus;
}

export interface Bericht {
  id: string;
  van: GebruikerId | 'mo';
  tekst: string;
  tijd: Tijd;
}

export type AfrondReden = 'afgerond' | 'afwezig' | 'geblokkeerd';
export type VervolgKeuzeStatus = 'open' | 'geen' | 'wacht_op_ruimte' | 'gestart' | 'verlopen' | 'niet_mogelijk';

export interface Kennismaking {
  id: string;
  deelnemers: [GebruikerId, GebruikerId];
  plek: Plek;
  gestart: Tijd;
  status: 'actief' | 'afgerond';
  afgerondOp?: Tijd;
  reden?: AfrondReden;
  berichten: Bericht[];
  /** Mo */
  moBeurten: number;
  moActief: boolean;
  /** Wie na het laatste Mo-bericht al iets zei; Mo loopt weg als beide hebben gereageerd. */
  reageerdeNaMo: GebruikerId[];
  /** Privé gespreksscore per deelnemer (1–5). Nooit zichtbaar voor de ander, nooit gebruikt voor matching. */
  scores: Record<GebruikerId, number>;
  /** Vervolg */
  vervolgKeuzes: Record<GebruikerId, boolean>;
  vervolgStatus: VervolgKeuzeStatus;
}

export interface Vervolg {
  id: string;
  deelnemers: [GebruikerId, GebruikerId];
  vanKennismaking: string;
  gestart: Tijd;
  status: 'actief' | 'afgerond';
  berichten: Bericht[];
}

export interface Blokkade { door: GebruikerId; wie: GebruikerId; tijd: Tijd }
export interface Rapport { id: string; door: GebruikerId; wie: GebruikerId; reden: string; kennismaking?: string; tijd: Tijd }
/** Privé 'bewaard': alleen wederzijds bewaard levert een signaal 'weer vrij' op. */
export interface Bewaard { door: GebruikerId; wie: GebruikerId }
export interface Afkoeling { paar: [GebruikerId, GebruikerId]; tot: Tijd }

export interface Wereld {
  profielen: Record<GebruikerId, Profiel>;
  aanwezig: Record<GebruikerId, Aanwezigheid>;
  uitnodigingen: Record<string, Uitnodiging>;
  kennismakingen: Record<string, Kennismaking>;
  vervolgen: Record<string, Vervolg>;
  blokkades: Blokkade[];
  rapporten: Rapport[];
  bewaard: Bewaard[];
  afkoelingen: Afkoeling[];
  teller: number;
}

/* ---------------- Acties ---------------- */

export type Actie =
  | { type: 'binnenkomen'; door: GebruikerId; plek: Plek }
  | { type: 'pauzeren'; door: GebruikerId }
  | { type: 'hervatten'; door: GebruikerId }
  | { type: 'vertrekken'; door: GebruikerId }
  | { type: 'hartslag'; door: GebruikerId }
  | { type: 'antwoorden'; door: GebruikerId; uitnodiging: string; ja: boolean }
  | { type: 'bericht'; door: GebruikerId; kennismaking: string; tekst: string }
  | { type: 'roep_mo'; door: GebruikerId; kennismaking: string }
  | { type: 'score'; door: GebruikerId; kennismaking: string; waarde: number }
  | { type: 'afronden'; door: GebruikerId; kennismaking: string }
  | { type: 'kies_vervolg'; door: GebruikerId; kennismaking: string; ja: boolean }
  | { type: 'vervolg_bericht'; door: GebruikerId; vervolg: string; tekst: string }
  | { type: 'vervolg_afronden'; door: GebruikerId; vervolg: string }
  | { type: 'bewaar'; door: GebruikerId; wie: GebruikerId }
  | { type: 'blokkeer'; door: GebruikerId; wie: GebruikerId }
  | { type: 'meld'; door: GebruikerId; wie: GebruikerId; reden: string; kennismaking?: string }
  | { type: 'tik' };

/* ---------------- Gebeurtenissen (wat de interface toont) ---------------- */

export type MoUitleg =
  | 'een_tegelijk'
  | 'uitnodiging_verlopen'
  | 'niet_beantwoord'
  | 'afgewezen'
  | 'niemand_beschikbaar'
  | 'eerst_vervolg_afronden'
  | 'afronden_kies_vervolg'
  | 'geen_vervolg'
  | 'vervolg_verlopen'
  | 'afwezig_vertrokken'
  | 'mo_op'
  | 'geblokkeerd';

export type Gebeurtenis =
  | { type: 'uitnodiging'; voor: GebruikerId[]; uitnodiging: string }
  | { type: 'kennismaking_gestart'; voor: GebruikerId[]; kennismaking: string }
  | { type: 'bericht'; voor: GebruikerId[]; kennismaking: string; bericht: Bericht }
  | { type: 'mo_schuift_aan'; voor: GebruikerId[]; kennismaking: string; bericht: Bericht }
  | { type: 'mo_loopt_weg'; voor: GebruikerId[]; kennismaking: string }
  | { type: 'bedankt_voor_het_gesprek'; voor: GebruikerId[]; kennismaking: string }
  | { type: 'vervolg_gestart'; voor: GebruikerId[]; vervolg: string }
  | { type: 'vervolg_bericht'; voor: GebruikerId[]; vervolg: string; bericht: Bericht }
  | { type: 'vervolg_beeindigd'; voor: GebruikerId[]; vervolg: string }
  | { type: 'weer_vrij'; voor: GebruikerId[]; wie: GebruikerId }
  | { type: 'mo_uitleg'; voor: GebruikerId[]; sleutel: MoUitleg }
  | { type: 'vertrokken'; voor: GebruikerId[] };

export interface Uitkomst {
  wereld: Wereld;
  gebeurtenissen: Gebeurtenis[];
}

export type FoutCode =
  | 'onbekend_profiel'
  | 'niet_binnen'
  | 'al_binnen'
  | 'verkeerde_status'
  | 'onbekend'
  | 'geen_deelnemer'
  | 'niet_actief'
  | 'al_gekozen'
  | 'termijn_voorbij'
  | 'mo_niet_beschikbaar'
  | 'ongeldige_score'
  | 'lege_tekst'
  | 'niet_toegestaan';

export class MimicFout extends Error {
  constructor(public code: FoutCode, bericht?: string) {
    super(bericht ?? code);
    this.name = 'MimicFout';
  }
}
