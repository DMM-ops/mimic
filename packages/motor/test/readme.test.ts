import { expect, it } from 'vitest';
import { leegWereld, voerUit, DEMO_PROFIELEN, PILOT_AVOND } from '../src';

it('het voorbeeld uit de README klopt', () => {
  let wereld = leegWereld(DEMO_PROFIELEN);
  const nu = 1_000_000;
  ({ wereld } = voerUit(wereld, { type: 'plan_avond', avond: { id: 'wo', plek: 'kroeg', begin: nu - 120_000, eind: nu + 9_000_000, groepen: PILOT_AVOND.groepen } }, nu));
  ({ wereld } = voerUit(wereld, { type: 'binnenkomen', door: 'jij', avond: 'wo' }, nu));
  const uit = voerUit(wereld, { type: 'binnenkomen', door: 'daan', avond: 'wo' }, nu + 1000);
  expect(uit.gebeurtenissen.map((g) => g.type)).toEqual(['mo_uitleg', 'mo_uitleg', 'uitnodiging']); // binnengelopen + één tegelijk
  expect(uit.gebeurtenissen[2]).toMatchObject({ type: 'uitnodiging', voor: ['jij', 'daan'] });
});
