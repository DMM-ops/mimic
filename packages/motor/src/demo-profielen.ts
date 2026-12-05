import type { Profiel } from './types';

/**
 * Fictieve profielen voor de demo en de tests. Alle namen, foto's en haakjes zijn verzonnen.
 * Regio's liggen in en rond Utrecht (pilotstad).
 */
const UTRECHT = { lat: 52.0907, lon: 5.1214 };
const ZEIST = { lat: 52.089, lon: 5.2332 };
const AMERSFOORT = { lat: 52.1561, lon: 5.3878 };

const foto = (id: string) => `/demo/foto-${id}.jpg`;

export const DEMO_PROFIELEN: Profiel[] = [
  {
    id: 'jij', voornaam: 'Sanne', leeftijd: 32, fotoUrl: foto('jij'),
    matchgeslacht: 'vrouw', zoekt: ['man'], leeftijdMin: 29, leeftijdMax: 40,
    regio: UTRECHT, maxAfstandKm: 25,
    haakjes: ['Ik heb ooit een week in een vuurtoren gewoond', 'Mijn zuurdesem heeft een naam'],
  },
  {
    id: 'daan', voornaam: 'Daan', leeftijd: 34, fotoUrl: foto('daan'),
    matchgeslacht: 'man', zoekt: ['vrouw'], leeftijdMin: 27, leeftijdMax: 38,
    regio: UTRECHT, maxAfstandKm: 20,
    haakjes: ['Ik ken alle bruggen over de Oudegracht uit mijn hoofd', 'Slechtste concert ooit: mijn eigen band'],
  },
  {
    id: 'youssef', voornaam: 'Youssef', leeftijd: 36, fotoUrl: foto('youssef'),
    matchgeslacht: 'man', zoekt: ['vrouw'], leeftijdMin: 30, leeftijdMax: 42,
    regio: ZEIST, maxAfstandKm: 30,
    haakjes: ['Ik kook beter dan mijn moeder (zeg het haar niet)'],
  },
  {
    id: 'bram', voornaam: 'Bram', leeftijd: 30, fotoUrl: foto('bram'),
    matchgeslacht: 'man', zoekt: ['vrouw'], leeftijdMin: 26, leeftijdMax: 34,
    regio: AMERSFOORT, maxAfstandKm: 40,
    haakjes: ['Fiets elke zomer naar Italië'],
  },
  {
    id: 'noor', voornaam: 'Noor', leeftijd: 31, fotoUrl: foto('noor'),
    matchgeslacht: 'vrouw', zoekt: ['man'], leeftijdMin: 28, leeftijdMax: 38,
    regio: UTRECHT, maxAfstandKm: 25,
    haakjes: ['Ik verzamel slechte woordgrappen', 'Op zondag altijd naar de markt op het Vredenburg'],
  },
  {
    id: 'lotte', voornaam: 'Lotte', leeftijd: 38, fotoUrl: foto('lotte'),
    matchgeslacht: 'vrouw', zoekt: ['vrouw'], leeftijdMin: 32, leeftijdMax: 45,
    regio: UTRECHT, maxAfstandKm: 30,
    haakjes: ['Ik heb een moestuin waar meer slakken dan sla in staat'],
  },
  {
    id: 'eva', voornaam: 'Eva', leeftijd: 40, fotoUrl: foto('eva'),
    matchgeslacht: 'vrouw', zoekt: ['vrouw'], leeftijdMin: 33, leeftijdMax: 45,
    regio: ZEIST, maxAfstandKm: 25,
    haakjes: ['Zing in een koor, vals maar enthousiast'],
  },
  {
    id: 'sam', voornaam: 'Sam', leeftijd: 29, fotoUrl: foto('sam'),
    matchgeslacht: 'nonbinair', zoekt: ['vrouw', 'nonbinair'], leeftijdMin: 25, leeftijdMax: 36,
    genderLabel: 'non-binair', voornaamwoorden: 'hen/die',
    regio: UTRECHT, maxAfstandKm: 20,
    haakjes: ['Ik bouw synthesizers van oude speelgoedpiano\'s'],
  },
];
