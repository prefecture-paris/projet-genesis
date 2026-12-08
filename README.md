# Opération Horizon Zéro — site d'information staff

Site de référence du staff de **Grand Paris RP** pour la campagne narrative *Opération Horizon Zéro* (GTA V / FiveM).
Fiction interactive : tous les événements, organisations, incidents et risques évoqués appartiennent à l'univers du jeu.

**Adresse :** https://prefecture-paris.github.io/projet-genesis/

Le site est 100 % statique : aucune base de données, aucun compte, rien à paramétrer.

## ⚠️ À savoir

Un site GitHub Pages est **public** : toute personne qui a le lien peut le lire, et ce dépôt est public lui aussi.
Le site demande aux moteurs de recherche de ne pas l'indexer (`noindex` et `robots.txt`), mais cela ne protège pas l'accès.
**N'y mettez pas d'informations que les joueurs ne doivent en aucun cas découvrir.**

## Pages

| Page | Contenu |
|---|---|
| Accueil | Présentation, statut de la campagne, avancement, prochaine étape, dernières communications |
| Je découvre | L'histoire en moins de deux minutes |
| L'histoire | Chronologie complète : Humane Labs, GENESIS, l'incident, le Dernier Horizon… |
| Les phases | Chronologie interactive des six phases (objectif, contexte, services, événements, statut) |
| Les acteurs | Une fiche par service : missions, crise finale, interactions, limites RP |
| Personnages | Gabriel Morel, Dr Alexandre Vasseur (personnage joueur), le Messager |
| Opération finale | Soirée Horizon Zéro : déroulé, carte interactive, consignes, conséquences |
| Actualités | Fil des communiqués |
| Joueurs | Ce que chaque type de joueur peut faire |
| FAQ, Recherche | Questions fréquentes, recherche dans tout le site |

## Modifier le contenu

Tout le contenu se trouve dans `src/data/` et se modifie directement sur GitHub (icône crayon, puis *Commit changes*) :

- **`src/data/contenu.json`** : phases (statut `a_venir`, `en_cours` ou `terminee`, dates), histoire, personnages, événements, communiqués.
  - Un communiqué dont la date `publie_le` est dans le futur n'apparaît qu'à partir de cette date.
  - L'événement dont la `cle` vaut `horizon-zero` donne la date affichée sur la page « Opération finale ».
  - Le statut de la campagne et la prochaine étape de l'accueil se calculent à partir de ces données.
- **`src/data/services.ts`** : fiches des acteurs.
- **`src/data/editorial.ts`** : FAQ, chronologie de la soirée finale, consignes, zones de la carte.

Après chaque modification, le site se republie automatiquement en une à deux minutes (onglet *Actions* du dépôt).
Attention à la syntaxe JSON : guillemets droits `"`, virgules entre les éléments. Si la publication échoue, l'onglet *Actions* indique l'erreur.

## Publication

Le workflow `.github/workflows/deploy.yml` compile le site à chaque modification de `main` et le publie sur la branche `gh-pages`.
Réglage à vérifier une seule fois : *Settings > Pages > Build and deployment > Source : Deploy from a branch*, branche **`gh-pages`**, dossier **`/ (root)`**.

## Développement local (facultatif)

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # génère dist/
```

Stack : Vite, React, TypeScript, React Router (routage par `#`, compatible GitHub Pages), icônes Lucide, polices Inter et JetBrains Mono embarquées.
