import type { Profiel } from '@mimic/motor';

/**
 * Extra fictieve gasten voor de demo-kroegavond (allemaal verzonnen).
 * Vrouwen die een man zoeken en mannen die een vrouw zoeken, zoals in de pilot.
 */
const UTRECHT = { lat: 52.0907, lon: 5.1214 };
const ZEIST = { lat: 52.089, lon: 5.2332 };
const NIEUWEGEIN = { lat: 52.0291, lon: 5.0806 };

const vrouw = (id: string, voornaam: string, leeftijd: number, haakje: string, regio = UTRECHT): Profiel => ({
  id, voornaam, leeftijd, fotoUrl: '', matchgeslacht: 'vrouw', zoekt: ['man'],
  leeftijdMin: Math.max(25, leeftijd - 4), leeftijdMax: Math.min(45, leeftijd + 7), regio, maxAfstandKm: 25, haakjes: [haakje],
});
const man = (id: string, voornaam: string, leeftijd: number, haakje: string, regio = UTRECHT, min = leeftijd - 8, max = leeftijd + 4): Profiel => ({
  id, voornaam, leeftijd, fotoUrl: '', matchgeslacht: 'man', zoekt: ['vrouw'],
  leeftijdMin: Math.max(25, min), leeftijdMax: Math.min(45, max), regio, maxAfstandKm: 25, haakjes: [haakje],
});

export const DEMO_GASTEN: Profiel[] = [
  vrouw('fleur', 'Fleur', 29, 'Ik kan elk liedje van ABBA meezingen, ook de slechte'),
  vrouw('ilse', 'Ilse', 35, 'Ik heb ooit een marathon gelopen. Eén keer. Nooit meer.', ZEIST),
  vrouw('yara', 'Yara', 33, 'Ik bak brood voor de hele straat'),
  vrouw('merel', 'Merel', 37, 'Op zoek naar de beste bitterbal van Utrecht', NIEUWEGEIN),
  vrouw('sophie', 'Sophie', 31, 'Ik spreek vier talen, maar kan niet fluiten'),
  man('thomas', 'Thomas', 33, 'Ik restaureer oude racefietsen in mijn woonkamer'),
  man('jasper', 'Jasper', 38, 'Vrijwilliger bij de dierenambulance', ZEIST, 30, 42),
  man('ruben', 'Ruben', 31, 'Ik heb een podcast met precies elf luisteraars'),
  man('mehmet', 'Mehmet', 35, 'Mijn oma leerde me de beste baklava maken', NIEUWEGEIN),
  man('lars', 'Lars', 29, 'Ik speel drums in een coverband', UTRECHT, 26, 34),
  man('koen', 'Koen', 41, 'Ik zeil elke zomer naar Engeland', ZEIST, 34, 45),
];
