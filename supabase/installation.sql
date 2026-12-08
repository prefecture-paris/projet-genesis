-- =============================================================================
--  OPÉRATION HORIZON ZÉRO — base de données (Supabase / PostgreSQL)
--  À exécuter une seule fois dans Supabase > SQL Editor, puis exécuter seed.sql.
--
--  Lecture : tout le monde (le site est public de toute façon).
--  Écriture : uniquement les comptes inscrits dans la table « admins ».
--  La sécurité est appliquée par la base (Row Level Security), pas par le site.
-- =============================================================================

create table public.admins (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  pseudo     text not null,
  created_at timestamptz not null default now()
);

create or replace function public.est_admin()
returns boolean
language sql stable security definer
set search_path = public
as $$ select exists (select 1 from public.admins where user_id = auth.uid()); $$;

create table public.phases (
  id                uuid primary key default gen_random_uuid(),
  numero            integer not null,
  titre             text not null,
  periode           text,
  date_debut        date,
  date_fin          date,
  objectif          text,
  contexte          text,
  services          text[] not null default '{}',
  evenements_prevus text,
  elements_publics  text,
  statut            text not null default 'a_venir' check (statut in ('a_venir', 'en_cours', 'terminee')),
  updated_at        timestamptz not null default now()
);

create table public.lore (
  id         uuid primary key default gen_random_uuid(),
  titre      text not null,
  periode    text,
  categorie  text not null default 'recit',
  contenu    text not null default '',
  ordre      integer not null default 0,
  updated_at timestamptz not null default now()
);

create table public.personnages (
  id                    uuid primary key default gen_random_uuid(),
  nom                   text not null,
  titre                 text,
  affiliation           text,
  role_scenario         text,
  statut                text,
  description           text,
  est_personnage_joueur boolean not null default false,
  avertissement         text,
  ordre                 integer not null default 0,
  updated_at            timestamptz not null default now()
);

create table public.evenements (
  id           uuid primary key default gen_random_uuid(),
  cle          text unique,
  titre        text not null,
  description  text,
  date_prevue  timestamptz,
  lieu         text,
  services     text[] not null default '{}',
  responsables text,
  consignes    text,
  phase_numero integer,
  statut       text not null default 'planifie' check (statut in ('planifie', 'en_cours', 'termine', 'annule')),
  updated_at   timestamptz not null default now()
);

