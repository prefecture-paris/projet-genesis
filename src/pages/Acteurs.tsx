import type { ReactNode } from 'react';
import { Link, useParams } from 'react-router';
import { ArrowLeft, ArrowRight, Ban, Flame, Handshake, ListChecks, Map } from 'lucide-react';
import { SERVICES } from '../data/services';
import { IconeService, PageTitre, Reveler, Vide } from '../components/ui';

export default function Acteurs() {
  return (
    <>
      <PageTitre surtitre="Organisation" titre="Les acteurs du projet"
        chapo="Chaque service a un rôle à jouer, pendant la campagne comme pendant la crise finale. Sélectionnez une fiche pour connaître ses missions, ses interactions et ses limites." />
      <section className="section serree">
        <div className="conteneur">
          <div className="grille grille-3">
            {SERVICES.map((s, i) => (
              <Reveler key={s.slug} delai={i * 50}>
                <Link to={`/acteurs/${s.slug}`} className={`carte accent-${s.accent}`} style={{ height: '100%' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                    <div className="carte-icone"><IconeService cle={s.icone} /></div>
                    <span className="ref">Fiche {s.code}</span>
                  </div>
                  <h3 style={{ margin: '6px 0 0' }}>{s.nom}</h3>
                  <p>{s.accroche}</p>
                  <div className="puces" style={{ marginTop: 4 }}>{s.unites.map((u) => <span className="puce" key={u.nom}>{u.nom}</span>)}</div>
                  <div className="carte-pied"><span>Ouvrir la fiche</span><ArrowRight size={16} /></div>
                </Link>
              </Reveler>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

export function FicheActeur() {
  const { slug } = useParams();
  const i = SERVICES.findIndex((s) => s.slug === slug);
  const s = SERVICES[i];
  if (!s) return <div className="conteneur section"><Vide>Fiche introuvable. <Link to="/acteurs">Voir tous les acteurs</Link></Vide></div>;
  const suivant = SERVICES[(i + 1) % SERVICES.length];

  const Bloc = ({ titre, icone, items, cls = '' }: { titre: string; icone: ReactNode; items: string[]; cls?: string }) => (
    <div className="panneau">
      <div className="panneau-entete"><h3 style={{ display: 'flex', gap: 10, alignItems: 'center' }}>{icone}{titre}</h3></div>
      <ul className={`liste ${cls}`}>{items.map((x) => <li key={x}>{x}</li>)}</ul>
    </div>
  );

  return (
    <>
      <PageTitre fil="Les acteurs" surtitre={`Fiche ${s.code}`} titre={s.nom} chapo={s.accroche} />
      <section className="section serree">
        <div className="conteneur">
          <div className="grille grille-2-1" style={{ alignItems: 'start' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              <div className="panneau cadre">
                <div className="panneau-entete"><h3>Présentation</h3><div className={`carte-icone ${s.accent}`}><IconeService cle={s.icone} /></div></div>
                <p style={{ color: 'var(--texte-2)', fontSize: '1.05rem' }}>{s.presentation}</p>
                <div className="tableau-wrap">
                  <table className="tableau">
                    <thead><tr><th>Unité</th><th>Rôle dans la campagne</th></tr></thead>
                    <tbody>{s.unites.map((u) => <tr key={u.nom}><td style={{ fontWeight: 650, whiteSpace: 'nowrap' }}>{u.nom}</td><td style={{ color: 'var(--texte-2)' }}>{u.role}</td></tr>)}</tbody>
                  </table>
                </div>
              </div>
              <div className="grille grille-2">
                <Bloc titre="Missions pendant la campagne" icone={<Map size={18} color="var(--cyan)" />} items={s.missionsCampagne} />
                <Bloc titre="Missions pendant la crise finale" icone={<Flame size={18} color="var(--rouge)" />} items={s.missionsCrise} cls="rouge" />
              </div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              <Bloc titre="Responsabilités" icone={<ListChecks size={18} color="var(--cyan)" />} items={s.responsabilites} />
              <div className="panneau">
                <div className="panneau-entete"><h3 style={{ display: 'flex', gap: 10, alignItems: 'center' }}><Handshake size={18} color="var(--cyan)" />Interactions</h3></div>
                <dl style={{ margin: 0 }}>{s.interactions.map((x) => <div className="fiche-ligne" key={x.avec}><dt>{x.avec}</dt><dd style={{ color: 'var(--texte-2)' }}>{x.detail}</dd></div>)}</dl>
              </div>
              <div className="panneau" style={{ borderColor: 'rgba(240,169,59,.35)' }}>
                <div className="panneau-entete"><h3 style={{ display: 'flex', gap: 10, alignItems: 'center' }}><Ban size={18} color="var(--ambre)" />Limites de l'intervention RP</h3></div>
                <ul className="liste ambre">{s.limites.map((x) => <li key={x}>{x}</li>)}</ul>
              </div>
            </div>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 30, gap: 12, flexWrap: 'wrap' }}>
            <Link to="/acteurs" className="btn btn-fantome"><ArrowLeft size={16} />Tous les acteurs</Link>
            <Link to={`/acteurs/${suivant.slug}`} className="btn btn-contour">{suivant.nom}<ArrowRight size={16} /></Link>
          </div>
        </div>
      </section>
    </>
  );
}
