import { Link } from 'react-router';
import { ArrowRight, BookOpen, CalendarClock, Clock, Compass, Flag, Radio, Target, Users } from 'lucide-react';
import { getCommuniques, getEvenements, getPhases, useDonnees } from '../lib/api';
import { AvertissementFiction, BadgePhase, Reveler } from '../components/ui';
import { dateCourte, dateHeure, libelleCategorie } from '../lib/format';
import type { Evenement, Phase } from '../lib/types';
import { FilActualites } from './Actualites';

/* Silhouette urbaine générée de façon déterministe */
const IMMEUBLES = Array.from({ length: 46 }, (_, i) => {
  const x = i * 27 - 20;
  const h = 30 + ((i * 7919) % 97) + (i % 5 === 0 ? 70 : 0) + (i === 23 ? 120 : 0);
  return { x, w: 22 + ((i * 31) % 9), h };
});

function FondHeros() {
  return (
    <svg viewBox="0 0 1200 700" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <defs>
        <radialGradient id="ciel" cx="50%" cy="80%" r="75%">
          <stop offset="0" stopColor="#15233f" />
          <stop offset=".55" stopColor="#0a1324" />
          <stop offset="1" stopColor="#070d1a" />
        </radialGradient>
        <linearGradient id="lueur" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e63946" stopOpacity="0" />
          <stop offset="1" stopColor="#e63946" stopOpacity=".35" />
        </linearGradient>
        <linearGradient id="sweep" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#2ec4d6" stopOpacity="0" />
          <stop offset="1" stopColor="#2ec4d6" stopOpacity=".22" />
        </linearGradient>
        <linearGradient id="voile" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#070d1a" stopOpacity=".96" />
          <stop offset=".55" stopColor="#070d1a" stopOpacity=".55" />
          <stop offset="1" stopColor="#070d1a" stopOpacity=".1" />
        </linearGradient>
      </defs>
      <rect width="1200" height="700" fill="url(#ciel)" />
      <g stroke="#2ec4d6" fill="none" opacity=".16">
        {[120, 220, 320, 420, 520].map((r) => <circle key={r} cx="600" cy="560" r={r} />)}
        <line x1="600" y1="40" x2="600" y2="560" /><line x1="80" y1="560" x2="1120" y2="560" />
      </g>
      <g className="balayage"><path d="M600 560 L1120 560 A520 520 0 0 0 1050 300 Z" fill="url(#sweep)" /></g>
      <rect x="0" y="420" width="1200" height="140" fill="url(#lueur)" className="horizon-ligne" />
      <g fill="#050a14">
        {IMMEUBLES.map((b, i) => <rect key={i} x={b.x} y={560 - b.h} width={b.w} height={b.h + 2} />)}
      </g>
      <g fill="#f0a93b" opacity=".5">
        {IMMEUBLES.filter((_, i) => i % 3 === 0).map((b, i) => <rect key={i} x={b.x + 6} y={560 - b.h + 12 + (i % 4) * 9} width="3" height="3" />)}
      </g>
      <rect x="0" y="558" width="1200" height="3" fill="#e63946" className="horizon-ligne" />
      <rect x="0" y="561" width="1200" height="140" fill="#050a14" />
      <rect width="1200" height="700" fill="url(#voile)" />
    </svg>
  );
}

export function calculerAvancement(phases: Phase[]) {
  const debut = phases.map((p) => p.date_debut).filter(Boolean).sort()[0];
  const fin = phases.map((p) => p.date_fin).filter(Boolean).sort().slice(-1)[0];
  if (!debut || !fin) return null;
  const d = new Date(debut).getTime(), f = new Date(fin).getTime(), n = Date.now();
  const pct = Math.max(0, Math.min(100, ((n - d) / (f - d)) * 100));
  const semaine = Math.max(1, Math.ceil((n - d) / (7 * 864e5)));
  return { pct, semaine, debut, fin, demarre: n >= d };
}

export function prochainEvenement(evts: Evenement[]) {
  const n = new Date().toISOString();
  return evts.filter((e) => e.date_prevue && e.date_prevue >= n && e.statut !== 'annule')
    .sort((a, b) => a.date_prevue!.localeCompare(b.date_prevue!))[0];
}

