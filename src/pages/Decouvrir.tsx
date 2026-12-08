import { Link } from 'react-router';
import { ArrowRight, Clock } from 'lucide-react';
import { AvertissementFiction, PageTitre, Reveler } from '../components/ui';

const ETAPES = [
  { t: 'Un laboratoire respecté', d: "Humane Labs est un laboratoire privé qui travaille avec les pouvoirs publics. Il y a des années, il a mené un programme de recherche baptisé GENESIS." },
  { t: 'Un incident étouffé', d: "En 2011, un « incident technique sans conséquence » a fait fermer une annexe du laboratoire. L'affaire a été vite oubliée. Peut-être trop vite." },
  { t: 'Une organisation surgit', d: "Aujourd'hui, un groupe clandestin, Le Dernier Horizon, affirme que la ville a été trompée. Il veut que la vérité éclate et que les responsables tombent, par tous les moyens." },
  { t: 'Une escalade en six phases', d: "Graffitis et messages anonymes, puis vols, enlèvement d'un chercheur, archives retrouvées… jusqu'à une crise majeure à Humane Labs." },
  { t: 'Une nuit de crise', d: "Lors de la soirée Horizon Zéro, une explosion, une alerte SAIP fictive et un brouillard visuel plongent une partie de la ville dans la crise. Tous les services sont mobilisés." },
  { t: 'Et vous ?', d: "Policier, secouriste, élu, journaliste, commerçant ou criminel : votre personnage peut enquêter, soigner, décider, informer, témoigner… et changer le cours de l'histoire." },
];

export default function Decouvrir() {
  return (
    <>
      <PageTitre surtitre="Lecture : moins de 2 minutes" titre="Je découvre le projet"
        chapo="Vous arrivez sur Grand Paris RP ou vous n'avez pas suivi le début ? Voici l'essentiel en six points.">
        <span className="badge cyan"><Clock size={12} />≈ 1 min 45</span>
      </PageTitre>
      <section className="section serree">
        <div className="conteneur" style={{ maxWidth: 860 }}>
          <div className="etapes-decouverte">
            {ETAPES.map((e, i) => (
              <Reveler key={e.t} delai={i * 40}>
                <div className="etape-decouverte">
                  <div className="num">0{i + 1} /</div>
                  <div><h3>{e.t}</h3><p>{e.d}</p></div>
                </div>
              </Reveler>
            ))}
          </div>
          <div className="panneau cadre" style={{ marginTop: 30 }}>
            <h3>En résumé</h3>
            <p style={{ color: 'var(--texte-2)', fontSize: '1.05rem' }}>
              <strong style={{ color: 'var(--blanc)' }}>Opération Horizon Zéro</strong> est une campagne de six mois. Une organisation, le Dernier Horizon,
              veut révéler un secret lié au programme GENESIS de Humane Labs. Vous pouvez y participer quel que soit votre rôle, ou simplement en vivre les conséquences.
            </p>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <Link to="/participer" className="btn btn-cyan">La participation des joueurs<ArrowRight size={17} /></Link>
              <Link to="/histoire" className="btn btn-contour">L'histoire en détail</Link>
              <Link to="/faq" className="btn btn-fantome">FAQ</Link>
            </div>
          </div>
          <div style={{ marginTop: 28 }}><AvertissementFiction /></div>
        </div>
      </section>
    </>
  );
}
