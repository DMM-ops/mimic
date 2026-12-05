import type { Plek } from '@mimic/motor';

export interface PlekInfo {
  id: Plek;
  naam: string;
  zin: string;
  mo: string; // pad naar Mo in outfit
  kong: string; // Kong in outfit: barista-schort, portiersgilet, crewvest
  icoon: string; // drukte- en score-icoon
  icoonNaam: string; // voor schermlezers: pinda's, bonen, bandjes
  moPlekje: string; // waar Mo staat
  /** Kop van het blok met tips terwijl je wacht. */
  bijMo: string;
  samen: string; // 'samen in de kroeg'
  /** Wat er opengaat: 'De kroeg gaat', 'De festivalhekken gaan'. */
  gaatOpen: string;
  /** Naam van het moment: 'Kroegavond', 'Koffieochtend', 'Festivalmiddag'. */
  moment: string;
  /** 'vanavond', 'vanochtend', 'vanmiddag' */
  dagdeel: string;
  /** Voor het overzicht: 'De kroegdeuren gaan weer open op'. */
  weerOpen: string;
  /** 'De kroeg is', 'De koffietent is', 'Het festival is' */
  is: string;
}

export const PLEKKEN: Record<Plek, PlekInfo> = {
  koffie: {
    id: 'koffie',
    naam: 'Koffie',
    zin: 'Rustig kennismaken aan een koffietafeltje.',
    mo: '/mo/koffie.png',
    kong: '/kong/koffie.png',
    icoon: 'boon',
    icoonNaam: 'bonen',
    moPlekje: 'bij de koffiemachine',
    bijMo: 'Aan de koffiebar bij Mo',
    samen: 'aan de koffie',
    gaatOpen: 'De koffietent gaat',
    moment: 'Koffieochtend',
    weerOpen: 'De koffie staat weer klaar op',
    dagdeel: 'vanochtend',
    is: 'De koffietent is',
  },
  kroeg: {
    id: 'kroeg',
    naam: 'Kroeg',
    zin: 'Gezellig aan de bar, met een drankje erbij.',
    mo: '/mo/kroeg.png',
    kong: '/kong/kroeg.png',
    icoon: 'pinda',
    icoonNaam: "pinda's",
    moPlekje: 'aan de bar',
    bijMo: 'Aan de bar bij Mo',
    samen: 'in de kroeg',
    gaatOpen: 'De kroeg gaat',
    moment: 'Kroegavond',
    weerOpen: 'De kroegdeuren gaan weer open op',
    dagdeel: 'vanavond',
    is: 'De kroeg is',
  },
  festival: {
    id: 'festival',
    naam: 'Festival',
    zin: 'Muziek, lichtjes en een praatje tussen de bands door.',
    mo: '/mo/festival.png',
    kong: '/kong/festival.png',
    icoon: 'bandje',
    icoonNaam: 'bandjes',
    moPlekje: 'bij de foodtruck',
    bijMo: 'Bij Mo aan de foodtruck',
    samen: 'op het festival',
    gaatOpen: 'De festivalhekken gaan',
    moment: 'Festivalmiddag',
    weerOpen: 'De festivalpoorten gaan weer open op',
    dagdeel: 'vanmiddag',
    is: 'Het festival is',
  },
};

export const PLEK_VOLGORDE: Plek[] = ['koffie', 'kroeg', 'festival'];
