/*
 * Page d'administration — non référencée dans le menu (adresse : #/gestion).
 * Ne pas compter sur l'adresse cachée pour la sécurité : ce sont la connexion
 * et les règles de la base (supabase/schema.sql) qui empêchent toute modification non autorisée.
 */
import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from 'react';
import type { Session } from '@supabase/supabase-js';
import { CheckCheck, KeyRound, Loader2, LogOut, Pencil, Plus, Trash2 } from 'lucide-react';
import { supabase, messageErreur } from '../lib/supabase';
import { viderCache } from '../lib/api';
import { BadgeEvenement, BadgePhase, Chargement, Encadre, Erreur, Modale, useNotifier, Vide } from '../components/ui';
import { dateCourte, dateHeure, libelleCategorie, libelleStatutEvenement, libelleStatutPhase, options } from '../lib/format';
import { LISTE_SERVICES } from '../data/services';
import type { Communique, Evenement, Lore, Personnage, Phase, StatutPhase } from '../lib/types';

/* ------------------------------------------------------------------ outils */
const versInput = (iso?: string | null) => {
  if (!iso) return '';
  const d = new Date(iso), p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
};
const depuisInput = (v: string) => (v ? new Date(v).toISOString() : null);

async function lister<T>(table: string, ordre: string, asc = true): Promise<T[]> {
  const { data, error } = await supabase!.from(table).select('*').order(ordre, { ascending: asc, nullsFirst: false });
  if (error) throw new Error(messageErreur(error));
  return data as T[];
}
async function ecrire(table: string, id: string | null, valeurs: Record<string, unknown>) {
  const req = id ? supabase!.from(table).update(valeurs).eq('id', id).select('id') : supabase!.from(table).insert(valeurs).select('id');
  const { data, error } = await req;
  if (error) throw new Error(messageErreur(error));
  if (!data?.length) throw new Error("Action refusée : ce compte n'est pas administrateur.");
  viderCache();
}
async function effacer(table: string, id: string) {
  const { data, error } = await supabase!.from(table).delete().eq('id', id).select('id');
  if (error) throw new Error(messageErreur(error));
  if (!data?.length) throw new Error("Suppression refusée : ce compte n'est pas administrateur.");
  viderCache();
}

/* ------------------------------------------------------------------ éditeur générique */
interface Champ {
  nom: string; label: string; requis?: boolean; aide?: string; large?: boolean; defaut?: unknown;
  type: 'texte' | 'long' | 'nombre' | 'date' | 'dateheure' | 'select' | 'multi' | 'case';
  options?: { valeur: string; libelle: string }[];
}
interface Colonne<T> { label: string; rendu: (r: T) => ReactNode }

