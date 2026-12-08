# Opération Horizon Zéro — site d'information staff

Site de référence du staff de **Grand Paris RP** pour la campagne narrative *Opération Horizon Zéro* (GTA V / FiveM).
Fiction interactive : tous les événements, organisations, incidents et risques évoqués appartiennent à l'univers du jeu.

**Adresse :** https://prefecture-paris.github.io/projet-genesis/

Le site est statique. Une base Supabase (facultative) permet de gérer le contenu en direct depuis une page d'administration cachée ; sans elle, le site affiche `src/data/contenu.json`.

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

## Base de données et administration

Page d'administration (non référencée dans le menu) : **https://prefecture-paris.github.io/projet-genesis/#/gestion**

Elle permet de gérer en direct les phases (statut en un clic), les événements (« Terminé » en un clic), les communiqués (avec publication programmée), les personnages et l'histoire, et affiche le journal des modifications.
L'adresse cachée n'est pas une protection : ce sont la connexion et les règles de la base (`supabase/schema.sql`) qui empêchent toute modification par quelqu'un qui n'est pas administrateur.

### Mise en service (une seule fois)

1. Supabase › **SQL Editor** › *New query* : coller tout le contenu de `supabase/installation.sql` et cliquer sur *Run*.
   Cela crée les tables, les règles de sécurité et importe le contenu actuel du site.
2. Supabase › **Authentication › Users** › *Add user* : créer le compte de chaque administrateur (e-mail + mot de passe, cocher *Auto Confirm User*).
3. Dans le SQL Editor, autoriser chaque compte :
   ```sql
   insert into public.admins (user_id, pseudo)
   select id, 'Pseudo' from auth.users where email = 'adresse@exemple.fr';
   ```
4. Conseillé : Supabase › **Authentication › Sign In / Providers** › désactiver *Allow new users to sign up*.

La configuration de connexion est dans `public/config.js` (URL du projet et clé **publishable**, publique par conception).
Ne jamais y mettre la clé **secret / service_role**.

Une fois la base en place, c'est elle qui fait foi : `src/data/contenu.json` ne sert plus que de secours si la base ne répond pas
(la FAQ, les fiches des acteurs, la page Opération finale et le dossier de l'enlèvement restent dans `src/data/`).

Tests des règles de sécurité : `npm test` (PostgreSQL embarqué, simule visiteur, compte non admin et admin).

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
