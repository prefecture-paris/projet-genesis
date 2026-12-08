import { useState } from 'react';
import { Link } from 'react-router';
import { AlertOctagon, CircleSlash, Megaphone, ShieldAlert, Siren } from 'lucide-react';
import { getEvenements, useDonnees } from '../lib/api';
import { AvertissementFiction, BadgeEvenement, Encadre, IconeService, PageTitre, Reveler } from '../components/ui';
import { CHRONO_FINALE, CONSIGNES_FINALE, ZONES_FINALE } from '../data/editorial';
import { SERVICES } from '../data/services';
import { dateLongue } from '../lib/format';

function CarteSecteur() {
  const [actif, setActif] = useState<string>('labs');
  const z = ZONES_FINALE.find((x) => x.id === actif)!;
  return (
    <div className="grille grille-2-1" style={{ alignItems: 'start' }}>
      <div className="carte-zone" role="group" aria-label="Carte indicative du secteur">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <pattern id="g" width="5" height="5" patternUnits="userSpaceOnUse"><path d="M5 0H0V5" fill="none" stroke="rgba(150,175,215,.08)" strokeWidth=".2" /></pattern>
            <radialGradient id="fog"><stop offset="0" stopColor="#c9d3e3" stopOpacity=".28" /><stop offset="1" stopColor="#c9d3e3" stopOpacity="0" /></radialGradient>
          </defs>
          <rect width="100" height="100" fill="url(#g)" />
          <path d="M0 70 C20 66 35 78 55 72 S85 60 100 66" stroke="#15396a" strokeWidth="5" fill="none" opacity=".7" />
          <g stroke="rgba(150,175,215,.22)" strokeWidth=".7" fill="none">
            <path d="M0 45H100M30 0V100M70 0V100M0 20L100 85M12 100L60 0" />
          </g>
          <ellipse cx="50" cy="46" rx="30" ry="22" fill="url(#fog)" />
          <circle cx="58" cy="34" r="12" fill="rgba(230,57,70,.08)" stroke="#e63946" strokeWidth=".4" strokeDasharray="1.5 1" />
          <circle cx="58" cy="34" r="22" fill="none" stroke="#f0a93b" strokeWidth=".3" strokeDasharray="1 1.2" />
        </svg>
        {ZONES_FINALE.map((m) => (
          <button key={m.id} className={`marqueur ${m.type} ${actif === m.id ? 'actif' : ''}`} style={{ left: `${m.x}%`, top: `${m.y}%` }}
            onClick={() => setActif(m.id)} aria-pressed={actif === m.id}>
            <span className="point" /><span className="nom">{m.nom}</span>
          </button>
        ))}
      </div>
      <div className="panneau" aria-live="polite">
        <span className="ref">Zone sélectionnée</span>
        <h3 style={{ margin: '6px 0 8px' }}>{z.nom}</h3>
        <p style={{ color: 'var(--texte-2)' }}>{z.detail}</p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 13, color: 'var(--texte-2)', marginTop: 14 }}>
          <span><span className="pastille" style={{ color: 'var(--rouge)', marginRight: 8 }} />Zone d'exclusion</span>
          <span><span className="pastille" style={{ color: 'var(--ambre)', marginRight: 8 }} />Zone de vigilance / brouillard</span>
          <span><span className="pastille" style={{ color: 'var(--cyan)', marginRight: 8 }} />Poste opérationnel</span>
          <span><span className="pastille" style={{ color: '#c9d3e3', marginRight: 8 }} />Accueil / presse</span>
        </div>
        <p className="sourdine" style={{ fontSize: 12.5, marginTop: 14, marginBottom: 0 }}>Plan schématique et indicatif. Les périmètres réels sont fixés en jeu par le commandement RP.</p>
      </div>
    </div>
  );
}

