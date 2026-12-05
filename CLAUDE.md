# Mimic: werkafspraken voor Claude

- Lees **ARCHITECTUUR.md** aan het begin van elke sessie. Dat document is leidend; de spelregels daarin zijn bindend.
- Spelregels staan in code alleen in `packages/motor`. Schermen (web, iOS) bevatten geen spelregels.
- Wijzig je een spelregel: werk `packages/motor/src/constanten.ts`, de tests en ARCHITECTUUR.md in dezelfde oplevering bij.
- Elke oplevering: `npm test` en `npm run typecheck` groen, versiestempel bijgewerkt (bijv. `motor-5dec-A`).
- Alle productteksten in het Nederlands. Mo is onzijdig: altijd "Mo", nooit "hij" of "zij".
- Nooit sleutels of `.env`-bestanden committen. `service_role`-sleutels alleen op de server.
