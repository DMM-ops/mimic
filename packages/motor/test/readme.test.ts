import { expect, it } from 'vitest';
import { leegWereld, voerUit, DEMO_PROFIELEN, PILOT_AVOND } from '../src';

it('het voorbeeld uit de README klopt', () => {
  let wereld = leegWereld(DEMO_PROFIELEN);
  const nu = 1_000_000;
  const { weekdag, beginUur, beginMinuut, duurMinuten, ...karakter } = PILOT_AVOND;
  ({ wereld } = voerUit(wereld, { type: 'plan_avond', avond: { ...karakter, id: 'wo', begin: nu - 120_000, eind: nu + 9_000_000 } }, nu));
  for (const id of ['jij', 'daan']) ({ wereld } = voerUit(wereld, { type: 'beoordeel', gebruiker: id, goedgekeurd: true }, nu));
  ({ wereld } = voerUit(wereld, { type: 'binnenkomen', door: 'jij', avond: 'wo' }, nu));
  const uit = voerUit(wereld, { type: 'binnenkomen', door: 'daan', avond: 'wo' }, nu + 1000);
  expect(uit.gebeurtenissen.map((g) => g.type)).toEqual(['mo_uitleg', 'mo_uitleg', 'uitnodiging']); // binnengelopen + één tegelijk
  expect(uit.gebeurtenissen[2]).toMatchObject({ type: 'uitnodiging', voor: ['jij', 'daan'] });
});