export default function OperationFinale() {
  const { data } = useDonnees(getEvenements, []);
  const evt = data?.find((e) => e.cle === 'horizon-zero');

  return (
    <>
      <PageTitre surtitre="Événement majeur" titre="Opération finale — Horizon Zéro"
        chapo="La nuit où la crise éclate au grand jour. Une soirée de grande ampleur qui mobilise l'ensemble des services de la ville.">
        {evt?.date_prevue && <span className="badge rouge">{dateLongue(evt.date_prevue)} · date indicative</span>}
        {evt && <BadgeEvenement s={evt.statut} />}
        {evt?.lieu && <span className="badge gris">{evt.lieu}</span>}
      </PageTitre>

      <section className="section serree">
        <div className="conteneur">
          <Encadre type="alerte" titre="Fiction RP">
            L'explosion, l'alerte SAIP, le brouillard et l'ensemble de l'incident sont des éléments <strong>purement fictifs et visuels</strong> de GTA RP.
            Aucune alerte réelle n'est émise. Aucun risque réel n'existe.
          </Encadre>
          <div className="grille grille-2" style={{ marginTop: 28 }}>
            <div className="panneau">
              <h3>Contexte</h3>
              <p style={{ color: 'var(--texte-2)' }}>
                Après des semaines de tension, l'affaire du Dernier Horizon atteint Humane Labs. Une intrusion dégénère en situation de crise. Ce soir-là,
                une explosion cinématique, une alerte à la population fictive et l'apparition d'un brouillard visuel sur une partie de la ville obligent toutes les
                institutions à agir ensemble.
              </p>
            </div>
            <div className="panneau">
              <h3>Objectifs RP</h3>
              <ul className="liste">
                <li>Gérer une crise multi-services réaliste et coordonnée</li>
                <li>Protéger la population et prendre en charge les victimes</li>
                <li>Poursuivre l'enquête au cœur de la crise</li>
                <li>Informer la ville de façon fiable</li>
                <li>Créer des conséquences durables pour la phase 5</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section className="section alt">
        <div className="conteneur">
          <div className="entete-section"><div className="surtitre rouge">Chronologie indicative</div><h2>Déroulé de la soirée</h2>
            <p>Horaires indicatifs, susceptibles d'évoluer selon le déroulement en jeu.</p></div>
          <div className="grille grille-2-1" style={{ alignItems: 'start', gap: 40 }}>
            <div className="chrono">
              {CHRONO_FINALE.map((c, i) => (
                <Reveler key={c.heure} delai={i * 40}>
                  <div className={`chrono-item ${c.niveau}`}>
                    <div className="chrono-periode" style={{ color: c.niveau === 'crit' ? 'var(--rouge)' : c.niveau === 'warn' ? 'var(--ambre)' : undefined }}>
                      {c.heure.replace(':', ' h ')}
                    </div>
                    <h3>{c.titre}</h3>
                    <p>{c.detail}</p>
                  </div>
                </Reveler>
              ))}
            </div>
            <div style={{ position: 'sticky', top: 90 }}>
              <div className="panneau" style={{ background: '#000', borderColor: 'rgba(230,57,70,.4)' }} aria-label="Aperçu de l'alerte fictive">
                <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 10 }}>
                  <AlertOctagon color="var(--rouge)" />
                  <span className="mono" style={{ color: 'var(--rouge)', fontWeight: 700, letterSpacing: '.1em', fontSize: 13 }}>ALERTE — FICTION RP</span>
                </div>
                <p className="mono" style={{ fontSize: 13.5, color: '#f3d6d8', margin: 0 }}>
                  [EXERCICE RP] Incident en cours secteur nord. Éloignez-vous de la zone. Suivez les consignes des autorités RP. Ne vous rendez pas sur place.
                </p>
                <p className="sourdine" style={{ fontSize: 12, marginTop: 12, marginBottom: 0 }}>Aperçu du type d'alerte affichée en jeu à 20 h 50. Aucune alerte réelle.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="conteneur">
          <div className="entete-section"><div className="surtitre">Carte interactive</div><h2>Le secteur de crise</h2>
            <p>Cliquez sur un point pour voir son rôle pendant la soirée.</p></div>
          <CarteSecteur />
        </div>
      </section>

      <section className="section alt">
        <div className="conteneur">
          <div className="entete-section"><div className="surtitre">Mobilisation</div><h2>Services mobilisés</h2></div>
          <div className="grille grille-3">
            {SERVICES.filter((s) => s.slug !== 'dernier-horizon').map((s) => (
              <Link key={s.slug} to={`/acteurs/${s.slug}`} className={`carte accent-${s.accent}`}>
                <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}><div className="carte-icone"><IconeService cle={s.icone} /></div><h3 style={{ margin: 0 }}>{s.nom}</h3></div>
                <ul className="liste">{s.missionsCrise.slice(0, 3).map((m) => <li key={m}>{m}</li>)}</ul>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="conteneur grille grille-2" style={{ alignItems: 'start', gap: 32 }}>
          <div>
            <div className="surtitre rouge">Consignes RP</div>
            <h2>Ce que chaque joueur doit respecter</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 20 }}>
              {CONSIGNES_FINALE.map((c, i) => (
                <div key={c.titre} className="carte" style={{ flexDirection: 'row', gap: 16, alignItems: 'flex-start', padding: 18 }}>
                  <div className="carte-icone red">{[<CircleSlash key={0} size={20} />, <Megaphone key={1} size={20} />, <Siren key={2} size={20} />, <ShieldAlert key={3} size={20} />, <CircleSlash key={4} size={20} />][i]}</div>
                  <div><h4 style={{ margin: '0 0 2px' }}>{c.titre}</h4><p>{c.detail}</p></div>
                </div>
              ))}
            </div>
          </div>
          <div>
            <div className="surtitre">Et ensuite</div>
            <h2>Conséquences prévues</h2>
            <ul className="liste" style={{ marginTop: 20 }}>
              <li>Ouverture de la phase 5 : scandale public et pression médiatique</li>
              <li>Enquête administrative sur Humane Labs et sur la gestion de la crise</li>
              <li>Enquête judiciaire, auditions et éventuelles mises en cause</li>
              <li>Conséquences économiques pour les entreprises du secteur touché</li>
              <li>Suivi hospitalier et témoignages des victimes</li>
              <li>Évolution du rapport de force avec le Dernier Horizon</li>
            </ul>
            <div style={{ marginTop: 24 }}><AvertissementFiction /></div>
          </div>
        </div>
      </section>
    </>
  );
}
