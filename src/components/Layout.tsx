import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router';
import { Menu, Search, X } from 'lucide-react';
import { Logo, TEXTE_AVERTISSEMENT } from './ui';
import { getCommuniques, useDonnees } from '../lib/api';
import { dateHeure } from '../lib/format';

export const NAVIGATION = [
  { to: '/histoire', libelle: "L'histoire" },
  { to: '/phases', libelle: 'Les phases' },
  { to: '/acteurs', libelle: 'Les acteurs' },
  { to: '/personnages', libelle: 'Personnages' },
  { to: '/enlevement', libelle: "L'enlèvement" },
  { to: '/operation-finale', libelle: 'Opération finale' },
  { to: '/actualites', libelle: 'Actualités' },
  { to: '/participer', libelle: 'Joueurs' },
];

function BandeauClassification() {
  return (
    <div className="bandeau-classif">
      <div className="conteneur">
        <span className="masquer-mobile">Grand Paris RP · Fiction interactive · GTA V / FiveM</span>
        <span className="niveau staff"><span className="pastille" style={{ color: 'var(--ambre)' }} />Document : <b>STAFF</b></span>
      </div>
    </div>
  );
}

function Telescripteur() {
  const { data } = useDonnees(() => getCommuniques(), []);
  const c = data?.find((x) => x.categorie === 'crise') ?? data?.[0];
  if (!c) return null;
  const crise = c.categorie === 'crise' || c.categorie === 'dernier_horizon';
  return (
    <div className="telescripteur">
      <div className="conteneur">
        <span className={`etiquette ${crise ? '' : 'info'}`}>{crise ? 'Alerte' : 'Dernière info'}</span>
        <Link to={`/actualites/${c.id}`}>{c.titre}</Link>
        <time className="masquer-mobile" style={{ marginLeft: 'auto' }}>{dateHeure(c.publie_le)}</time>
      </div>
    </div>
  );
}

export default function Layout() {
  const [menu, setMenu] = useState(false);
  const loc = useLocation();

  const rubrique = loc.pathname.split('/')[1];
  useEffect(() => { setMenu(false); }, [loc.pathname]);
  useEffect(() => { window.scrollTo(0, 0); }, [rubrique, loc.pathname.startsWith('/phases') ? '' : loc.pathname]);

  return (
    <>
      <a href="#contenu" className="visuellement-cache">Aller au contenu</a>
      <BandeauClassification />
      <header className="entete">
        <div className="conteneur">
          <Link to="/" className="logo" aria-label="Opération Horizon Zéro — accueil">
            <Logo />
            <span className="logo-texte"><strong>HORIZON ZÉRO</strong><span>Grand Paris RP</span></span>
          </Link>
          <nav className="nav-principale" aria-label="Navigation principale">
            {NAVIGATION.map((n) => <NavLink key={n.to} to={n.to}>{n.libelle}</NavLink>)}
          </nav>
          <div className="nav-actions">
            <Link to="/recherche" className="bouton-icone" aria-label="Rechercher" title="Rechercher"><Search size={17} /></Link>
            <button className="bouton-icone burger" onClick={() => setMenu(true)} aria-label="Ouvrir le menu" aria-expanded={menu}><Menu size={18} /></button>
          </div>
        </div>
      </header>
      <Telescripteur />

      {menu && (
        <div className="tiroir" onClick={() => setMenu(false)}>
          <nav className="tiroir-panneau" onClick={(e) => e.stopPropagation()} aria-label="Menu">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <span className="ref">Menu</span>
              <button className="bouton-icone" onClick={() => setMenu(false)} aria-label="Fermer le menu"><X size={18} /></button>
            </div>
            <NavLink to="/" end>Accueil</NavLink>
            <NavLink to="/decouvrir">Je découvre le projet</NavLink>
            {NAVIGATION.map((n) => <NavLink key={n.to} to={n.to}>{n.libelle}</NavLink>)}
            <NavLink to="/faq">FAQ</NavLink>
            <NavLink to="/recherche">Recherche</NavLink>
          </nav>
        </div>
      )}

      <main id="contenu"><Outlet /></main>

      {(
        <footer className="pied">
          <div className="conteneur">
            <div className="pied-grille">
              <div>
                <Link to="/" className="logo" style={{ marginBottom: 14 }}>
                  <Logo taille={34} /><span className="logo-texte"><strong>HORIZON ZÉRO</strong><span>Grand Paris RP</span></span>
                </Link>
                <p style={{ maxWidth: 360 }}>{TEXTE_AVERTISSEMENT}</p>
              </div>
              <div>
                <h4>Comprendre</h4>
                <ul>
                  <li><Link to="/decouvrir">Je découvre le projet</Link></li>
                  <li><Link to="/histoire">L'histoire</Link></li>
                  <li><Link to="/personnages">Personnages</Link></li>
                  <li><Link to="/enlevement">L'enlèvement</Link></li>
                  <li><Link to="/faq">FAQ</Link></li>
                </ul>
              </div>
              <div>
                <h4>Campagne</h4>
                <ul>
                  <li><Link to="/phases">Les six phases</Link></li>
                  <li><Link to="/acteurs">Les acteurs</Link></li>
                  <li><Link to="/operation-finale">Opération finale</Link></li>
                  <li><Link to="/actualites">Actualités</Link></li>
                </ul>
              </div>
              <div>
                <h4>Agir</h4>
                <ul>
                  <li><Link to="/participer">Participation des joueurs</Link></li>
                  <li><Link to="/recherche">Recherche</Link></li>
                </ul>
              </div>
            </div>
            <div className="pied-bas">
              <span>© Grand Paris RP — Opération Horizon Zéro. Projet communautaire non officiel, sans lien avec une administration réelle.</span>
              <span className="mono">OHZ · v1.0</span>
            </div>
          </div>
        </footer>
      )}
    </>
  );
}
