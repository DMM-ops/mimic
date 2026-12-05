import { MAX_VERVOLGCONTACTEN } from './constanten';
import { isGeblokkeerd } from './matching';
import type { Wereld } from './types';

/**
 * Regels die altijd waar moeten zijn, wat er ook gebeurt. Tests draaien dit na elke stap;
 * de backend borgt dezelfde regels met databaseconstraints.
 * Geeft een lijst met overtredingen terug (leeg = in orde).
 */
export function controleerInvarianten(w: Wereld): string[] {
  const fouten: string[] = [];
  const kennismakingen = Object.values(w.kennismakingen);
  const uitnodigingen = Object.values(w.uitnodigingen);
  const vervolgen = Object.values(w.vervolgen);

  for (const id of Object.keys(w.profielen)) {
    const actief = kennismakingen.filter((k) => k.status === 'actief' && k.deelnemers.includes(id));
    const open = uitnodigingen.filter((u) => u.status === 'open' && u.deelnemers.includes(id));
    const vervolg = vervolgen.filter((v) => v.status === 'actief' && v.deelnemers.includes(id));
    const a = w.aanwezig[id];

    if (actief.length > 1) fouten.push(`${id} heeft ${actief.length} actieve kennismakingen`);
    if (open.length > 1) fouten.push(`${id} heeft ${open.length} open uitnodigingen`);
    if (actief.length && open.length) fouten.push(`${id} is in gesprek én uitgenodigd`);
    if (vervolg.length > MAX_VERVOLGCONTACTEN) fouten.push(`${id} heeft ${vervolg.length} vervolgcontacten`);

    if (actief.length && !a) fouten.push(`${id} is in gesprek maar niet binnen`);
    if (open.length && !a) fouten.push(`${id} is uitgenodigd maar niet binnen`);
    if (a) {
      if ((a.status === 'in_gesprek') !== (actief.length === 1)) fouten.push(`${id}: status ${a.status} klopt niet met gesprekken`);
      if ((a.status === 'uitgenodigd') !== (open.length === 1)) fouten.push(`${id}: status ${a.status} klopt niet met uitnodigingen`);
    }
  }

  for (const k of kennismakingen) {
    if (k.status === 'actief' && isGeblokkeerd(w, k.deelnemers[0], k.deelnemers[1])) fouten.push(`${k.id}: actief ondanks blokkade`);
    if (k.moBeurten > 2) fouten.push(`${k.id}: Mo schoof ${k.moBeurten} keer aan`);
  }
  for (const v of vervolgen) {
    if (v.status === 'actief' && isGeblokkeerd(w, v.deelnemers[0], v.deelnemers[1])) fouten.push(`${v.id}: vervolg ondanks blokkade`);
  }
  for (const u of uitnodigingen) {
    if (u.status === 'open' && isGeblokkeerd(w, u.deelnemers[0], u.deelnemers[1])) fouten.push(`${u.id}: uitnodiging ondanks blokkade`);
  }
  return fouten;
}
