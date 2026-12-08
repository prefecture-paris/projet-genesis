import { useEffect, useState } from 'react';
import contenu from '../data/contenu.json';
import { supabase } from './supabase';
import type { Communique, Evenement, Lore, Personnage, Phase } from './types';

/*
 * Source des données :
 *  - si la base Supabase est configurée (public/config.js) : la base, modifiable depuis la page d'administration ;
 *  - sinon, ou si la base ne répond pas : src/data/contenu.json.
 */
const avecId = <T extends object>(prefixe: string, l: T[]) => l.map((x, i) => ({ id: `${prefixe}-${i + 1}`, ...x }));
const local = {
  phases: avecId('phase', contenu.phases) as unknown as Phase[],
  lore: avecId('lore', contenu.lore) as unknown as Lore[],
  personnages: avecId('perso', contenu.personnages) as unknown as Personnage[],
  evenements: avecId('evt', contenu.evenements) as unknown as Evenement[],
  communiques: avecId('com', contenu.communiques) as unknown as Communique[],
};
type Table = keyof typeof local;

const cache = new Map<Table, Promise<unknown[]>>();
function lire<T>(table: Table): Promise<T[]> {
  if (!supabase) return Promise.resolve(local[table] as T[]);
  if (!cache.has(table)) {
    cache.set(table, Promise.resolve(supabase.from(table).select('*')).then(({ data, error }) => {
      if (error || !data) { console.warn(`Base indisponible (${table}), contenu local utilisé.`, error); return local[table]; }
      return data;
    }).catch(() => local[table]));
  }
  return cache.get(table)! as Promise<T[]>;
}
/** À appeler après une modification dans l'administration */
export const viderCache = () => cache.clear();

export const getPhases = async () => [...await lire<Phase>('phases')].sort((a, b) => a.numero - b.numero);
export const getLore = async () => [...await lire<Lore>('lore')].sort((a, b) => a.ordre - b.ordre);
export const getPersonnages = async () => [...await lire<Personnage>('personnages')].sort((a, b) => a.ordre - b.ordre);
export const getEvenements = async () =>
  [...await lire<Evenement>('evenements')].sort((a, b) => (a.date_prevue ?? '').localeCompare(b.date_prevue ?? ''));

/** Communiqués publiés (date future = pas encore affiché), du plus récent au plus ancien */
export async function getCommuniques(): Promise<Communique[]> {
  const maintenant = new Date().toISOString();
  return (await lire<Communique>('communiques'))
    .filter((c) => new Date(c.publie_le).toISOString() <= maintenant)
    .sort((a, b) => new Date(b.publie_le).getTime() - new Date(a.publie_le).getTime());
}
export async function getCommunique(id: string) {
  return (await getCommuniques()).find((c) => c.id === id) ?? null;
}

export function useDonnees<T>(charger: () => Promise<T>, deps: unknown[] = []) {
  const [data, setData] = useState<T | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);
  const [jeton, setJeton] = useState(0);
  useEffect(() => {
    let actif = true;
    charger().then((d) => actif && setData(d)).catch((e) => actif && setErreur(String(e?.message ?? e)));
    return () => { actif = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [jeton, ...deps]);
  return { data, erreur, chargement: data === null && !erreur, recharger: () => setJeton((j) => j + 1) };
}
