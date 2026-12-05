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
  samen: string; // 'samen in de kroeg'
  /** Wat er opengaat: 'De kroeg gaat', 'De festivalhekken gaan'. */
  gaatOpen: string;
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
    samen: 'aan de koffie',
    gaatOpen: 'De koffietent gaat',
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
    samen: 'in de kroeg',
    gaatOpen: 'De kroeg gaat',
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
    samen: 'op het festival',
    gaatOpen: 'De festivalhekken gaan',
  },
};

export const PLEK_VOLGORDE: Plek[] = ['koffie', 'kroeg', 'festival'];
