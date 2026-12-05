# mimic

**Online ontmoeten - zoals in het echte leven.**

Mimic is een datingapp die het eerste gesprek in een koffietentje, kroeg of op een festival nabootst. Elke plek is open op vaste tijden; je meldt je aan, liket privé wie je leuk lijkt, en als de deur opengaat stelt Mo je één voor één voor. Eén kennismaking tegelijk, alleen bij twee keer ja, en weglopen kan altijd. Host Mo de spotlijster heet je welkom en Kong de bouncer staat bij de deur.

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
| Motor met alle spelregels, inclusief avonden | `packages/motor` | ✅ `motor-5dec-D` |
| Webprototype met kroeg, koffie en festival, gastenlijst en demopaneel | `apps/web` | ✅ `web-5dec-J` |
| Backend (Supabase) | `supabase` | stap 3 |
| iPhone-app (Expo) | `apps/ios` | stap 5 |

## De motor in het kort

```ts
import { leegWereld, voerUit, DEMO_PROFIELEN, PILOT_AVOND } from '@mimic/motor';

const nu = Date.now();
let wereld = leegWereld(DEMO_PROFIELEN);

// Een kroegavond plannen (20 vrouwen + 20 mannen), aanmelden en privé liken.
const { weekdag, beginUur, beginMinuut, duurMinuten, ...karakter } = PILOT_AVOND; // Utrecht, 20 km, 25–45
({ wereld } = voerUit(wereld, { type: 'plan_avond', avond: { ...karakter, id: 'wo', begin: nu, eind: nu + 9_000_000 } }, nu));
({ wereld } = voerUit(wereld, { type: 'beoordeel', gebruiker: 'jij', goedgekeurd: true }, nu)); // Kong laat je toe
({ wereld } = voerUit(wereld, { type: 'aanmelden', door: 'jij', avond: 'wo' }, nu));
({ wereld } = voerUit(wereld, { type: 'binnenkomen', door: 'jij', avond: 'wo' }, nu));
```

Elke actie geeft een nieuwe wereld en een lijst gebeurtenissen terug. Elke gebeurtenis zegt voor wie ze bedoeld is (`voor`), zodat de interface alleen toont wat iemand mag zien.
