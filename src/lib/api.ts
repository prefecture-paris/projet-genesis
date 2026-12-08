import { useEffect, useState } from 'react';
import contenu from '../data/contenu.json';
import type { Communique, Evenement, Lore, Personnage, Phase } from './types';

/*
 * Toutes les données du site viennent de src/data/contenu.json.
 * Pour mettre à jour le site : modifier ce fichier sur GitHub et valider (commit).
 * Le site se republie automatiquement en une à deux minutes.
 */
const avecId = <T extends object>(prefixe: string, l: T[]) => l.map((x, i) => ({ id: `${prefixe}-${i + 1}`, ...x }));

const donnees = {
  phases: (avecId('phase', contenu.phases) as unknown as Phase[]).sort((a, b) => a.numero - b.numero),
  lore: (avecId('lore', contenu.lore) as unknown as Lore[]).sort((a, b) => a.ordre - b.ordre),
  personnages: (avecId('perso', contenu.personnages) as unknown as Personnage[]).sort((a, b) => a.ordre - b.ordre),
  evenements: (avecId('evt', contenu.evenements) as unknown as Evenement[])
    .sort((a, b) => (a.date_prevue ?? '').localeCompare(b.date_prevue ?? '')),
  communiques: (avecId('com', contenu.communiques) as unknown as Communique[]),
};

export const getPhases = async () => donnees.phases;
export const getLore = async () => donnees.lore;
export const getPersonnages = async () => donnees.personnages;
export const getEvenements = async () => donnees.evenements;

/** Communiqués publiés (une date future = pas encore affiché), du plus récent au plus ancien */
export async function getCommuniques(): Promise<Communique[]> {
  const maintenant = new Date().toISOString();
  return donnees.communiques.filter((c) => c.publie_le <= maintenant).sort((a, b) => b.publie_le.localeCompare(a.publie_le));
}
export async function getCommunique(id: string) {
  return (await getCommuniques()).find((c) => c.id === id) ?? null;
}

/** Petit hook de chargement (les données sont locales, mais l'API reste asynchrone) */
export function useDonnees<T>(charger: () => Promise<T>, deps: unknown[] = []) {
  const [data, setData] = useState<T | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);
  useEffect(() => {
    let actif = true;
    charger().then((d) => actif && setData(d)).catch((e) => actif && setErreur(String(e?.message ?? e)));
    return () => { actif = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  return { data, erreur, chargement: data === null && !erreur, recharger: () => {} };
}
