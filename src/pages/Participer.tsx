import { Link } from 'react-router';
import { Encadre, IconeService, PageTitre, Reveler } from '../components/ui';
import { TYPES_PARTICIPATION, type CleIcone } from '../data/services';

const ROLES: { icone: CleIcone; titre: string; texte: string }[] = [
  { icone: 'police', titre: "Forces de l'ordre", texte: 'Participent aux enquêtes : constatations, auditions, exploitation des indices, interventions et négociations.' },
  { icone: 'secours', titre: 'Secours', texte: 'Interviennent sur les incidents scénarisés et prennent part à la gestion de crise : incendie, victimes, évacuations.' },
  { icone: 'institutions', titre: 'Institutions', texte: 'Prennent les décisions, coordonnent la réponse et communiquent officiellement auprès de la population.' },
  { icone: 'medias', titre: 'Médias', texte: 'Couvrent les événements, interviewent les protagonistes, reçoivent les messages… et les vérifient.' },
  { icone: 'civils', titre: 'Civils et entreprises', texte: 'Témoignent, signalent, réagissent : la ville vit les conséquences de la campagne à travers eux.' },
  { icone: 'horizon', titre: 'Joueurs criminels', texte: 'Incarnent des membres du Dernier Horizon, sous encadrement du staff, avec brief et débrief à chaque action.' },
];

const A_RECUEILLIR = ['Nom RP', 'Identifiant ou matricule RP', 'Service', 'Disponibilités', 'Type de participation souhaitée', 'Commentaire'];

export default function Participer() {
  return (
    <>
      <PageTitre surtitre="Implication des joueurs" titre="La participation des joueurs"
        chapo="Ce que chaque type de joueur peut faire pendant la campagne, et comment le staff organise les participations." />
      <section className="section serree">
        <div className="conteneur">
          <div className="grille grille-3">
            {ROLES.map((r, i) => (
              <Reveler key={r.titre} delai={i * 50}>
                <div className="carte" style={{ height: '100%' }}>
                  <div className="carte-icone"><IconeService cle={r.icone} /></div>
                  <h3 style={{ margin: '4px 0 0' }}>{r.titre}</h3>
                  <p>{r.texte}</p>
                </div>
              </Reveler>
            ))}
          </div>
          <p className="sourdine" style={{ marginTop: 18, fontSize: 14 }}>Détails par service : <Link to="/acteurs">les acteurs du projet</Link>.</p>
        </div>
      </section>

      <section className="section alt">
        <div className="conteneur grille grille-2" style={{ alignItems: 'start', gap: 32 }}>
          <div className="panneau cadre">
            <div className="panneau-entete"><h3>Recueillir une manifestation d'intérêt</h3><span className="ref">Fiche OHZ-P</span></div>
            <p style={{ color: 'var(--texte-2)' }}>Quand un joueur souhaite être impliqué plus directement, le staff note les informations suivantes :</p>
            <ul className="liste">{A_RECUEILLIR.map((x) => <li key={x}>{x}</li>)}</ul>
          </div>
          <div className="panneau">
            <div className="panneau-entete"><h3>Types de participation</h3></div>
            <div className="puces">{TYPES_PARTICIPATION.map((t) => <span className="puce" key={t}>{t}</span>)}</div>
          </div>
        </div>
        <div className="conteneur" style={{ marginTop: 24, display: 'flex', flexDirection: 'column', gap: 14 }}>
          <Encadre titre="Pas d'inscription obligatoire">Les événements se déroulent en jeu et restent ouverts à tous. Les joueurs n'ont rien à faire pour vivre la campagne.</Encadre>
          <Encadre type="ambre" titre="Dernier Horizon">Les rôles au sein de l'organisation sont attribués par le staff, avec un cadre précis. Aucune action ne doit être menée sans brief.</Encadre>
        </div>
      </section>
    </>
  );
}
