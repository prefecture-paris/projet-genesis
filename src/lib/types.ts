export type StatutPhase = 'a_venir' | 'en_cours' | 'terminee';
export type StatutEvenement = 'planifie' | 'en_cours' | 'termine' | 'annule';
export type CategorieCommunique =
  | 'prefecture' | 'crise' | 'prochaine_etape' | 'bilan' | 'declaration' | 'dernier_horizon';

export interface Phase {
  id: string; numero: number; titre: string; periode: string | null;
  date_debut: string | null; date_fin: string | null;
  objectif: string | null; contexte: string | null; services: string[];
  evenements_prevus: string | null; elements_publics: string | null; statut: StatutPhase;
}
export interface Lore {
  id: string; titre: string; periode: string | null; categorie: string; contenu: string; ordre: number;
}
export interface Personnage {
  id: string; nom: string; titre: string | null; affiliation: string | null; role_scenario: string | null;
  statut: string | null; description: string | null; est_personnage_joueur: boolean;
  avertissement: string | null; ordre: number;
}
export interface Evenement {
  id: string; cle: string | null; titre: string; description: string | null; date_prevue: string | null;
  lieu: string | null; services: string[]; responsables: string | null; consignes: string | null;
  phase_numero: number | null; statut: StatutEvenement;
}
export interface Communique {
  id: string; reference: string | null; titre: string; chapo: string | null; contenu: string;
  categorie: CategorieCommunique; emetteur: string | null; epingle: boolean; publie_le: string;
}
