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
