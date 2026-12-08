import { useState } from 'react';
import { Link } from 'react-router';
import { UserRound } from 'lucide-react';
import { getPersonnages, useDonnees } from '../lib/api';
import { Chargement, Encadre, Erreur, initiales, Modale, PageTitre, Paragraphes, Reveler, Vide } from '../components/ui';
import type { Personnage } from '../lib/types';

function Fiche({ c, compacte, onOuvrir }: { c: Personnage; compacte?: boolean; onOuvrir?: () => void }) {
  return (
    <div className="dossier">
      <div className="portrait" aria-hidden="true">{initiales(c.nom)}</div>
      <div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 8 }}>
          {c.est_personnage_joueur ? <span className="badge cyan"><UserRound size={12} />Personnage joueur</span> : <span className="badge gris">PNJ</span>}
          {c.statut && <span className="badge ambre">{c.statut}</span>}
        </div>
        <h3 style={{ margin: '0 0 2px', fontSize: '1.35rem' }}>{c.nom}</h3>
        <p style={{ color: 'var(--texte-2)', margin: '0 0 12px' }}>{c.titre}</p>
        <dl style={{ margin: '0 0 12px' }}>
          {c.affiliation && <div className="fiche-ligne"><dt>Affiliation</dt><dd>{c.affiliation}</dd></div>}
          {c.role_scenario && <div className="fiche-ligne"><dt>Rôle</dt><dd>{c.role_scenario}</dd></div>}
        </dl>
        {compacte ? (
          <>
            <p className="tronque" style={{ color: 'var(--texte-2)', fontSize: 15 }}>{c.description}</p>
            <button className="btn btn-contour btn-petit" style={{ marginTop: 10 }} onClick={onOuvrir}>Consulter la fiche</button>
          </>
        ) : (
          <>
            <div style={{ color: 'var(--texte-2)' }}><Paragraphes texte={c.description} /></div>
            {c.avertissement && <Encadre type="info" titre="Important">{c.avertissement}</Encadre>}
          </>
        )}
      </div>
    </div>
  );
}

export default function Personnages() {
  const { data, chargement, erreur, recharger } = useDonnees(getPersonnages, []);
  const [ouvert, setOuvert] = useState<Personnage | null>(null);

  return (
    <>
      <PageTitre surtitre="Dossiers" titre="Personnages importants"
        chapo="Les figures centrales de l'affaire, telles que la ville les connaît. D'autres noms apparaîtront au fil des phases." />
      <section className="section serree">
        <div className="conteneur">
          {chargement && <Chargement />}
          {erreur && <Erreur message={erreur} onReessayer={recharger} />}
          {data && data.length === 0 && <Vide>Aucun personnage publié pour le moment.</Vide>}
          <div className="grille grille-2">
            {data?.map((c, i) => (
              <Reveler key={c.id} delai={i * 60}>
                <div className="panneau" style={{ height: '100%' }}>
                  <Fiche c={c} compacte onOuvrir={() => setOuvert(c)} />
                </div>
              </Reveler>
            ))}
          </div>
          <div style={{ marginTop: 28 }}>
            <Encadre titre="Personnages joueurs">
              Certains personnages majeurs sont incarnés par des joueurs. Ils restent entièrement libres de leurs décisions : le scénario s'adapte à eux. Voir aussi <Link to="/enlevement">le dossier de l'enlèvement</Link>.
            </Encadre>
          </div>
        </div>
      </section>
      {ouvert && <Modale titre={`Dossier — ${ouvert.nom}`} onFermer={() => setOuvert(null)}><Fiche c={ouvert} /></Modale>}
    </>
  );
}