export default function Accueil() {
  const phases = useDonnees(getPhases, []);
  const evts = useDonnees(getEvenements, []);
  const actus = useDonnees(() => getCommuniques(), []);
  const liste = phases.data ?? [];
  const enCours = liste.find((p) => p.statut === 'en_cours') ?? liste.find((p) => p.statut === 'a_venir');
  const av = calculerAvancement(liste);
  const prochain = evts.data ? prochainEvenement(evts.data) : undefined;
  const derniere = actus.data?.[0];

  return (
    <>
      <section className="heros">
        <div className="heros-fond"><FondHeros /></div>
        <div className="conteneur">
          <div className="heros-code">
            <span><span className="pastille" style={{ color: 'var(--ambre)' }} />Document de référence staff</span>
            <span><span className="pastille pulse" style={{ color: 'var(--rouge)' }} />Dossier OHZ-2026</span>
            <span>Campagne narrative · 6 mois</span>
          </div>
          <h1>Une vérité peut faire <span className="rouge">tomber</span> une ville.</h1>
          <p className="chapo">
            Une organisation clandestine, <strong>Le Dernier Horizon</strong>, s'attaque aux institutions qu'elle accuse de mensonge.
            Derrière elle, un programme de recherche que tout le monde a voulu oublier : <strong>GENESIS</strong>.
          </p>
          <div className="heros-actions">
            <Link to="/decouvrir" className="btn btn-primaire"><Compass size={18} />Je découvre le projet</Link>
            <Link to="/participer" className="btn btn-contour">Participation des joueurs<ArrowRight size={18} /></Link>
          </div>
        </div>
      </section>

      <div className="conteneur">
        <div className="statut-campagne" aria-label="Statut de la campagne">
          <div>
            <span className="ref">Statut de la campagne</span>
            <div className="valeur">
              {enCours ? <>Phase {enCours.numero} — {enCours.titre}</> : 'Campagne terminée'}
              <small>{enCours && <BadgePhase s={enCours.statut} />}</small>
            </div>
          </div>
          <div>
            <span className="ref">Avancement</span>
            <div className="valeur">
              {av ? (av.demarre ? `Semaine ${Math.min(av.semaine, 26)} / 26` : `Lancement le ${dateCourte(av.debut)}`) : '—'}
              <div className="progression" aria-hidden="true"><span style={{ width: `${av?.pct ?? 0}%` }} /></div>
            </div>
          </div>
          <div>
            <span className="ref">Prochaine étape</span>
            <div className="valeur" style={{ fontSize: '1rem' }}>
              {prochain ? <>{prochain.titre}<small>{dateHeure(prochain.date_prevue)}</small></> : <>À annoncer<small>Suivez les actualités</small></>}
            </div>
          </div>
          <div>
            <span className="ref">Durée estimée</span>
            <div className="valeur">Six mois<small>{av ? `${dateCourte(av.debut)} → ${dateCourte(av.fin)}` : '6 phases'}</small></div>
          </div>
        </div>
      </div>

      <section className="section">
        <div className="conteneur grille grille-2-1" style={{ alignItems: 'start', gap: 48 }}>
          <Reveler>
            <div className="surtitre">Le projet</div>
            <h2>Une intrigue qui traverse toute la ville</h2>
            <p style={{ color: 'var(--texte-2)', fontSize: '1.08rem' }}>
              Pendant environ six mois, <strong>Opération Horizon Zéro</strong> mobilise les forces de l'ordre, les secours, les institutions,
              les médias, les civils et les entreprises de Grand Paris RP autour d'une même affaire. Graffitis, messages anonymes, enlèvement,
              archives oubliées : chaque phase rapproche la ville d'une crise majeure… et d'une vérité dérangeante.
            </p>
            <p style={{ color: 'var(--texte-2)', fontSize: '1.08rem' }}>
              Le scénario est écrit, mais <strong>son issue dépend des joueurs</strong> : leurs enquêtes, leurs décisions et leurs alliances
              façonnent la suite.
            </p>
            <div className="grille grille-2" style={{ marginTop: 28 }}>
              {[
                { i: Target, t: 'Faire vivre toute la ville', d: 'Chaque service a un rôle utile, du premier signalement à la crise finale.' },
                { i: Users, t: 'Créer des liens entre services', d: 'Enquêtes croisées, cellule de crise, conférences de presse.' },
                { i: BookOpen, t: 'Raconter une histoire cohérente', d: 'Un fil rouge sur six mois, des indices, des révélations.' },
                { i: Flag, t: 'Respecter le libre arbitre', d: "Les personnages joueurs restent maîtres de leurs choix." },
              ].map(({ i: I, t, d }) => (
                <div key={t} style={{ display: 'flex', gap: 14 }}>
                  <div className="carte-icone"><I size={20} /></div>
                  <div><h4 style={{ marginBottom: 4 }}>{t}</h4><p style={{ margin: 0, color: 'var(--texte-2)', fontSize: 14.5 }}>{d}</p></div>
                </div>
              ))}
            </div>
          </Reveler>
          <Reveler delai={120}>
            <div className="panneau cadre">
              <div className="panneau-entete"><h3>Contexte</h3><span className="ref">Fiche synthèse</span></div>
              <dl style={{ margin: 0 }}>
                {[
                  ['Univers', 'Grand Paris RP'],
                  ['Support', 'GTA V / FiveM'],
                  ['Antagoniste', 'Le Dernier Horizon'],
                  ['Origine', 'Programme GENESIS — Humane Labs'],
                  ['Durée', 'Environ six mois'],
                  ['Phases', '6'],
                  ['Événement majeur', 'Soirée Horizon Zéro'],
                ].map(([k, v]) => <div className="fiche-ligne" key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
              </dl>
              <Link to="/histoire" className="btn btn-contour btn-petit" style={{ marginTop: 18 }}>Lire l'histoire complète<ArrowRight size={15} /></Link>
            </div>
          </Reveler>
        </div>
      </section>

      <section className="section alt">
        <div className="conteneur">
          <div className="entete-section-ligne">
            <div><div className="surtitre">Feuille de route</div><h2>Six phases, une seule affaire</h2></div>
            <Link to="/phases" className="btn btn-contour btn-petit">Chronologie détaillée<ArrowRight size={15} /></Link>
          </div>
          <div className="grille grille-3">
            {liste.map((p, i) => (
              <Reveler key={p.id} delai={i * 60}>
                <Link to={`/phases/${p.numero}`} className="carte" style={{ height: '100%' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span className="ref">Phase {p.numero} · {p.periode}</span><BadgePhase s={p.statut} />
                  </div>
                  <h3 style={{ margin: 0 }}>{p.titre}</h3>
                  <p className="tronque">{p.contexte}</p>
                </Link>
              </Reveler>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="conteneur grille grille-2-1" style={{ alignItems: 'start', gap: 40 }}>
          <div>
            <div className="entete-section-ligne">
              <div><div className="surtitre">Actualités</div><h2>Dernières communications</h2></div>
              <Link to="/actualites" className="btn btn-contour btn-petit">Tout le fil<ArrowRight size={15} /></Link>
            </div>
            <FilActualites liste={actus.data?.slice(0, 3) ?? []} chargement={actus.chargement} erreur={actus.erreur} />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <div className="panneau" style={{ borderColor: 'rgba(230,57,70,.35)' }}>
              <div className="panneau-entete"><h3><Radio size={16} style={{ verticalAlign: -2, color: 'var(--rouge)' }} /> Soirée Horizon Zéro</h3></div>
              <p style={{ color: 'var(--texte-2)', fontSize: 15 }}>Intrusion, explosion cinématique, alerte SAIP fictive, brouillard visuel, cellule ORSEC RP : l'événement majeur de la campagne.</p>
              <Link to="/operation-finale" className="btn btn-alerte btn-petit"><CalendarClock size={15} />Programme de la soirée</Link>
            </div>
            <div className="panneau">
              <div className="panneau-entete"><h3><Clock size={16} style={{ verticalAlign: -2, color: 'var(--cyan)' }} /> Vous découvrez ?</h3></div>
              <p style={{ color: 'var(--texte-2)', fontSize: 15 }}>L'essentiel de l'histoire en moins de deux minutes, puis la FAQ pour les questions pratiques.</p>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <Link to="/decouvrir" className="btn btn-cyan btn-petit">Je découvre</Link>
                <Link to="/faq" className="btn btn-contour btn-petit">FAQ</Link>
              </div>
            </div>
            {derniere && <p className="ref" style={{ margin: 0 }}>Dernière mise à jour : {dateHeure(derniere.publie_le)} · {libelleCategorie[derniere.categorie]}</p>}
          </div>
        </div>
      </section>

      <div className="conteneur"><AvertissementFiction /></div>
    </>
  );
}