create table public.communiques (
  id         uuid primary key default gen_random_uuid(),
  reference  text,
  titre      text not null,
  chapo      text,
  contenu    text not null default '',
  categorie  text not null default 'prefecture'
             check (categorie in ('prefecture', 'crise', 'prochaine_etape', 'bilan', 'declaration', 'dernier_horizon')),
  emetteur   text,
  epingle    boolean not null default false,
  publie_le  timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Journal des modifications (qui a changé quoi, quand)
create table public.journal_modifs (
  id         bigint generated always as identity primary key,
  at         timestamptz not null default now(),
  pseudo     text,
  action     text not null,
  table_name text not null,
  libelle    text
);

create or replace function public.maj_et_journal()
returns trigger
language plpgsql security definer
set search_path = public
as $$
declare r jsonb;
begin
  if tg_op = 'UPDATE' then new.updated_at := now(); end if;
  r := case when tg_op = 'DELETE' then to_jsonb(old) else to_jsonb(new) end;
  if auth.uid() is not null then
  insert into public.journal_modifs (pseudo, action, table_name, libelle)
  values ((select pseudo from public.admins where user_id = auth.uid()), tg_op, tg_table_name,
          left(coalesce(r->>'titre', r->>'nom', ''), 200));
  end if;
  return case when tg_op = 'DELETE' then old else new end;
end $$;

do $$
declare t text;
begin
  foreach t in array array['phases', 'lore', 'personnages', 'evenements', 'communiques'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('create policy "%1$s_lecture" on public.%1$I for select using (true)', t);
    execute format('create policy "%1$s_ajout" on public.%1$I for insert to authenticated with check (public.est_admin())', t);
    execute format('create policy "%1$s_modif" on public.%1$I for update to authenticated using (public.est_admin()) with check (public.est_admin())', t);
    execute format('create policy "%1$s_suppr" on public.%1$I for delete to authenticated using (public.est_admin())', t);
    execute format('create trigger %1$s_journal before insert or update or delete on public.%1$I for each row execute function public.maj_et_journal()', t);
  end loop;
end $$;

alter table public.admins enable row level security;
create policy "admins_lecture" on public.admins for select to authenticated using (user_id = auth.uid() or public.est_admin());

alter table public.journal_modifs enable row level security;
create policy "journal_lecture" on public.journal_modifs for select to authenticated using (public.est_admin());

-- Défense en profondeur : personne ne modifie les admins ni le journal depuis le site
revoke insert, update, delete on public.admins, public.journal_modifs from anon, authenticated;
revoke execute on function public.maj_et_journal() from public, anon, authenticated;

-- Données initiales générées depuis src/data/contenu.json — à exécuter après schema.sql
begin;
insert into public.phases (numero, titre, periode, date_debut, date_fin, objectif, contexte, services, evenements_prevus, elements_publics, statut) values (1, 'Les premiers signes', 'Semaines 1 à 3', '2026-12-01', '2026-12-21', 'Installer une inquiétude diffuse dans la ville et lancer les premières investigations sans désigner de coupable.', 'Des inscriptions énigmatiques apparaissent sur plusieurs bâtiments publics. Des citoyens reçoivent des messages anonymes évoquant « une vérité enterrée ». Aucun lien n''est encore établi entre ces faits.', array['Police', 'BCSO', 'Services d''enquête', 'Médias', 'Civils et entreprises']::text[], 'Graffitis « L''HORIZON APPROCHE » sur des bâtiments publics
Messages anonymes envoyés à des habitants et à des rédactions
Premières plaintes pour dégradations et harcèlement
Ouverture d''une enquête préliminaire', 'Plusieurs graffitis identiques ont été signalés. La police a ouvert une enquête pour dégradations. Des messages anonymes circulent.', 'en_cours');
insert into public.phases (numero, titre, periode, date_debut, date_fin, objectif, contexte, services, evenements_prevus, elements_publics, statut) values (2, 'L''affaire prend forme', 'Semaines 4 à 6', '2026-12-22', '2027-01-11', 'Faire basculer l''affaire de la simple dégradation vers une menace organisée et identifiable.', 'Des vols ciblés visent du matériel technique et des archives. Un chercheur de Humane Labs est enlevé. Le Dernier Horizon revendique publiquement son existence.', array['Police', 'BCSO', 'Services d''enquête', 'RAID et unités spécialisées', 'Médias', 'Justice']::text[], 'Vols scénarisés de matériel et de documents
Enlèvement du Dr Alexandre Vasseur
Première revendication du Dernier Horizon
Ouverture d''une information judiciaire', 'À venir.', 'a_venir');
insert into public.phases (numero, titre, periode, date_debut, date_fin, objectif, contexte, services, evenements_prevus, elements_publics, statut) values (3, 'Les archives oubliées', 'Semaines 7 à 9', '2027-01-12', '2027-02-01', 'Relier le Dernier Horizon à un passé que certains auraient voulu effacer.', 'Les enquêteurs remontent la piste de documents anciens et d''une installation de recherche abandonnée. Un nom refait surface : Gabriel Morel.', array['Services d''enquête', 'Justice', 'Médias', 'Préfecture', 'Civils et entreprises']::text[], 'Découverte de documents liés au programme GENESIS
Exploration d''une ancienne installation de recherche
Apparition du nom de Gabriel Morel', 'À venir.', 'a_venir');
insert into public.phases (numero, titre, periode, date_debut, date_fin, objectif, contexte, services, evenements_prevus, elements_publics, statut) values (4, 'La crise Humane Labs', 'Semaines 10 à 12', '2027-02-02', '2027-02-22', 'Porter la tension à son maximum et préparer l''événement majeur Horizon Zéro.', 'Une intrusion vise Humane Labs. La situation dégénère en crise : périmètres, négociations, mobilisation de l''ensemble des services.', array['Police', 'BCSO', 'RAID et unités spécialisées', 'BSPP', 'SAMU', 'SMUR', 'EMS', 'Préfecture', 'Gouvernement', 'Médias']::text[], 'Intrusion scénarisée à Humane Labs
Situation de crise et négociations
Soirée « Horizon Zéro » : explosion cinématique, alerte SAIP fictive, brouillard visuel', 'À venir.', 'a_venir');
insert into public.phases (numero, titre, periode, date_debut, date_fin, objectif, contexte, services, evenements_prevus, elements_publics, statut) values (5, 'La ville sous tension', 'Mois 4 et 5', '2027-02-23', '2027-04-30', 'Faire vivre les conséquences politiques, judiciaires, économiques et humaines de la crise.', 'Le scandale éclate au grand jour. Les institutions sont mises en cause et doivent rendre des comptes. La ville cherche à se relever.', array['Préfecture', 'Gouvernement', 'Justice', 'Services administratifs', 'Médias', 'Civils et entreprises', 'Services d''enquête']::text[], 'Scandale public et pression médiatique
Enquête administrative
Enquête judiciaire et auditions
Conséquences institutionnelles', 'À venir.', 'a_venir');
insert into public.phases (numero, titre, periode, date_debut, date_fin, objectif, contexte, services, evenements_prevus, elements_publics, statut) values (6, 'Le véritable horizon', 'Mois 6', '2027-05-01', '2027-05-31', 'Conclure la campagne : révélations finales, responsabilités établies, nouvel équilibre pour la ville.', 'Toutes les pistes convergent. Les responsables sont identifiés et la vérité, quelle qu''elle soit, doit être affrontée.', array['Tous les services']::text[], 'Révélations finales
Identification des responsables
Conclusion de la campagne', 'À venir.', 'a_venir');
insert into public.lore (titre, periode, categorie, contenu, ordre) values ('Humane Labs, fleuron de la recherche', 'Années 2000', 'contexte', 'Humane Labs & Research est un laboratoire privé installé en périphérie de la ville. Officiellement spécialisé dans la recherche biomédicale et les technologies de protection des populations, il travaille régulièrement avec les pouvoirs publics. Son image est celle d''une institution sérieuse, discrète et respectée.', 10);
insert into public.lore (titre, periode, categorie, contenu, ordre) values ('Le programme GENESIS', '2008 – 2011', 'contexte', 'GENESIS était un programme de recherche mené par Humane Labs sur la modélisation et la dispersion d''aérosols dans un environnement urbain, présenté comme un outil de préparation aux crises. Une équipe réduite de scientifiques y était affectée. Le programme a été clôturé de manière anticipée, sans communication particulière.', 20);
insert into public.lore (titre, periode, categorie, contenu, ordre) values ('L''incident dont personne ne parle', '2011', 'contexte', 'Selon la version officielle, un « incident technique sans conséquence » a entraîné la fermeture d''une annexe de recherche de Humane Labs. Le site a été condamné, le personnel réaffecté ou licencié. Quelques articles de l''époque évoquaient des riverains incommodés et des témoignages contradictoires, rapidement oubliés.', 30);
insert into public.lore (titre, periode, categorie, contenu, ordre) values ('L''apparition du Dernier Horizon', 'Aujourd''hui', 'recit', 'Une organisation clandestine se faisant appeler « Le Dernier Horizon » se manifeste. Elle affirme que des institutions ont menti, couvert des abus et sacrifié des vies au nom de la sécurité. Elle ne revendique ni argent ni territoire : elle exige la vérité, et se dit prête à faire tomber ceux qui la cachent.', 40);
insert into public.lore (titre, periode, categorie, contenu, ordre) values ('Ce que réclame l''organisation', 'Revendications', 'recit', 'Dans ses messages, le Dernier Horizon exige la publication intégrale des archives GENESIS, la reconnaissance des victimes de 2011 et la démission des responsables qu''il estime coupables. Ses méthodes, elles, relèvent clairement de l''illégalité : intimidations, vols, enlèvement.', 50);
insert into public.lore (titre, periode, categorie, contenu, ordre) values ('Les premiers événements', 'Phases 1 et 2', 'recit', 'Graffitis, messages anonymes, vols ciblés : les premiers signes semblent anodins avant de dessiner une stratégie. L''enlèvement d''un chercheur de Humane Labs, le Dr Alexandre Vasseur, transforme l''affaire en dossier prioritaire.', 60);
insert into public.lore (titre, periode, categorie, contenu, ordre) values ('La montée de la crise', 'Phases 3 et 4', 'recit', 'Les archives oubliées refont surface et avec elles un nom : Gabriel Morel. La pression monte jusqu''à une intrusion à Humane Labs, point de bascule vers une crise majeure qui mobilise l''ensemble des services de la ville.', 70);
insert into public.lore (titre, periode, categorie, contenu, ordre) values ('L''opération finale', 'Phase 4 — soirée Horizon Zéro', 'recit', 'Une soirée de crise de grande ampleur : explosion cinématique, alerte SAIP fictive, brouillard visuel sur une partie de la ville et activation d''une cellule ORSEC RP. Ce qui se passera ensuite dépendra des choix des joueurs.', 80);
insert into public.personnages (nom, titre, affiliation, role_scenario, statut, description, est_personnage_joueur, avertissement, ordre) values ('Gabriel Morel', 'Ancien responsable scientifique du programme GENESIS', 'Le Dernier Horizon (présumé)', 'Antagoniste présumé — fondateur supposé du Dernier Horizon', 'Introuvable', 'Ancien responsable scientifique associé à GENESIS, Gabriel Morel a quitté Humane Labs peu après la clôture du programme. Depuis, sa trace se perd. Son nom circule désormais dans les milieux qui s''intéressent au Dernier Horizon.', false, null, 10);
insert into public.personnages (nom, titre, affiliation, role_scenario, statut, description, est_personnage_joueur, avertissement, ordre) values ('Dr Alexandre Vasseur', 'Chercheur à Humane Labs', 'Humane Labs & Research', 'Ancien membre du programme GENESIS', 'Libre', 'Chercheur reconnu de Humane Labs, Alexandre Vasseur a fait partie de l''équipe GENESIS en début de carrière. Il découvrira l''existence du Dernier Horizon au moment de son enlèvement.', true, 'Personnage joueur. Alexandre reste entièrement libre de ses décisions, de ses alliances et de ses réactions. Le staff ne lui impose aucun comportement : le scénario s''adapte à lui, pas l''inverse.', 20);
insert into public.personnages (nom, titre, affiliation, role_scenario, statut, description, est_personnage_joueur, avertissement, ordre) values ('Dr Hélène Carrel', 'Directrice générale de Humane Labs', 'Humane Labs & Research', 'Garante de l''image du laboratoire — PNJ', 'En poste', 'À la tête de Humane Labs depuis 2012, Hélène Carrel a reconstruit la réputation du laboratoire après la fermeture de l''annexe. Elle défend la version officielle de l''incident de 2011 et coopère avec les autorités… dans la limite de ce qu''elle juge bon pour l''entreprise.', false, null, 25);
insert into public.personnages (nom, titre, affiliation, role_scenario, statut, description, est_personnage_joueur, avertissement, ordre) values ('« Le Messager »', 'Voix publique du Dernier Horizon', 'Le Dernier Horizon', 'Porte-parole anonyme de l''organisation (PNJ staff)', 'Non identifié', 'Voix modifiée, visage masqué : le Messager signe les communications de l''organisation. Personne ne sait s''il s''agit d''une seule personne.', false, null, 30);
insert into public.personnages (nom, titre, affiliation, role_scenario, statut, description, est_personnage_joueur, avertissement, ordre) values ('Inès Kader', 'Ancienne technicienne du programme GENESIS', 'Aucune (ex-Humane Labs)', 'Témoin clé de la phase 3 — PNJ', 'Discrète', 'Licenciée après la fermeture de l''annexe en 2011, Inès Kader vit depuis loin de la recherche. Elle fait partie des rares personnes à avoir côtoyé Gabriel Morel au quotidien. Elle n''acceptera de parler qu''à quelqu''un en qui elle a confiance.', false, 'Introduite en jeu à partir de la phase 3 : ne pas la faire intervenir avant.', 40);
insert into public.personnages (nom, titre, affiliation, role_scenario, statut, description, est_personnage_joueur, avertissement, ordre) values ('Les cellules du Dernier Horizon', 'Membres de terrain de l''organisation', 'Le Dernier Horizon', 'Exécutants des actions (vols, messages, enlèvement)', 'Actifs', 'Petits groupes cloisonnés qui mènent les actions de l''organisation. Chaque membre n''en sait que le strict nécessaire. Ils peuvent être incarnés par des PNJ du staff ou par des joueurs criminels encadrés.', false, 'Rôles ouverts aux joueurs criminels, uniquement sous encadrement du staff (brief et débrief à chaque action).', 50);
insert into public.evenements (cle, titre, description, date_prevue, lieu, services, responsables, consignes, phase_numero, statut) values ('horizon-zero', 'Soirée Horizon Zéro', 'Événement majeur de la campagne : intrusion à Humane Labs, explosion cinématique, alerte SAIP fictive et brouillard visuel.', '2027-02-20T20:00:00+01:00', 'Humane Labs et secteur nord de la ville', array['Tous les services']::text[], 'Direction scénario', 'Respecter les périmètres. Suivre les communications officielles. Laisser les secours intervenir.', 4, 'planifie');
insert into public.evenements (cle, titre, description, date_prevue, lieu, services, responsables, consignes, phase_numero, statut) values (null, 'Point presse de la préfecture RP', 'Premier point presse sur la série de dégradations et de messages anonymes.', '2026-12-12T21:00:00+01:00', 'Préfecture RP — salle de presse', array['Préfecture', 'Médias', 'Police']::text[], 'Préfecture RP', 'Accréditation presse auprès de la préfecture RP.', 1, 'planifie');
insert into public.communiques (reference, titre, chapo, contenu, categorie, emetteur, epingle, publie_le) values ('OHZ-INFO-001', 'Lancement de l''Opération Horizon Zéro', 'Une campagne narrative de six mois commence sur Grand Paris RP. Tous les services sont invités à y prendre part.', 'L''équipe staff de Grand Paris RP lance « Opération Horizon Zéro », une intrigue évolutive prévue sur environ six mois.

La campagne concerne l''ensemble de la ville : forces de l''ordre, secours, institutions, médias, civils et entreprises. Chaque joueur peut y participer à son niveau, sans obligation.

Consultez la page « Je découvre le projet » pour comprendre l''histoire en deux minutes, et contactez le staff sur Discord pour être impliqué plus directement.', 'prochaine_etape', 'Staff Grand Paris RP', true, '2026-12-01T18:00:00+01:00');
insert into public.communiques (reference, titre, chapo, contenu, categorie, emetteur, epingle, publie_le) values ('PP-RP-2026-014', 'Dégradations en série : la préfecture RP appelle au calme', 'Plusieurs inscriptions identiques ont été relevées sur des bâtiments publics.', 'Plusieurs inscriptions portant la mention « L''HORIZON APPROCHE » ont été constatées sur des bâtiments publics ces derniers jours.

Une enquête a été ouverte. La préfecture RP invite les habitants à signaler toute inscription similaire aux services de police et à ne pas relayer de rumeurs non vérifiées.', 'prefecture', 'Préfecture RP', false, '2026-12-05T19:30:00+01:00');
insert into public.communiques (reference, titre, chapo, contenu, categorie, emetteur, epingle, publie_le) values ('DH-001', '« Vous avez oublié. Nous, non. »', 'Message anonyme reçu par plusieurs rédactions.', '« Ils vous ont dit que c''était un incident. Ils vous ont dit que personne n''avait souffert. Ils vous ont menti.

L''horizon approche. Le dernier. »

— Message transmis anonymement à plusieurs rédactions de la ville. Authenticité non vérifiée.', 'dernier_horizon', 'Source anonyme', false, '2026-12-07T22:10:00+01:00');
commit;