function Gestion<T extends { id: string }>({ table, ordre, asc = true, nom, champs, colonnes, libelle, actions }: {
  table: string; ordre: string; asc?: boolean; nom: string; champs: Champ[]; colonnes: Colonne<T>[];
  libelle: (r: T) => string; actions?: (r: T, recharger: () => void) => ReactNode;
}) {
  const notifier = useNotifier();
  const [liste, setListe] = useState<T[] | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);
  const [q, setQ] = useState('');
  const [edition, setEdition] = useState<{ id: string | null; v: Record<string, unknown> } | null>(null);
  const [suppr, setSuppr] = useState<T | null>(null);
  const [envoi, setEnvoi] = useState(false);

  const recharger = () => lister<T>(table, ordre, asc).then((d) => { setListe(d); setErreur(null); }).catch((e) => setErreur(e.message));
  useEffect(() => { recharger(); }, [table]); // eslint-disable-line react-hooks/exhaustive-deps

  const filtres = useMemo(() => (liste ?? []).filter((r) => !q || libelle(r).toLowerCase().includes(q.toLowerCase())), [liste, q, libelle]);

  const ouvrir = (r: T | null) => {
    const v: Record<string, unknown> = {};
    for (const c of champs) {
      const x = r ? (r as unknown as Record<string, unknown>)[c.nom] : c.defaut;
      v[c.nom] = c.type === 'dateheure' ? versInput(x as string) : c.type === 'multi' ? x ?? [] : c.type === 'case' ? Boolean(x) : x ?? '';
    }
    setEdition({ id: r?.id ?? null, v });
  };
  const enregistrer = async (e: FormEvent) => {
    e.preventDefault();
    if (!edition) return;
    const sortie: Record<string, unknown> = {};
    for (const c of champs) {
      const x = edition.v[c.nom];
      const vide = x === '' || x === null || x === undefined;
      if (c.requis && vide) { notifier('erreur', `« ${c.label} » est obligatoire.`); return; }
      sortie[c.nom] = c.type === 'dateheure' ? depuisInput(x as string) : c.type === 'nombre' ? (vide ? null : Number(x))
        : c.type === 'multi' || c.type === 'case' ? x : vide ? null : String(x).trim();
    }
    setEnvoi(true);
    try { await ecrire(table, edition.id, sortie); notifier('succes', 'Enregistré.'); setEdition(null); recharger(); }
    catch (x) { notifier('erreur', (x as Error).message); } finally { setEnvoi(false); }
  };
  const confirmerSuppr = async () => {
    if (!suppr) return;
    try { await effacer(table, suppr.id); notifier('succes', 'Supprimé.'); setSuppr(null); recharger(); }
    catch (x) { notifier('erreur', (x as Error).message); }
  };
  const maj = (k: string, x: unknown) => setEdition((e) => e && { ...e, v: { ...e.v, [k]: x } });

  const champ = (c: Champ) => {
    const x = edition!.v[c.nom], id = `a-${c.nom}`;
    let el: ReactNode;
    if (c.type === 'long') el = <textarea id={id} value={x as string} onChange={(e) => maj(c.nom, e.target.value)} />;
    else if (c.type === 'select') el = (
      <select id={id} value={x as string} onChange={(e) => maj(c.nom, e.target.value)}>
        {!c.requis && <option value="">—</option>}
        {c.options!.map((o) => <option key={o.valeur} value={o.valeur}>{o.libelle}</option>)}
      </select>);
    else if (c.type === 'multi') el = (
      <div className="multi">{c.options!.map((o) => {
        const l = (x as string[]) ?? [];
        return <label key={o.valeur}><input type="checkbox" checked={l.includes(o.valeur)} onChange={(e) => maj(c.nom, e.target.checked ? [...l, o.valeur] : l.filter((y) => y !== o.valeur))} />{o.libelle}</label>;
      })}</div>);
    else if (c.type === 'case') el = <label className="case"><input id={id} type="checkbox" checked={Boolean(x)} onChange={(e) => maj(c.nom, e.target.checked)} />{c.aide}</label>;
    else el = <input id={id} type={c.type === 'nombre' ? 'number' : c.type === 'date' ? 'date' : c.type === 'dateheure' ? 'datetime-local' : 'text'}
      value={(x as string) ?? ''} onChange={(e) => maj(c.nom, e.target.value)} />;
    return (
      <div className="champ" key={c.nom} style={c.large || c.type === 'long' || c.type === 'multi' ? { gridColumn: '1 / -1' } : undefined}>
        <label htmlFor={id}>{c.label}{c.requis && <span className="requis">*</span>}</label>
        {el}
        {c.aide && c.type !== 'case' && <span className="aide">{c.aide}</span>}
      </div>
    );
  };

  return (
    <>
      <div className="barre-outils">
        <input type="search" placeholder="Rechercher…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Rechercher" />
        <span className="ref">{filtres.length} élément{filtres.length > 1 ? 's' : ''}</span>
        <button className="btn btn-cyan btn-petit" style={{ marginLeft: 'auto' }} onClick={() => ouvrir(null)}><Plus size={15} />Ajouter {nom}</button>
      </div>
      {erreur && <Erreur message={erreur} onReessayer={recharger} />}
      {!liste && !erreur && <Chargement />}
      {liste && filtres.length === 0 && <Vide>Aucun élément.</Vide>}
      {filtres.length > 0 && (
        <div className="tableau-wrap">
          <table className="tableau">
            <thead><tr>{colonnes.map((c) => <th key={c.label}>{c.label}</th>)}<th className="actions">Actions</th></tr></thead>
            <tbody>{filtres.map((r) => (
              <tr key={r.id}>
                {colonnes.map((c) => <td key={c.label}>{c.rendu(r)}</td>)}
                <td className="actions"><div style={{ display: 'inline-flex', gap: 4, alignItems: 'center' }}>
                  {actions?.(r, recharger)}
                  <button className="bouton-icone" aria-label={`Modifier ${libelle(r)}`} title="Modifier" onClick={() => ouvrir(r)}><Pencil size={15} /></button>
                  <button className="bouton-icone" aria-label={`Supprimer ${libelle(r)}`} title="Supprimer" style={{ color: 'var(--rouge)' }} onClick={() => setSuppr(r)}><Trash2 size={15} /></button>
                </div></td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      )}
      {edition && (
        <Modale large titre={edition.id ? 'Modifier' : `Ajouter ${nom}`} onFermer={() => setEdition(null)}
          pied={<><button className="btn btn-fantome" onClick={() => setEdition(null)}>Annuler</button>
            <button className="btn btn-cyan" form="form-admin" disabled={envoi}>{envoi && <Loader2 size={15} className="spin" />}Enregistrer</button></>}>
          <form id="form-admin" className="ligne-champs" onSubmit={enregistrer} noValidate>{champs.map(champ)}</form>
        </Modale>
      )}
      {suppr && (
        <Modale titre="Confirmer la suppression" onFermer={() => setSuppr(null)}
          pied={<><button className="btn btn-fantome" onClick={() => setSuppr(null)}>Annuler</button><button className="btn btn-alerte" onClick={confirmerSuppr}>Supprimer définitivement</button></>}>
          <Encadre type="alerte">Supprimer « {libelle(suppr)} » ? Cette action est définitive.</Encadre>
        </Modale>
      )}
    </>
  );
}

/* ------------------------------------------------------------------ modules */
const SERVICES = LISTE_SERVICES.map((s) => ({ valeur: s, libelle: s }));

function ModulePhases() {
  const notifier = useNotifier();
  return (
    <Gestion<Phase> table="phases" ordre="numero" nom="une phase" libelle={(r) => `Phase ${r.numero} — ${r.titre}`}
      champs={[
        { nom: 'numero', label: 'Numéro', type: 'nombre', requis: true },
        { nom: 'titre', label: 'Titre', type: 'texte', requis: true },
        { nom: 'periode', label: 'Période affichée', type: 'texte', aide: 'Ex. « Semaines 1 à 3 »' },
        { nom: 'statut', label: 'Statut', type: 'select', requis: true, defaut: 'a_venir', options: options(libelleStatutPhase) },
        { nom: 'date_debut', label: 'Début', type: 'date' },
        { nom: 'date_fin', label: 'Fin', type: 'date' },
        { nom: 'services', label: 'Services concernés', type: 'multi', options: SERVICES },
        { nom: 'objectif', label: 'Objectif', type: 'long' },
        { nom: 'contexte', label: 'Contexte', type: 'long' },
        { nom: 'evenements_prevus', label: 'Événements prévus', type: 'long', aide: 'Un par ligne.' },
        { nom: 'elements_publics', label: 'Ce que le public sait', type: 'long' },
      ]}
      colonnes={[
        { label: '#', rendu: (r) => <span className="mono">{r.numero}</span> },
        { label: 'Phase', rendu: (r) => <strong>{r.titre}</strong> },
        { label: 'Dates', rendu: (r) => <span className="sourdine">{dateCourte(r.date_debut)} → {dateCourte(r.date_fin)}</span> },
        { label: 'Statut', rendu: (r) => <BadgePhase s={r.statut} /> },
      ]}
      actions={(r, recharger) => (
        <select aria-label="Changer le statut" value={r.statut} style={{ width: 'auto', padding: '5px 8px', fontSize: 13 }}
          onChange={async (e) => {
            try { await ecrire('phases', r.id, { statut: e.target.value as StatutPhase }); notifier('succes', `Phase ${r.numero} : ${libelleStatutPhase[e.target.value as StatutPhase]}.`); recharger(); }
            catch (x) { notifier('erreur', (x as Error).message); }
          }}>
          {options(libelleStatutPhase).map((o) => <option key={o.valeur} value={o.valeur}>{o.libelle}</option>)}
        </select>
      )} />
  );
}

function ModuleEvenements() {
  const notifier = useNotifier();
  return (
    <Gestion<Evenement> table="evenements" ordre="date_prevue" nom="un événement" libelle={(r) => r.titre}
      champs={[
        { nom: 'titre', label: 'Titre', type: 'texte', requis: true },
        { nom: 'date_prevue', label: 'Date et heure', type: 'dateheure' },
        { nom: 'lieu', label: 'Lieu', type: 'texte' },
        { nom: 'phase_numero', label: 'Phase', type: 'nombre' },
        { nom: 'statut', label: 'Statut', type: 'select', requis: true, defaut: 'planifie', options: options(libelleStatutEvenement) },
        { nom: 'responsables', label: 'Responsables', type: 'texte' },
        { nom: 'services', label: 'Services mobilisés', type: 'multi', options: SERVICES },
        { nom: 'description', label: 'Description', type: 'long' },
        { nom: 'consignes', label: 'Consignes', type: 'long' },
        { nom: 'cle', label: 'Clé technique', type: 'texte', aide: '« horizon-zero » = date affichée sur la page Opération finale.' },
      ]}
      colonnes={[
        { label: 'Date', rendu: (r) => <span className="mono" style={{ fontSize: 13 }}>{dateHeure(r.date_prevue)}</span> },
        { label: 'Événement', rendu: (r) => <><strong>{r.titre}</strong><div className="sourdine" style={{ fontSize: 13 }}>{r.lieu}</div></> },
        { label: 'Statut', rendu: (r) => <BadgeEvenement s={r.statut} /> },
      ]}
      actions={(r, recharger) => r.statut !== 'termine' && (
        <button className="btn btn-contour btn-petit" onClick={async () => {
          try { await ecrire('evenements', r.id, { statut: 'termine' }); notifier('succes', 'Événement terminé.'); recharger(); }
          catch (x) { notifier('erreur', (x as Error).message); }
        }}><CheckCheck size={14} />Terminé</button>
      )} />
  );
}

const ModuleCommuniques = () => (
  <Gestion<Communique> table="communiques" ordre="publie_le" asc={false} nom="un communiqué" libelle={(r) => r.titre}
    champs={[
      { nom: 'titre', label: 'Titre', type: 'texte', requis: true, large: true },
      { nom: 'categorie', label: 'Catégorie', type: 'select', requis: true, defaut: 'prefecture', options: options(libelleCategorie) },
      { nom: 'emetteur', label: 'Émetteur', type: 'texte' },
      { nom: 'reference', label: 'Référence', type: 'texte' },
      { nom: 'publie_le', label: 'Date de publication', type: 'dateheure', requis: true, defaut: new Date().toISOString(), aide: 'Date future = publication programmée.' },
      { nom: 'epingle', label: 'Épingler', type: 'case', aide: 'Afficher en tête du fil' },
      { nom: 'chapo', label: 'Résumé', type: 'long' },
      { nom: 'contenu', label: 'Contenu', type: 'long', requis: true },
    ]}
    colonnes={[
      { label: 'Publication', rendu: (r) => <><span className="mono" style={{ fontSize: 13 }}>{dateHeure(r.publie_le)}</span>
        {new Date(r.publie_le) > new Date() && <div><span className="badge ambre">Programmé</span></div>}</> },
      { label: 'Titre', rendu: (r) => <><strong>{r.titre}</strong><div className="sourdine" style={{ fontSize: 13 }}>{libelleCategorie[r.categorie]}</div></> },
    ]} />
);

const ModulePersonnages = () => (
  <Gestion<Personnage> table="personnages" ordre="ordre" nom="un personnage" libelle={(r) => r.nom}
    champs={[
      { nom: 'nom', label: 'Nom', type: 'texte', requis: true },
      { nom: 'titre', label: 'Titre / fonction', type: 'texte' },
      { nom: 'affiliation', label: 'Affiliation', type: 'texte' },
      { nom: 'role_scenario', label: 'Rôle', type: 'texte' },
      { nom: 'statut', label: 'Statut affiché', type: 'texte', aide: 'Ex. « Recherché », « Libre »' },
      { nom: 'ordre', label: 'Ordre d’affichage', type: 'nombre', requis: true, defaut: 100 },
      { nom: 'est_personnage_joueur', label: 'Personnage joueur', type: 'case', aide: 'Incarné par un joueur' },
      { nom: 'description', label: 'Description', type: 'long' },
      { nom: 'avertissement', label: 'Encadré important', type: 'long' },
    ]}
    colonnes={[
      { label: 'Nom', rendu: (r) => <><strong>{r.nom}</strong><div className="sourdine" style={{ fontSize: 13 }}>{r.titre}</div></> },
      { label: 'Statut', rendu: (r) => r.statut && <span className="badge ambre">{r.statut}</span> },
      { label: 'Type', rendu: (r) => r.est_personnage_joueur ? <span className="badge cyan">Joueur</span> : <span className="badge gris">PNJ</span> },
    ]} />
);

const ModuleHistoire = () => (
  <Gestion<Lore> table="lore" ordre="ordre" nom="une entrée" libelle={(r) => r.titre}
    champs={[
      { nom: 'titre', label: 'Titre', type: 'texte', requis: true },
      { nom: 'periode', label: 'Période', type: 'texte' },
      { nom: 'ordre', label: 'Ordre', type: 'nombre', requis: true, defaut: 100 },
      { nom: 'categorie', label: 'Catégorie', type: 'select', requis: true, defaut: 'recit', options: [
        { valeur: 'contexte', libelle: 'Contexte' }, { valeur: 'recit', libelle: 'Récit' }, { valeur: 'revelation', libelle: 'Révélation' }] },
      { nom: 'contenu', label: 'Contenu', type: 'long', requis: true },
    ]}
    colonnes={[
      { label: 'Ordre', rendu: (r) => <span className="mono">{r.ordre}</span> },
      { label: 'Période', rendu: (r) => <span className="sourdine">{r.periode}</span> },
      { label: 'Titre', rendu: (r) => <strong>{r.titre}</strong> },
    ]} />
);

function ModuleJournal() {
  const [l, setL] = useState<{ id: number; at: string; pseudo: string | null; action: string; table_name: string; libelle: string }[] | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);
  useEffect(() => {
    supabase!.from('journal_modifs').select('*').order('at', { ascending: false }).limit(300)
      .then(({ data, error }) => (error ? setErreur(messageErreur(error)) : setL(data)));
  }, []);
  const act: Record<string, string> = { INSERT: 'Création', UPDATE: 'Modification', DELETE: 'Suppression' };
  if (erreur) return <Erreur message={erreur} />;
  if (!l) return <Chargement />;
  if (!l.length) return <Vide>Aucune modification enregistrée.</Vide>;
  return (
    <div className="tableau-wrap"><table className="tableau">
      <thead><tr><th>Date</th><th>Par</th><th>Action</th><th>Rubrique</th><th>Élément</th></tr></thead>
      <tbody>{l.map((x) => (
        <tr key={x.id}><td className="mono" style={{ fontSize: 12.5 }}>{dateHeure(x.at)}</td><td>{x.pseudo ?? '—'}</td>
          <td><span className={`badge ${x.action === 'DELETE' ? 'rouge' : x.action === 'INSERT' ? 'vert' : 'bleu'}`}>{act[x.action] ?? x.action}</span></td>
          <td className="mono" style={{ fontSize: 13 }}>{x.table_name}</td><td className="sourdine">{x.libelle}</td></tr>
      ))}</tbody>
    </table></div>
  );
}

const MODULES = [
  { id: 'phases', libelle: 'Phases', C: ModulePhases },
  { id: 'evenements', libelle: 'Événements', C: ModuleEvenements },
  { id: 'communiques', libelle: 'Communiqués', C: ModuleCommuniques },
  { id: 'personnages', libelle: 'Personnages', C: ModulePersonnages },
  { id: 'histoire', libelle: 'Histoire', C: ModuleHistoire },
  { id: 'journal', libelle: 'Journal des modifications', C: ModuleJournal },
];

/* ------------------------------------------------------------------ page */
export default function Admin() {
  const [session, setSession] = useState<Session | null>(null);
  const [admin, setAdmin] = useState<{ pseudo: string } | null>(null);
  const [pret, setPret] = useState(false);
  const [onglet, setOnglet] = useState('phases');
  const [email, setEmail] = useState('');
  const [mdp, setMdp] = useState('');
  const [erreur, setErreur] = useState<string | null>(null);
  const [envoi, setEnvoi] = useState(false);

  useEffect(() => {
    document.title = 'Administration — Horizon Zéro';
    if (!supabase) { setPret(true); return; }
    const sb = supabase;
    const charger = async (s: Session | null) => {
      setSession(s);
      if (s) {
        const { data } = await sb.from('admins').select('pseudo').eq('user_id', s.user.id).maybeSingle();
        setAdmin(data);
      } else setAdmin(null);
      setPret(true);
    };
    sb.auth.getSession().then(({ data }) => charger(data.session));
    const { data: abo } = sb.auth.onAuthStateChange((_e, s) => { setTimeout(() => charger(s), 0); });
    return () => abo.subscription.unsubscribe();
  }, []);

  const connexion = async (e: FormEvent) => {
    e.preventDefault();
    setErreur(null); setEnvoi(true);
    const { error } = await supabase!.auth.signInWithPassword({ email: email.trim(), password: mdp });
    setEnvoi(false);
    if (error) setErreur(messageErreur(error));
  };
  const deconnexion = () => supabase!.auth.signOut();
  const Module = MODULES.find((m) => m.id === onglet)!.C;

  return (
    <section className="section serree">
      <div className="conteneur">
        <div className="staff-entete">
          <div><div className="surtitre rouge">Accès restreint</div><h1>Administration</h1>
            <p>Gestion en direct des phases, événements, communiqués, personnages et de l'histoire.</p></div>
          {admin && <button className="btn btn-contour btn-petit" onClick={deconnexion}><LogOut size={15} />Déconnexion ({admin.pseudo})</button>}
        </div>

        {!pret ? <Chargement /> : !supabase ? (
          <Encadre type="ambre" titre="Base de données non configurée">
            Renseignez l'adresse et la clé publique Supabase dans <code>public/config.js</code> (voir le README, section « Base de données et administration »).
          </Encadre>
        ) : !session ? (
          <form className="panneau cadre formulaire" style={{ maxWidth: 440 }} onSubmit={connexion} noValidate>
            <div className="champ"><label htmlFor="ad-mail">E-mail</label><input id="ad-mail" type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} /></div>
            <div className="champ"><label htmlFor="ad-mdp">Mot de passe</label><input id="ad-mdp" type="password" autoComplete="current-password" value={mdp} onChange={(e) => setMdp(e.target.value)} /></div>
            {erreur && <Encadre type="alerte">{erreur}</Encadre>}
            <button className="btn btn-primaire" disabled={envoi || !email || !mdp}>{envoi ? <Loader2 size={16} className="spin" /> : <KeyRound size={16} />}Se connecter</button>
          </form>
        ) : !admin ? (
          <>
            <Encadre type="alerte" titre="Compte non autorisé">Ce compte n'est pas inscrit dans la table des administrateurs.</Encadre>
            <button className="btn btn-contour" style={{ marginTop: 14 }} onClick={deconnexion}><LogOut size={15} />Se déconnecter</button>
          </>
        ) : (
          <>
            <div className="onglets" role="tablist">
              {MODULES.map((m) => <button key={m.id} role="tab" aria-selected={onglet === m.id} onClick={() => setOnglet(m.id)}>{m.libelle}</button>)}
            </div>
            <Module key={onglet} />
          </>
        )}
      </div>
    </section>
  );
}
