import { Link } from 'react-router';
import { getLore, useDonnees } from '../lib/api';
import { AvertissementFiction, Chargement, Encadre, PageTitre, Paragraphes, Reveler } from '../components/ui';

export default function Histoire() {
  const { data, chargement } = useDonnees(getLore, []);
  return (
    <>
      <PageTitre surtitre="Le récit" titre="Comprendre l'histoire"
        chapo="Humane Labs, le programme GENESIS, l'incident dissimulé et l'apparition du Dernier Horizon : la chronologie complète de l'affaire." />
      <section className="section serree">
        <div className="conteneur" style={{ maxWidth: 900 }}>
          {chargement && <Chargement />}
          <div className="chrono">
            {(data ?? []).map((l, i) => (
              <Reveler key={l.id} delai={Math.min(i, 4) * 50}>
                <div className={`chrono-item ${l.categorie === 'revelation' ? 'crit' : ''}`}>
                  <div className="chrono-periode">{l.periode}</div>
                  <h3>{l.titre}</h3>
                  <div style={{ color: 'var(--texte-2)' }}><Paragraphes texte={l.contenu} /></div>
                </div>
              </Reveler>
            ))}
          </div>
          <div style={{ marginTop: 36, display: 'flex', flexDirection: 'column', gap: 16 }}>
            <Encadre type="ambre" titre="Rappel staff">
              Ces informations servent à préparer le jeu. Ne les utilisez jamais en jeu au-delà de ce que vos personnages peuvent savoir.
            </Encadre>
            <AvertissementFiction />
            <p className="sourdine" style={{ fontSize: 14 }}>Voir aussi <Link to="/phases">les six phases</Link> et <Link to="/personnages">les personnages</Link>.</p>
          </div>
        </div>
      </section>
    </>
  );
}
