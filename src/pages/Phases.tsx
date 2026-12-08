import { useEffect, useState, type KeyboardEvent } from 'react';
import { useNavigate, useParams } from 'react-router';
import { CalendarRange, Eye, ListOrdered, Target, Users } from 'lucide-react';
import { getPhases, useDonnees } from '../lib/api';
import { BadgePhase, Chargement, Erreur, PageTitre, Paragraphes } from '../components/ui';
import { dateCourte, lignes } from '../lib/format';

export default function Phases() {
  const { numero } = useParams();
  const nav = useNavigate();
  const { data, chargement, erreur, recharger } = useDonnees(getPhases, []);
  const liste = data ?? [];
  const parDefaut = liste.find((p) => p.statut === 'en_cours') ?? liste[0];
  const [choix, setChoix] = useState<number | null>(numero ? Number(numero) : null);
  useEffect(() => { if (numero) setChoix(Number(numero)); }, [numero]);
  const p = liste.find((x) => x.numero === choix) ?? parDefaut;

  const choisir = (n: number) => { setChoix(n); nav(`/phases/${n}`, { replace: true, preventScrollReset: true }); };
  const surClavier = (e: KeyboardEvent) => {
    if (!p) return;
    const i = liste.indexOf(p);
    if (e.key === 'ArrowRight' && i < liste.length - 1) choisir(liste[i + 1].numero);
    if (e.key === 'ArrowLeft' && i > 0) choisir(liste[i - 1].numero);
  };

  return (
    <>
      <PageTitre surtitre="Chronologie interactive" titre="Les six phases de la campagne"
        chapo="De premiers signes anodins jusqu'au véritable horizon : sélectionnez une phase pour voir son objectif, son contexte, les services concernés et ce que le public en sait." />
      <section className="section serree">
        <div className="conteneur">
          {chargement && <Chargement />}
          {erreur && <Erreur message={erreur} onReessayer={recharger} />}
          {p && (
            <>
              <div className="frise" role="tablist" aria-label="Phases" onKeyDown={surClavier}>
                {liste.map((x) => (
                  <button key={x.id} role="tab" aria-selected={x.id === p.id} tabIndex={x.id === p.id ? 0 : -1}
                    className={`frise-etape ${x.statut} ${x.id === p.id ? 'choisie' : ''}`} onClick={() => choisir(x.numero)}>
                    <span className="frise-point">{x.numero}</span>
                    <span className="frise-titre">{x.titre}</span>
                    <span className="frise-periode">{x.periode}</span>
                  </button>
                ))}
              </div>

              <div className="detail-phase" key={p.id} role="tabpanel">
                <div className="panneau cadre" style={{ marginBottom: 20 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
                    <span className="ref">Phase {p.numero} · {p.periode} · {dateCourte(p.date_debut)} → {dateCourte(p.date_fin)}</span>
                    <BadgePhase s={p.statut} />
                  </div>
                  <h2 style={{ margin: '12px 0 8px' }}>{p.titre}</h2>
                  <div style={{ color: 'var(--texte-2)', fontSize: '1.06rem' }}><Paragraphes texte={p.contexte} /></div>
                </div>
                <div className="grille grille-2">
                  <div className="panneau">
                    <div className="panneau-entete"><h3 style={{ display: 'flex', gap: 10 }}><Target size={18} color="var(--cyan)" />Objectif</h3></div>
                    <p style={{ color: 'var(--texte-2)', margin: 0 }}>{p.objectif}</p>
                  </div>
                  <div className="panneau">
                    <div className="panneau-entete"><h3 style={{ display: 'flex', gap: 10 }}><Users size={18} color="var(--cyan)" />Services concernés</h3></div>
                    <div className="puces">{p.services.map((s) => <span className="puce" key={s}>{s}</span>)}</div>
                  </div>
                  <div className="panneau">
                    <div className="panneau-entete"><h3 style={{ display: 'flex', gap: 10 }}><ListOrdered size={18} color="var(--cyan)" />Événements prévus</h3></div>
                    <ul className="liste">{lignes(p.evenements_prevus).map((l) => <li key={l}>{l}</li>)}</ul>
                  </div>
                  <div className="panneau" style={{ borderColor: 'rgba(46,196,214,.3)' }}>
                    <div className="panneau-entete"><h3 style={{ display: 'flex', gap: 10 }}><Eye size={18} color="var(--cyan)" />Ce que le public sait</h3></div>
                    <div style={{ color: 'var(--texte-2)' }}><Paragraphes texte={p.elements_publics || 'Aucun élément public pour le moment.'} /></div>
                  </div>
                </div>
              </div>

              <div className="tableau-wrap" style={{ marginTop: 40 }}>
                <table className="tableau">
                  <thead><tr><th>#</th><th>Phase</th><th><CalendarRange size={12} /> Période</th><th>Dates indicatives</th><th>Statut</th></tr></thead>
                  <tbody>
                    {liste.map((x) => (
                      <tr key={x.id} style={{ cursor: 'pointer' }} onClick={() => { choisir(x.numero); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>
                        <td className="mono">{x.numero}</td><td style={{ fontWeight: 650 }}>{x.titre}</td>
                        <td>{x.periode}</td><td className="sourdine">{dateCourte(x.date_debut)} → {dateCourte(x.date_fin)}</td>
                        <td><BadgePhase s={x.statut} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      </section>
    </>
  );
}
