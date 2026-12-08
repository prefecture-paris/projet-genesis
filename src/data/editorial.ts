export const FAQ: { q: string; r: string; theme: string }[] = [
  { theme: 'Le projet', q: "Qu'est-ce que l'Opération Horizon Zéro ?", r: "Une campagne narrative d'environ six mois sur le serveur Grand Paris RP. Une organisation clandestine, le Dernier Horizon, cherche à révéler un ancien secret lié au laboratoire Humane Labs, quitte à faire tomber les institutions de la ville." },
  { theme: 'Le projet', q: 'Est-ce que tout cela est réel ?', r: "Non. Tout est fictif : organisations, incidents, alertes, brouillard et risques n'existent que dans l'univers de GTA RP. L'alerte SAIP évoquée est une alerte fictive affichée en jeu, jamais une vraie alerte." },
  { theme: 'Le projet', q: 'Dois-je obligatoirement participer ?', r: "Non. La campagne touche toute la ville, mais chacun choisit son niveau d'implication. Vous pouvez simplement vivre les conséquences en arrière-plan." },
  { theme: 'Participer', q: 'Comment participer ?', r: "Jouez normalement votre personnage : les événements viendront à vous. Pour être impliqué plus directement (enquête, crise, rôle dans le Dernier Horizon), contactez le staff sur Discord." },
  { theme: 'Participer', q: 'Mon service n’est pas listé, puis-je participer ?', r: "Oui. Le staff vous rattache à « Civils et entreprises » ou à un rôle adapté : précisez votre activité en le contactant." },
  { theme: 'Participer', q: 'Je joue un criminel, puis-je rejoindre le Dernier Horizon ?', r: "Oui, sous l'encadrement du staff. Les actions liées à la campagne sont toujours briefées et validées à l'avance." },
  { theme: 'Règles', q: 'Puis-je utiliser les informations de ce site en jeu ?', r: "Seulement ce que votre personnage pourrait savoir : les communiqués officiels et les informations publiques. Le reste (fonctionnement du projet, coulisses) est hors-RP." },
  { theme: 'Règles', q: 'Que se passe-t-il si mon personnage meurt ou est blessé ?', r: "Les blessures et conséquences liées à la campagne sont discutées avec le staff. Aucun personnage joueur ne sera tué pour les besoins du scénario sans l'accord de la personne qui l'incarne." },
  { theme: 'Règles', q: 'Le Dr Alexandre Vasseur est-il un PNJ ?', r: "Non, c'est un personnage joueur. Il reste totalement libre de ses décisions, de ses alliances et de ses réactions." },
  { theme: 'Soirée Horizon Zéro', q: 'Quand a lieu la soirée Horizon Zéro ?', r: "La date indicative est affichée sur la page « Opération finale ». Elle sera confirmée par communiqué au moins une semaine avant." },
  { theme: 'Soirée Horizon Zéro', q: 'Que dois-je faire pendant le brouillard ?', r: "Suivre les consignes officielles diffusées en jeu, respecter les périmètres et laisser les secours intervenir. Le brouillard est un effet visuel purement fictif." },
  { theme: 'Le site', q: 'À qui s’adresse ce site ?', r: "Au staff de Grand Paris RP : c'est le document de référence de la campagne. Le lien n'est pas destiné à être diffusé aux joueurs." },
];

export const CHRONO_FINALE = [
  { heure: '20:00', titre: 'Intrusion scénarisée à Humane Labs', detail: "Début de l'action : un groupe pénètre dans le laboratoire. Premières alertes, premiers appels.", niveau: 'info' },
  { heure: '20:20', titre: 'Situation de crise et négociations', detail: 'Mise en place des périmètres, prise de contact, négociations.', niveau: 'warn' },
  { heure: '20:45', titre: 'Explosion cinématique', detail: "Déclenchée par le staff. Incendie et victimes simulées. Engagement massif des secours.", niveau: 'crit' },
  { heure: '20:50', titre: 'Alerte SAIP fictive', detail: "Diffusion en jeu d'une alerte fictive à la population du secteur.", niveau: 'crit' },
  { heure: '21:00', titre: 'Brouillard visuel fictif', detail: "Apparition progressive d'un brouillard sur une partie de la ville. Effet purement visuel.", niveau: 'crit' },
  { heure: '21:15', titre: 'Activation de la cellule ORSEC RP', detail: 'La préfecture RP coordonne la réponse de tous les services.', niveau: 'warn' },
  { heure: '21:45', titre: 'Communication du Dernier Horizon', detail: "L'organisation s'adresse à la ville.", niveau: 'warn' },
  { heure: '22:00', titre: 'Poursuite de la gestion de crise', detail: 'Évacuations, soins, enquête : la soirée continue selon les choix des joueurs.', niveau: 'info' },
] as const;

export const CONSIGNES_FINALE = [
  { titre: 'Respecter les périmètres', detail: 'Les zones balisées par les forces de l’ordre et les secours ne se franchissent pas.' },
  { titre: 'Suivre les communications officielles', detail: 'Préfecture RP, alertes fictives et consignes des services font foi.' },
  { titre: 'Laisser les secours intervenir', detail: 'Ne gênez pas les véhicules et les équipes engagés.' },
  { titre: 'Respecter le commandement RP', detail: 'Les décisions du commandement et de la cellule ORSEC RP s’appliquent à tous.' },
  { titre: 'Pas de zone fermée sans autorisation', detail: 'Toute entrée en zone fermée nécessite l’accord du commandement RP.' },
];

export const ZONES_FINALE = [
  { id: 'labs', nom: 'Humane Labs', type: 'crit', x: 58, y: 34, detail: "Site de l'intrusion et de l'explosion. Zone d'exclusion totale, accès réservé aux unités engagées." },
  { id: 'brouillard', nom: 'Zone brouillard fictif', type: 'warn', x: 46, y: 50, detail: 'Secteur couvert par le brouillard visuel à partir de 21 h. Évacuation ou confinement selon les consignes.' },
  { id: 'pc', nom: 'PC ORSEC RP', type: 'info', x: 22, y: 62, detail: 'Poste de commandement de la cellule de crise. Accès sur accréditation.' },
  { id: 'pma', nom: 'Poste médical avancé', type: 'info', x: 34, y: 30, detail: 'Tri et premiers soins des victimes. Accès secours et EMS.' },
  { id: 'presse', nom: 'Point presse', type: 'neutre', x: 16, y: 40, detail: 'Espace réservé aux médias accrédités, en dehors du périmètre.' },
  { id: 'regroupement', nom: 'Centre de regroupement', type: 'neutre', x: 78, y: 74, detail: 'Accueil des personnes évacuées.' },
] as const;
