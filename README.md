# mimic

**Online ontmoeten - zoals in het echte leven.**

Mimic is een datingapp die het eerste gesprek in een koffietentje, kroeg of op een festival nabootst: één kennismaking tegelijk, alleen bij twee keer ja, en weglopen kan altijd. Mo de spotlijster is de wingman.

Lees eerst **[ARCHITECTUUR.md](./ARCHITECTUUR.md)**: daar staan de spelregels, het ontwerp en de planning.

## Starten

Vereist: Node.js 20 of nieuwer.

```bash
npm install
npm test           # alle tests van de motor
npm run typecheck  # TypeScript-controle (motor en web)
npm run dev        # webprototype op http://localhost:3000
```

## Wat er nu is

| Onderdeel | Map | Status |
|---|---|---|
| Motor met alle spelregels | `packages/motor` | ✅ `motor-5dec-A` |
| Webprototype met demopaneel | `apps/web` | ✅ `web-5dec-A` |
| Backend (Supabase) | `supabase` | stap 3 |
| iPhone-app (Expo) | `apps/ios` | stap 5 |

## De motor in het kort

```ts
import { leegWereld, voerUit, DEMO_PROFIELEN } from '@mimic/motor';

let wereld = leegWereld(DEMO_PROFIELEN);
let nu = Date.now();

({ wereld } = voerUit(wereld, { type: 'binnenkomen', door: 'jij', plek: 'kroeg' }, nu));
const uit = voerUit(wereld, { type: 'binnenkomen', door: 'daan', plek: 'koffie' }, nu + 1000);
// uit.gebeurtenissen → [{ type: 'mo_uitleg', ... }, { type: 'uitnodiging', voor: ['jij', 'daan'], ... }]
```

Elke actie geeft een nieuwe wereld en een lijst gebeurtenissen terug. Elke gebeurtenis zegt voor wie ze bedoeld is (`voor`), zodat de interface alleen toont wat iemand mag zien.
