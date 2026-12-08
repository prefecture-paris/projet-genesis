import { Link } from 'react-router';
import { ArrowRight, Flag, ShieldAlert, Users } from 'lucide-react';
import contenu from '../data/contenu.json';
import { AvertissementFiction, Encadre, PageTitre, Reveler } from '../components/ui';

const e = contenu.enlevement;

export default function Enlevement() {
  return (
    <>
      <PageTitre surtitre={e.periode} titre="L'enlèvement du Dr Alexandre Vasseur"
        chapo="Le moment où l'affaire bascule : le Dernier Horizon sort de l'ombre.">
        <span className="badge rouge">Événement clé</span>
        <span className="badge cyan">Personnage joueur concerné</span>
      </PageTitre>

      <section className="section serree">
        <div className="conteneur grille grille-2-1" style={{ alignItems: 'start', gap: 32 }}>
          <div>
            <div className="panneau cadre">
              <h3>Résumé</h3>
              <p style={{ color: 'var(--texte-2)', fontSize: '1.05rem', margin: 0 }}>{e.resume}</p>
            </div>
            <div className="panneau" style={{ marginTop: 20 }}>
              <h3 style={{ display: 'flex', gap: 10 }}><Flag size={18} color="var(--cyan)" />Objectifs narratifs</h3>
              <ul className="liste">{e.objectifs.map((o) => <li key={o}>{o}</li>)}</ul>
            </div>
          </div>
          <Encadre type="ambre" titre="Alexandre reste libre">
            Alexandre Vasseur est incarné par un joueur. Il découvre l'organisation au moment de son enlèvement et reste maître de ses décisions,
            de ses alliances et de ses réactions. Le scénario s'adapte à lui, pas l'inverse.
          </Encadre>
        </div>
      </section>

      <section className="section alt">
        <div className="conteneur">
          <div className="entete-section"><div className="surtitre rouge">Déroulé indicatif</div><h2>Étape par étape</h2>
            <p>Trame prévue par le staff. Le déroulé réel dépend des choix des joueurs.</p></div>
          <div className="chrono" style={{ maxWidth: 820 }}>
            {e.deroule.map((d, i) => (
              <Reveler key={d.titre} delai={i * 40}>
                <div className={`chrono-item ${d.titre === "L'enlèvement" ? 'crit' : ''}`}>
                  <div className="chrono-periode">{d.etape}</div>
                  <h3>{d.titre}</h3>
                  <p>{d.detail}</p>
                </div>
              </Reveler>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="conteneur grille grille-2" style={{ alignItems: 'start', gap: 32 }}>
          <div>
            <div className="surtitre">Mobilisation</div>
            <h2 style={{ display: 'flex', gap: 12, alignItems: 'center' }}><Users size={24} />Services impliqués</h2>
            <div className="tableau-wrap" style={{ marginTop: 16 }}>
              <table className="tableau">
                <tbody>{e.services.map((s) => <tr key={s.nom}><td style={{ fontWeight: 650 }}>{s.nom}</td><td style={{ color: 'var(--texte-2)' }}>{s.role}</td></tr>)}</tbody>
              </table>
            </div>
          </div>
          <div>
            <div className="surtitre rouge">Cadre</div>
            <h2 style={{ display: 'flex', gap: 12, alignItems: 'center' }}><ShieldAlert size={24} />Règles d'encadrement</h2>
            <ul className="liste rouge" style={{ marginTop: 16 }}>{e.regles.map((r) => <li key={r}>{r}</li>)}</ul>
          </div>
        </div>
        <div className="conteneur" style={{ marginTop: 36 }}>
          <div className="panneau">
            <h3>Et ensuite</h3>
            <ul className="liste">{e.suites.map((s) => <li key={s}>{s}</li>)}</ul>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 18 }}>
              <Link to="/personnages" className="btn btn-contour btn-petit">Les personnages<ArrowRight size={15} /></Link>
              <Link to="/phases/2" className="btn btn-fantome btn-petit">Phase 2</Link>
            </div>
          </div>
          <div style={{ marginTop: 24 }}><AvertissementFiction /></div>
        </div>
      </section>
    </>
  );
}
