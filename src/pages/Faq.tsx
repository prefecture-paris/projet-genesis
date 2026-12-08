import { useMemo, useState } from 'react';
import { Link } from 'react-router';
import { Plus } from 'lucide-react';
import { FAQ } from '../data/editorial';
import { PageTitre } from '../components/ui';

export default function Faq() {
  const [q, setQ] = useState('');
  const liste = useMemo(() => {
    const t = q.trim().toLowerCase();
    return FAQ.filter((f) => !t || (f.q + f.r).toLowerCase().includes(t));
  }, [q]);
  const themes = [...new Set(liste.map((f) => f.theme))];
  return (
    <>
      <PageTitre surtitre="Questions fréquentes" titre="FAQ" chapo="Les réponses aux questions que se posent le plus souvent les joueurs." />
      <section className="section serree">
        <div className="conteneur" style={{ maxWidth: 860 }}>
          <div className="champ" style={{ marginBottom: 26 }}>
            <label htmlFor="faq-q" className="visuellement-cache">Filtrer les questions</label>
            <input id="faq-q" type="search" placeholder="Filtrer les questions…" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
          {themes.map((t) => (
            <div key={t} style={{ marginBottom: 30 }}>
              <div className="surtitre">{t}</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {liste.filter((f) => f.theme === t).map((f) => (
                  <details key={f.q} className="question">
                    <summary>{f.q}<Plus size={18} /></summary>
                    <div className="reponse">{f.r}</div>
                  </details>
                ))}
              </div>
            </div>
          ))}
          {liste.length === 0 && <div className="vide">Aucune question ne correspond.</div>}
          <p className="sourdine">Une autre question ? Voir aussi <Link to="/participer">la participation des joueurs</Link>.</p>
        </div>
      </section>
    </>
  );
}
