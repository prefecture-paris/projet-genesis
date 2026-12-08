import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router';
import { ArrowLeft } from 'lucide-react';
import { getCommunique, getCommuniques, useDonnees } from '../lib/api';
import { Chargement, Erreur, PageTitre, Paragraphes, Vide } from '../components/ui';
import { dateHeure, libelleCategorie, options } from '../lib/format';
import type { CategorieCommunique, Communique } from '../lib/types';

const couleurCat: Record<CategorieCommunique, string> = {
  prefecture: 'blanc', crise: 'rouge', prochaine_etape: 'cyan', bilan: 'vert', declaration: 'bleu', dernier_horizon: 'rouge',
};

export function FilActualites({ liste, chargement, erreur }: { liste: Communique[]; chargement?: boolean; erreur?: string | null }) {
  if (chargement) return <Chargement />;
  if (erreur) return <Erreur message={erreur} />;
  if (!liste.length) return <Vide>Aucune publication pour le moment.</Vide>;
  return (
    <div className="fil-actu">
      {liste.map((c) => {
        const d = new Date(c.publie_le);
        return (
          <Link key={c.id} to={`/actualites/${c.id}`} className={`actu ${c.categorie} ${c.epingle ? 'epingle' : ''}`}>
            <div className="date">
              <strong>{d.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', timeZone: 'Europe/Paris' })}</strong>
              {d.getFullYear()} · {d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Paris' })}
              {c.reference && <div>{c.reference}</div>}
            </div>
            <div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <span className={`badge ${couleurCat[c.categorie]}`}>{libelleCategorie[c.categorie]}</span>
              </div>
              <h3>{c.titre}</h3>
              {c.chapo && <p>{c.chapo}</p>}
            </div>
          </Link>
        );
      })}
    </div>
  );
}

export default function Actualites() {
  const { data, chargement, erreur, recharger } = useDonnees(() => getCommuniques(), []);
  const [cat, setCat] = useState<'' | CategorieCommunique>('');
  const liste = useMemo(() => {
    const l = (data ?? []).filter((c) => !cat || c.categorie === cat);
    return [...l.filter((c) => c.epingle), ...l.filter((c) => !c.epingle)];
  }, [data, cat]);

  return (
    <>
      <PageTitre surtitre="Fil d'information" titre="Actualités et communiqués"
        chapo="Communiqués de la préfecture RP, annonces de crise, prochaines étapes, bilans, déclarations officielles… et messages du Dernier Horizon." />
      <section className="section serree">
        <div className="conteneur" style={{ maxWidth: 900 }}>
          <div className="onglets" role="tablist" aria-label="Filtrer par catégorie">
            <button role="tab" aria-selected={cat === ''} onClick={() => setCat('')}>Tout</button>
            {options(libelleCategorie).map((o) => (
              <button key={o.valeur} role="tab" aria-selected={cat === o.valeur} onClick={() => setCat(o.valeur)}>{o.libelle}</button>
            ))}
          </div>
          {erreur ? <Erreur message={erreur} onReessayer={recharger} /> : <FilActualites liste={liste} chargement={chargement} />}
        </div>
      </section>
    </>
  );
}

export function Article() {
  const { id = '' } = useParams();
  const { data: c, chargement, erreur } = useDonnees(() => getCommunique(id), [id]);
  if (chargement) return <div className="conteneur"><Chargement /></div>;
  if (erreur) return <div className="conteneur section"><Erreur message={erreur} /></div>;
  if (!c) return (
    <div className="conteneur section">
      <Vide>Publication introuvable ou non accessible à votre niveau.<br /><Link to="/actualites">Retour aux actualités</Link></Vide>
    </div>
  );
  const dh = c.categorie === 'dernier_horizon';
  return (
    <>
      <PageTitre fil="Actualités" surtitre={libelleCategorie[c.categorie]} titre={c.titre} chapo={c.chapo ?? undefined}>
        <span className="badge gris">{dateHeure(c.publie_le)}</span>
        {c.reference && <span className="badge gris">Réf. {c.reference}</span>}
        {c.emetteur && <span className="badge blanc">{c.emetteur}</span>}
      </PageTitre>
      <section className="section serree">
        <div className="conteneur">
          <article className="article">
            <div className={`corps ${dh ? 'message-dh' : ''}`}><Paragraphes texte={c.contenu} /></div>
            <Link to="/actualites" className="btn btn-fantome" style={{ marginTop: 24 }}><ArrowLeft size={16} />Toutes les actualités</Link>
          </article>
        </div>
      </section>
    </>
  );
}
