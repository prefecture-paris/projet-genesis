import { Link } from 'react-router';
import { PageTitre } from '../components/ui';

export default function Introuvable() {
  return (
    <>
      <PageTitre surtitre="Erreur 404" titre="Page introuvable" chapo="Cette page n'existe pas ou n'est pas accessible à votre niveau d'habilitation." />
      <div className="conteneur section serree"><Link to="/" className="btn btn-primaire">Retour à l'accueil</Link></div>
    </>
  );
}
