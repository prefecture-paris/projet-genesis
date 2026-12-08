import type { CategorieCommunique, StatutEvenement, StatutPhase } from './types';

const tz = 'Europe/Paris';

export const dateCourte = (iso?: string | null) =>
  iso ? new Date(iso.length === 10 ? iso + 'T12:00:00' : iso).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric', timeZone: tz }) : '—';

export const dateLongue = (iso?: string | null) =>
  iso ? new Date(iso).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: tz }) : '—';

export const dateHeure = (iso?: string | null) =>
  iso ? new Date(iso).toLocaleString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', timeZone: tz }).replace(':', ' h ') : '—';

export const libelleStatutPhase: Record<StatutPhase, string> = { a_venir: 'À venir', en_cours: 'En cours', terminee: 'Terminée' };
export const libelleStatutEvenement: Record<StatutEvenement, string> = { planifie: 'Planifié', en_cours: 'En cours', termine: 'Terminé', annule: 'Annulé' };

export const libelleCategorie: Record<CategorieCommunique, string> = {
  prefecture: 'Communiqué de la préfecture RP',
  crise: 'Annonce de crise',
  prochaine_etape: 'Prochaine étape',
  bilan: "Bilan d'événement",
  declaration: 'Déclaration officielle',
  dernier_horizon: 'Le Dernier Horizon',
};

export const options = <K extends string>(r: Record<K, string>) =>
  (Object.keys(r) as K[]).map((k) => ({ valeur: k, libelle: r[k] }));

/** Découpe un texte multi-lignes en paragraphes ou en liste */
export const lignes = (t?: string | null) => (t ?? '').split('\n').map((l) => l.trim()).filter(Boolean);

export const slug = (s: string) =>
  s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
