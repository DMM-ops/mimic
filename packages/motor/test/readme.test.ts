import { expect, it } from 'vitest';
import { leegWereld, voerUit, DEMO_PROFIELEN } from '../src';

it('het voorbeeld uit de README klopt', () => {
  let wereld = leegWereld(DEMO_PROFIELEN);
  const nu = 1_000_000;
  ({ wereld } = voerUit(wereld, { type: 'binnenkomen', door: 'jij', plek: 'kroeg' }, nu));
  const uit = voerUit(wereld, { type: 'binnenkomen', door: 'daan', plek: 'koffie' }, nu + 1000);
  expect(uit.gebeurtenissen.map((g) => g.type)).toEqual(['mo_uitleg', 'uitnodiging']);
  expect(uit.gebeurtenissen[1]).toMatchObject({ type: 'uitnodiging', voor: ['jij', 'daan'] });
});
