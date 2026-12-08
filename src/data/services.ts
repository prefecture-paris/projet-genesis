export type CleIcone = 'police' | 'secours' | 'institutions' | 'medias' | 'civils' | 'staff' | 'horizon';

export interface FicheService {
  slug: string;
  nom: string;
  code: string;
  icone: CleIcone;
  accent: 'cyan' | 'red' | 'blue' | 'amber' | 'white';
  accroche: string;
  presentation: string;
  unites: { nom: string; role: string }[];
  responsabilites: string[];
  missionsCampagne: string[];
  missionsCrise: string[];
  interactions: { avec: string; detail: string }[];
  limites: string[];
}

export const SERVICES: FicheService[] = [
  {
    slug: 'forces-de-l-ordre',
    nom: "Forces de l'ordre",
    code: 'FDO',
    icone: 'police',
    accent: 'blue',
    accroche: "Enquêter, sécuriser, intervenir : remonter la piste du Dernier Horizon.",
    presentation:
      "Les forces de l'ordre sont au cœur de l'enquête. De la première plainte pour dégradation jusqu'à la gestion des périmètres de la soirée Horizon Zéro, elles transforment des indices épars en dossier solide.",
    unites: [
      { nom: 'Police', role: 'Prise de plaintes, patrouilles, premières constatations, sécurisation urbaine.' },
      { nom: 'BCSO', role: 'Couverture du comté, zones isolées, sites industriels et installations abandonnées.' },
      { nom: "Services d'enquête", role: 'Exploitation des indices, auditions, recoupements, procédures judiciaires RP.' },
      { nom: 'RAID et unités spécialisées', role: 'Interventions à haut risque, négociation, libération d’otages, appui tactique.' },
    ],
    responsabilites: [
      'Recevoir les plaintes et signalements des citoyens',
      'Mener les enquêtes et exploiter les indices RP fournis par le staff',
      'Conduire les auditions de témoins et de suspects',
      'Sécuriser les zones sensibles et les scènes d’événement',
      'Conduire les négociations en situation de crise',
    ],
    missionsCampagne: [
      'Phase 1 : relever les graffitis, recueillir les plaintes, identifier les points communs',
      'Phase 2 : enquêter sur les vols, gérer la disparition du Dr Vasseur',
      'Phase 3 : exploiter les archives retrouvées, perquisitions et auditions',
      'Phase 5 : appuyer la justice dans l’enquête judiciaire',
    ],
    missionsCrise: [
      'Établir et tenir les périmètres autour de Humane Labs',
      'Conduire les négociations pendant la situation de crise',
      'Escorter les secours et sécuriser les axes d’évacuation',
      'Appliquer les décisions du commandement RP et de la cellule ORSEC',
    ],
    interactions: [
      { avec: 'Secours', detail: 'Sécurisation des zones d’intervention, transmission des bilans de victimes.' },
      { avec: 'Justice', detail: 'Procédures, mandats RP, transmission des dossiers d’enquête.' },
      { avec: 'Préfecture', detail: 'Remontée d’informations vers la cellule de crise, application des arrêtés RP.' },
      { avec: 'Médias', detail: 'Points presse, communication maîtrisée des avancées de l’enquête.' },
    ],
    limites: [
      'Les indices clés sont introduits par le staff : ils ne peuvent pas être « inventés » par les joueurs.',
      'Certains PNJ ne peuvent pas être arrêtés avant le moment prévu par le scénario (le staff le signale en jeu).',
      'Pas d’assaut sur un lieu scénarisé sans accord du commandement RP et du staff.',
    ],
  },
  {
    slug: 'secours',
    nom: 'Secours',
    code: 'SEC',
    icone: 'secours',
    accent: 'red',
    accroche: "Protéger, soigner, évacuer : tenir la ville debout quand tout vacille.",
    presentation:
      "Pompiers et services médicaux interviennent dès les premiers incidents scénarisés et deviennent essentiels lors de la soirée Horizon Zéro : incendie, victimes multiples, évacuation et prise en charge hospitalière.",
    unites: [
      { nom: 'BSPP', role: 'Lutte contre les incendies scénarisés, sauvetage, reconnaissance, risques technologiques RP.' },
      { nom: 'SAMU', role: 'Régulation médicale, coordination des moyens et orientation des victimes.' },
      { nom: 'SMUR', role: 'Médicalisation sur place des victimes graves, renfort des postes médicaux.' },
      { nom: 'EMS', role: 'Prise en charge, transport et suivi hospitalier des victimes.' },
    ],
    responsabilites: [
      'Intervenir sur les incendies et incidents scénarisés',
      'Prendre en charge et transporter les victimes',
      'Installer et faire fonctionner un poste médical avancé (PMA)',
      'Assurer le suivi hospitalier et la traçabilité des victimes',
    ],
    missionsCampagne: [
      'Interventions ponctuelles lors des incidents des phases 1 à 3',
      'Prise en charge du Dr Vasseur selon le déroulé de son enlèvement',
      'Préparation logistique avant la soirée Horizon Zéro',
    ],
    missionsCrise: [
      'Engagement sur l’incendie consécutif à l’explosion cinématique',
      'Mise en place d’un PMA et d’un circuit de tri des victimes',
      'Évacuation des zones exposées au brouillard fictif',
      'Remontée des bilans à la cellule ORSEC RP',
    ],
    interactions: [
      { avec: "Forces de l'ordre", detail: 'Accès sécurisé aux zones, protection des intervenants.' },
      { avec: 'Préfecture', detail: 'Bilans réguliers, demandes de moyens, décisions d’évacuation.' },
      { avec: 'Médias', detail: 'Communication limitée aux informations validées (pas de détails médicaux nominatifs).' },
    ],
    limites: [
      'La nature exacte du brouillard est un élément scénarisé : aucune analyse ne peut la révéler avant le moment prévu.',
      'Les blessures de PNJ sont définies par le staff.',
      'Ne jamais entrer dans une zone fermée sans l’accord du commandement des opérations de secours RP.',
    ],
  },
  {
    slug: 'institutions',
    nom: 'Institutions',
    code: 'INS',
    icone: 'institutions',
    accent: 'white',
    accroche: 'Décider, coordonner, rendre des comptes.',
    presentation:
      "Préfecture, gouvernement, justice et administrations RP portent la réponse publique à la crise. Leurs décisions façonnent la suite de la campagne, en particulier pendant la phase 5, où les responsabilités seront recherchées.",
    unites: [
      { nom: 'Préfecture', role: 'Coordination de crise, arrêtés RP, activation de la cellule ORSEC RP, communication officielle.' },
      { nom: 'Gouvernement', role: 'Orientations politiques, prises de parole nationales RP, décisions exceptionnelles.' },
      { nom: 'Justice', role: 'Information judiciaire, mandats, auditions, procès éventuels.' },
      { nom: 'Services administratifs', role: 'Enquête administrative, archives, contrôle des établissements comme Humane Labs.' },
    ],
    responsabilites: [
      'Coordonner les services en situation de crise',
      'Prendre les décisions administratives (fermetures, périmètres, arrêtés RP)',
      'Diriger les enquêtes judiciaires',
      'Publier les communications officielles',
    ],
    missionsCampagne: [
      'Communiqués et points presse dès la phase 1',
      'Ouverture d’une information judiciaire en phase 2',
      'Contrôle administratif de Humane Labs en phase 3',
      'Phase 5 : enquête administrative, auditions, conséquences institutionnelles',
    ],
    missionsCrise: [
      'Activer et présider la cellule ORSEC RP',
      'Décider des évacuations et des zones de confinement fictives',
      'Valider la diffusion de l’alerte SAIP fictive avec le staff',
      'Tenir les conférences de presse de crise',
    ],
    interactions: [
      { avec: 'Tous les services', detail: 'Centralisation des remontées et arbitrage des moyens.' },
      { avec: 'Médias', detail: 'Conférences de presse, communiqués, droit de réponse.' },
      { avec: 'Staff', detail: 'Coordination étroite pour les éléments techniques (alertes, zones, effets).' },
    ],
    limites: [
      'Les institutions ne peuvent pas « clore » l’affaire par décret : les enquêtes doivent suivre leur cours RP.',
      'L’alerte SAIP fictive est déclenchée techniquement par le staff, au moment prévu.',
      'Aucune décision ne peut viser à supprimer le libre arbitre d’un personnage joueur.',
    ],
  },
  {
    slug: 'medias',
    nom: 'Médias',
    code: 'MED',
    icone: 'medias',
    accent: 'cyan',
    accroche: 'Informer, vérifier, interroger le pouvoir.',
    presentation:
      "Journalistes, rédactions et reporters racontent la crise au reste de la ville. Ils sont aussi des cibles et des relais privilégiés pour le Dernier Horizon, qui leur adresse ses messages.",
    unites: [
      { nom: 'Journalistes', role: 'Enquêtes, interviews, articles de fond.' },
      { nom: 'Rédactions', role: 'Ligne éditoriale, vérification, publication.' },
      { nom: 'Reporters', role: 'Couverture terrain en direct, images, témoignages.' },
    ],
    responsabilites: [
      'Couvrir les événements de la campagne',
      'Mener des interviews et participer aux conférences de presse',
      'Vérifier les informations avant diffusion',
      'Recevoir et traiter les messages anonymes avec prudence',
    ],
    missionsCampagne: [
      'Relayer les premiers graffitis et messages',
      'Recevoir les revendications du Dernier Horizon',
      'Enquêter sur le passé de Humane Labs et du programme GENESIS',
      'Phase 5 : révéler, analyser et commenter le scandale',
    ],
    missionsCrise: [
      'Couverture en direct depuis les zones autorisées',
      'Relais des consignes officielles à la population',
      'Couverture de la communication du Dernier Horizon à 21 h 45',
    ],
    interactions: [
      { avec: 'Institutions', detail: 'Questions, demandes d’accréditation, droit de réponse.' },
      { avec: "Forces de l'ordre", detail: 'Respect des périmètres, éventuels appels à témoins.' },
      { avec: 'Civils', detail: 'Témoignages, micro-trottoirs, enquêtes de terrain.' },
    ],
    limites: [
      'Pas d’accès aux zones fermées sans accréditation RP.',
      'Les messages du Dernier Horizon sont fournis par le staff : on ne les invente pas.',
      'Aucune information hors-RP (Discord staff, notes, coulisses) ne peut être utilisée en jeu.',
    ],
  },
  {
    slug: 'civils-et-entreprises',
    nom: 'Civils et entreprises',
    code: 'CIV',
    icone: 'civils',
    accent: 'amber',
    accroche: 'Vivre la crise, témoigner, encaisser les conséquences.',
    presentation:
      "Les habitants et les entreprises de la ville sont les premiers témoins et les premières victimes. Leurs signalements alimentent l’enquête, leurs réactions donnent son relief à la crise.",
    unites: [
      { nom: 'Habitants', role: 'Témoignages, signalements, réactions publiques.' },
      { nom: 'Commerces et entreprises', role: 'Conséquences économiques, fermetures, reprises d’activité.' },
      { nom: 'Associations', role: 'Mobilisation citoyenne, soutien aux victimes, pression sur les institutions.' },
    ],
    responsabilites: [
      'Signaler les faits inhabituels aux services',
      'Témoigner auprès des enquêteurs et des médias',
      'Faire vivre les conséquences économiques et sociales',
    ],
    missionsCampagne: [
      'Découvrir et signaler graffitis et messages',
      'Être témoins de vols ou de l’enlèvement',
      'Réagir au scandale : manifestations, pétitions, débats',
    ],
    missionsCrise: [
      'Suivre les consignes officielles et l’alerte SAIP fictive',
      'Évacuer ou se confiner selon les instructions',
      'Témoigner après l’événement',
    ],
    interactions: [
      { avec: "Forces de l'ordre", detail: 'Plaintes, signalements, auditions de témoins.' },
      { avec: 'Médias', detail: 'Interviews et témoignages.' },
      { avec: 'Institutions', detail: 'Interpellation des élus et de la préfecture RP.' },
    ],
    limites: [
      'Ne pas franchir les périmètres de sécurité.',
      'Ne pas s’auto-attribuer des informations confidentielles du scénario.',
      'Les dommages matériels liés à la crise sont définis avec le staff.',
    ],
  },
  {
    slug: 'dernier-horizon',
    nom: 'Le Dernier Horizon (joueurs criminels)',
    code: 'DH',
    icone: 'horizon',
    accent: 'red',
    accroche: "Incarner l'organisation, sous l'encadrement du staff.",
    presentation:
      "Certains joueurs du milieu criminel peuvent rejoindre les rangs du Dernier Horizon. Ils participent aux actions de l'organisation dans un cadre défini et accompagné par le staff, pour garantir la cohérence du scénario et le plaisir de tous.",
    unites: [
      { nom: 'Membres de cellule', role: 'Actions de terrain encadrées : repérages, vols, messages.' },
      { nom: 'Relais', role: 'Diffusion des messages, recrutement RP, logistique.' },
    ],
    responsabilites: [
      'Respecter le brief transmis par le staff avant chaque action',
      'Préserver le mystère : ne jamais révéler les coulisses',
      'Garantir une confrontation équilibrée et fair-play',
    ],
    missionsCampagne: [
      'Graffitis et messages de la phase 1',
      'Vols scénarisés et enlèvement de la phase 2',
      'Actions de diversion selon les besoins du scénario',
    ],
    missionsCrise: [
      'Rôles définis individuellement par la direction scénario',
    ],
    interactions: [
      { avec: 'Staff', detail: 'Brief et débrief systématiques.' },
      { avec: "Forces de l'ordre", detail: 'Confrontations encadrées, arrestations possibles selon le scénario.' },
    ],
    limites: [
      'Aucune action liée à la campagne sans validation du staff.',
      'Pas de meurtre de personnage joueur lié à la campagne sans accord explicite des personnes concernées et du staff.',
      'Les membres ne connaissent que les informations nécessaires à leur rôle.',
    ],
  },
  {
    slug: 'staff',
    nom: 'Staff',
    code: 'STF',
    icone: 'staff',
    accent: 'cyan',
    accroche: 'Écrire, orchestrer, garantir la continuité.',
    presentation:
      "Le staff fait vivre le scénario en coulisses : il incarne les PNJ, déclenche les effets, prépare les documents et veille à ce que chaque joueur puisse jouer dans de bonnes conditions.",
    unites: [
      { nom: 'Direction scénario', role: 'Écriture, arbitrage, révélations et cohérence d’ensemble.' },
      { nom: 'Staff événementiel', role: 'PNJ, mise en scène, effets visuels, zones.' },
      { nom: 'Staff communication', role: 'Annonces, documents RP, communiqués du Dernier Horizon.' },
    ],
    responsabilites: [
      'Gérer les PNJ et les événements',
      'Produire les documents et les indices',
      'Publier les annonces sur ce portail',
      'Déclencher les effets visuels et gérer les zones',
      'Assurer la continuité du scénario et tenir le journal',
    ],
    missionsCampagne: [
      'Préparer chaque phase et briefer les services concernés',
      'Adapter le scénario aux décisions des joueurs',
      'Tenir à jour les statuts sur ce portail',
    ],
    missionsCrise: [
      'Déclencher l’explosion cinématique (20 h 45)',
      'Diffuser l’alerte SAIP fictive (20 h 50)',
      'Activer le brouillard visuel fictif (21 h 00)',
      'Coordonner en temps réel avec les responsables de chaque service',
    ],
    interactions: [
      { avec: 'Tous les services', detail: 'Briefs, débriefs, arbitrages et support.' },
    ],
    limites: [
      'Le staff n’impose pas leurs décisions aux personnages joueurs.',
      'Les informations staff ne doivent jamais être utilisées en jeu (métagaming).',
    ],
  },
];

/** Liste des services pour les formulaires et filtres */
export const LISTE_SERVICES = [
  'Police', 'BCSO', "Services d'enquête", 'RAID et unités spécialisées',
  'BSPP', 'SAMU', 'SMUR', 'EMS',
  'Préfecture', 'Gouvernement', 'Justice', 'Services administratifs',
  'Médias', 'Civils et entreprises', 'Dernier Horizon (joueurs criminels)', 'Staff', 'Tous les services',
];

export const TYPES_PARTICIPATION = [
  'Enquête et investigation',
  'Interventions et gestion de crise',
  'Décisions et communication institutionnelle',
  'Couverture médiatique',
  'Témoin ou victime',
  'Membre du Dernier Horizon (encadré)',
  'Soirée Horizon Zéro uniquement',
  'Autre',
];
