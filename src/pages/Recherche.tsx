import { useMemo } from 'react';
import { Link, useSearchParams } from 'react-router';
import { getCommuniques, getLore, getPersonnages, getPhases, useDonnees } from '../lib/api';
import { Chargement, PageTitre } from '../components/ui';
import { SERVICES } from '../data/services';
import { FAQ } from '../data/editorial';
import contenu from '../data/contenu.json';

interface Doc { type: string; titre: string; texte: string; lien: string }

const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

function Extrait({ texte, terme }: { texte: string; terme: string }) {
  const i = norm(texte).indexOf(norm(terme));
  if (i < 0) return <>{texte.slice(0, 180)}{texte.length > 180 ? '…' : ''}</>;
  const debut = Math.max(0, i - 70);
  return <>{debut > 0 && '…'}{texte.slice(debut, i)}<mark>{texte.slice(i, i + terme.length)}</mark>{texte.slice(i + terme.length, i + terme.length + 110)}…</>;
}

export default function Recherche() {
  const [params, setParams] = useSearchParams();
  const q = params.get('q') ?? '';
  const { data, chargement } = useDonnees(async () => {
    const [ph, lo, pe, co] = await Promise.all([getPhases(), getLore(), getPersonnages(), getCommuniques()]);
    const docs: Doc[] = [
      ...ph.map((p) => ({ type: `Phase ${p.numero}`, titre: p.titre, texte: [p.contexte, p.objectif, p.evenements_prevus, p.elements_publics].join(' '), lien: `/phases/${p.numero}` })),
      ...lo.map((l) => ({ type: 'Histoire', titre: l.titre, texte: l.contenu, lien: '/histoire' })),
      ...pe.map((p) => ({ type: 'Personnage', titre: p.nom, texte: [p.titre, p.role_scenario, p.description].join(' '), lien: '/personnages' })),
      ...co.map((c) => ({ type: 'Actualité', titre: c.titre, texte: [c.chapo, c.contenu].join(' '), lien: `/actualites/${c.id}` })),
      ...SERVICES.map((s) => ({ type: 'Acteur', titre: s.nom, texte: [s.presentation, ...s.responsabilites, ...s.missionsCampagne, ...s.missionsCrise].join(' '), lien: `/acteurs/${s.slug}` })),
      { type: 'Dossier', titre: "L'enlèvement du Dr Alexandre Vasseur", texte: [contenu.enlevement.resume, ...contenu.enlevement.deroule.map((d) => d.titre + ' ' + d.detail)].join(' '), lien: '/enlevement' },
      ...FAQ.map((f) => ({ type: 'FAQ', titre: f.q, texte: f.r, lien: '/faq' })),
    ];
    return docs;
  }, []);

  const resultats = useMemo(() => {
    const t = norm(q.trim());
    if (t.length < 2 || !data) return [];
    return data.filter((d) => norm(d.titre + ' ' + d.texte).includes(t))
      .sort((a, b) => Number(norm(b.titre).includes(t)) - Number(norm(a.titre).includes(t)));
  }, [q, data]);

  return (
    <>
      <PageTitre titre="Recherche" chapo="Rechercher dans les phases, l'histoire, les personnages, les actualités, les fiches des acteurs et la FAQ." />
      <section className="section serree">
        <div className="conteneur" style={{ maxWidth: 860 }}>
          <div className="champ" style={{ marginBottom: 24 }}>
            <label htmlFor="rq" className="visuellement-cache">Terme recherché</label>
            <input id="rq" type="search" autoFocus placeholder="Ex. GENESIS, Vasseur, brouillard…" value={q}
              onChange={(e) => setParams(e.target.value ? { q: e.target.value } : {}, { replace: true })} />
          </div>
          {chargement && <Chargement />}
          {q.trim().length >= 2 && !chargement && (
            <p className="ref" style={{ marginBottom: 14 }}>{resultats.length} résultat{resultats.length > 1 ? 's' : ''}</p>
          )}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {resultats.map((r, i) => (
              <Link key={i} to={r.lien} className="resultat">
                <span className="ref">{r.type}</span>
                <h3 style={{ margin: '4px 0 6px', fontSize: '1.05rem' }}>{r.titre}</h3>
                <p style={{ margin: 0, color: 'var(--texte-2)', fontSize: 14.5 }}><Extrait texte={r.texte} terme={q.trim()} /></p>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
