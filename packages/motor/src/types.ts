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
  /** De avond waarop iemand binnen is. */
  avond: string;
  plek: Plek;
  status: AanwezigheidStatus;
  /** Sinds wanneer iemand wacht op een voorstel; langste wachttijd gaat voor. */
  wachtSinds: Tijd;
  laatstGezien: Tijd;
  /** Voorkomt dat 'niemand beschikbaar' bij elke tik opnieuw komt. */
  niemandGemeld: boolean;
}

/* ---------------- Avonden ---------------- */

/** Een groep plaatsen op een avond, bijvoorbeeld 20 vrouwen die een man zoeken. */
export interface AvondGroep {
  geslacht: Matchgeslacht;
  /** Wie deze groep zoekt. Leeg = maakt niet uit. */
  zoekt?: Matchgeslacht;
  plaatsen: number;
}

/** Een plek is open op vaste tijden: de kroeg op woensdagavond, de koffietent overdag. */
export interface Avond {
  id: string;
  plek: Plek;
  /** Het karakter van de avond: waar, voor wie. */
  stad: string;
  middelpunt: { lat: number; lon: number };
  straalKm: number;
  leeftijdMin: number;
  leeftijdMax: number;
  /** Optioneel: waar deze avond om draait, bijv. "Serieus op zoek". */
  intentie?: string;
  begin: Tijd;
  eind: Tijd;
  groepen: AvondGroep[];
  /** Wat de motor al gemeld heeft. */
  dagErvoorGemeld: boolean;
  kwartierErvoorGemeld: boolean;
  openGemeld: boolean;
  laatsteRondeGemeld: boolean;
  gesloten: boolean;
}

/** Waarom iemand niet bij een avond past. */
export type PastNietReden = 'doelgroep' | 'afstand' | 'leeftijd';

/** Kongs deurbeleid: een profiel wordt eerst beoordeeld op echtheid en huisregels, nooit op uiterlijk. */
export type ToelatingStatus = 'in_beoordeling' | 'goedgekeurd' | 'afgewezen';
export interface Toelating {
  status: ToelatingStatus;
  /** Uitlegbare reden bij afwijzen, bijv. "geen herkenbare foto". */
  reden?: string;
  tijd: Tijd;
}

export type AanmeldStatus = 'aangemeld' | 'wachtlijst' | 'afgemeld';

export interface Aanmelding {
  avond: string;
  gebruiker: GebruikerId;
  tijd: Tijd;
  status: AanmeldStatus;
  /** Binnengelopen zonder vooraf aan te melden. */
  binnengelopen: boolean;
  /** Op de dag zelf bevestigd: ik kom. */
  bevestigd?: boolean;
  /** Is iemand die avond echt binnen geweest? */
  binnenGeweest?: boolean;
  /** Aangemeld, niet afgemeld, en niet gekomen. */
  nietGekomen?: boolean;
}

/** Privé like voor iemand op de gastenlijst van een avond. */
export interface Like {
  avond: string;
  door: GebruikerId;
  wie: GebruikerId;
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

export type AfrondReden = 'afgerond' | 'afwezig' | 'geblokkeerd' | 'sluitingstijd';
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
  avonden: Record<string, Avond>;
  toelating: Record<GebruikerId, Toelating>;
  aanmeldingen: Aanmelding[];
  likes: Like[];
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

export type NieuweAvond = Omit<Avond, 'dagErvoorGemeld' | 'kwartierErvoorGemeld' | 'openGemeld' | 'laatsteRondeGemeld' | 'gesloten'>;

export type Actie =
  | { type: 'plan_avond'; avond: NieuweAvond }
  | { type: 'vraag_toelating'; door: GebruikerId }
  | { type: 'beoordeel'; gebruiker: GebruikerId; goedgekeurd: boolean; reden?: string }
  | { type: 'bevestigen'; door: GebruikerId; avond: string; komt: boolean }
  | { type: 'aanmelden'; door: GebruikerId; avond: string }
  | { type: 'afmelden'; door: GebruikerId; avond: string }
  | { type: 'like'; door: GebruikerId; avond: string; wie: GebruikerId }
  | { type: 'unlike'; door: GebruikerId; avond: string; wie: GebruikerId }
  | { type: 'binnenkomen'; door: GebruikerId; avond: string }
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
  | 'toelating_aangevraagd'
  | 'toegelaten'
  | 'niet_toegelaten'
  | 'herinnering_dag'
  | 'herinnering_kwartier'
  | 'bevestigd'
  | 'aangemeld'
  | 'wachtlijst'
  | 'van_wachtlijst'
  | 'binnengelopen'
  | 'avond_open'
  | 'binnendruppelen'
  | 'laatste_ronde'
  | 'sluitingstijd'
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
  | { type: 'vertrokken'; voor: GebruikerId[] }
  | { type: 'avond_open'; voor: GebruikerId[]; avond: string }
  | { type: 'avond_dicht'; voor: GebruikerId[]; avond: string }
  | { type: 'herinnering'; voor: GebruikerId[]; avond: string; soort: 'dag_ervoor' | 'kwartier_ervoor' }
  | { type: 'toelating'; voor: GebruikerId[]; status: ToelatingStatus; reden?: string };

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
  | 'niet_toegestaan'
  | 'gesloten'
  | 'vol'
  | 'past_niet'
  | 'niet_aangemeld'
  | 'al_aangemeld'
  | 'max_likes'
  | 'niet_toegelaten'
  | 'profiel_onvolledig';

export class MimicFout extends Error {
  constructor(public code: FoutCode, bericht?: string) {
    super(bericht ?? code);
    this.name = 'MimicFout';
  }
}
