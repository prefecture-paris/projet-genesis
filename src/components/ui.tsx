import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { Link } from 'react-router';
import {
  AlertTriangle, CheckCircle2, ChevronRight, Info, Landmark, Loader2, Newspaper, Radio, Shield,
  Siren, Users, X, Wrench, type LucideIcon,
} from 'lucide-react';
import type { StatutEvenement, StatutPhase } from '../lib/types';
import { libelleStatutEvenement, libelleStatutPhase } from '../lib/format';
import type { CleIcone } from '../data/services';

/* ----------------------------------------------------------------- Logo */
export function Logo({ taille = 38 }: { taille?: number }) {
  return (
    <svg width={taille} height={taille} viewBox="0 0 48 48" aria-hidden="true">
      <defs>
        <linearGradient id="lg-ohz" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2ec4d6" />
          <stop offset="1" stopColor="#5b8def" />
        </linearGradient>
      </defs>
      <rect x="1" y="1" width="46" height="46" rx="11" fill="#0e1a30" stroke="rgba(150,175,215,.3)" />
      <circle cx="24" cy="28" r="13" fill="none" stroke="url(#lg-ohz)" strokeWidth="3" />
      <rect x="6" y="27" width="36" height="2.6" fill="#e63946" />
      <rect x="6" y="29.6" width="36" height="14" fill="#0e1a30" />
      <path d="M10 36h28M14 40h20" stroke="rgba(150,175,215,.35)" strokeWidth="1.4" />
      <path d="M24 9v5" stroke="#2ec4d6" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

/* ----------------------------------------------------------------- Icônes des services */
const ICONES: Record<CleIcone, LucideIcon> = {
  police: Shield, secours: Siren, institutions: Landmark, medias: Newspaper, civils: Users, staff: Wrench, horizon: Radio,
};
export const IconeService = ({ cle, taille = 22 }: { cle: CleIcone; taille?: number }) => {
  const I = ICONES[cle];
  return <I size={taille} strokeWidth={1.8} />;
};

/* ----------------------------------------------------------------- Badges de statut */
const couleurPhase: Record<StatutPhase, string> = { a_venir: 'gris', en_cours: 'cyan', terminee: 'vert' };
export const BadgePhase = ({ s }: { s: StatutPhase }) => (
  <span className={`badge ${couleurPhase[s]}`}>
    {s === 'en_cours' && <span className="pastille pulse" />}
    {libelleStatutPhase[s]}
  </span>
);
const couleurEvt: Record<StatutEvenement, string> = { planifie: 'bleu', en_cours: 'cyan', termine: 'vert', annule: 'gris' };
export const BadgeEvenement = ({ s }: { s: StatutEvenement }) => <span className={`badge ${couleurEvt[s]}`}>{libelleStatutEvenement[s]}</span>;

/* ----------------------------------------------------------------- Mise en page */
export function PageTitre({ fil, surtitre, titre, chapo, children }: {
  fil?: string; surtitre?: string; titre: ReactNode; chapo?: ReactNode; children?: ReactNode;
}) {
  return (
    <header className="page-titre">
      <div className="conteneur">
        <nav className="fil" aria-label="Fil d'Ariane">
          <Link to="/">Accueil</Link><ChevronRight size={12} style={{ marginTop: 3 }} /><span>{fil ?? titre}</span>
        </nav>
        {surtitre && <div className="surtitre">{surtitre}</div>}
        <h1>{titre}</h1>
        {chapo && <p className="chapo">{chapo}</p>}
        {children && <div className="meta-ligne">{children}</div>}
      </div>
    </header>
  );
}

export function Encadre({ type = 'info', titre, children }: { type?: 'info' | 'alerte' | 'ambre' | 'vert'; titre?: string; children: ReactNode }) {
  const I = type === 'alerte' || type === 'ambre' ? AlertTriangle : type === 'vert' ? CheckCircle2 : Info;
  return (
    <div className={`encadre ${type === 'info' ? '' : type}`} role={type === 'alerte' ? 'alert' : undefined}>
      <I size={20} />
      <div>{titre && <strong style={{ display: 'block', marginBottom: 4 }}>{titre}</strong>}{children}</div>
    </div>
  );
}

export const TEXTE_AVERTISSEMENT =
  "Ce projet est une fiction interactive conçue pour le serveur Grand Paris RP. Tous les événements, organisations, incidents et risques évoqués appartiennent à l'univers du jeu.";

export const AvertissementFiction = () => (
  <div className="avertissement-fiction"><AlertTriangle size={18} /><span>{TEXTE_AVERTISSEMENT}</span></div>
);

export const Chargement = ({ texte = 'Chargement…' }: { texte?: string }) => (
  <div className="chargement" role="status"><Loader2 size={18} className="spin" />{texte}</div>
);

export const Erreur = ({ message, onReessayer }: { message: string; onReessayer?: () => void }) => (
  <Encadre type="alerte" titre="Une erreur est survenue">
    <p style={{ margin: 0 }}>{message}</p>
    {onReessayer && <button className="btn btn-contour btn-petit" style={{ marginTop: 10 }} onClick={onReessayer}>Réessayer</button>}
  </Encadre>
);

export const Vide = ({ children }: { children: ReactNode }) => <div className="vide">{children}</div>;

/* ----------------------------------------------------------------- Modale */
export function Modale({ titre, onFermer, children, pied, large }: {
  titre: ReactNode; onFermer: () => void; children: ReactNode; pied?: ReactNode; large?: boolean;
}) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onFermer();
    document.addEventListener('keydown', k);
    const avant = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', k); document.body.style.overflow = avant; };
  }, [onFermer]);
  return (
    <div className="modale-fond" onMouseDown={(e) => e.target === e.currentTarget && onFermer()}>
      <div className={`modale ${large ? 'large' : ''}`} role="dialog" aria-modal="true" aria-label={typeof titre === 'string' ? titre : undefined}>
        <div className="modale-entete">
          <h2>{titre}</h2>
          <button className="bouton-icone" onClick={onFermer} aria-label="Fermer"><X size={18} /></button>
        </div>
        <div className="modale-corps">{children}</div>
        {pied && <div className="modale-pied">{pied}</div>}
      </div>
    </div>
  );
}

/* ----------------------------------------------------------------- Notifications */
type Notif = { id: number; type: 'succes' | 'erreur' | 'info'; texte: string };
const NotifCtx = createContext<(type: Notif['type'], texte: string) => void>(() => {});
export const useNotifier = () => useContext(NotifCtx);

export function NotificationsProvider({ children }: { children: ReactNode }) {
  const [liste, setListe] = useState<Notif[]>([]);
  const id = useRef(0);
  const notifier = useCallback((type: Notif['type'], texte: string) => {
    const n = { id: ++id.current, type, texte };
    setListe((l) => [...l, n]);
    setTimeout(() => setListe((l) => l.filter((x) => x.id !== n.id)), type === 'erreur' ? 7000 : 4000);
  }, []);
  return (
    <NotifCtx.Provider value={notifier}>
      {children}
      <div className="notifs" aria-live="polite">
        {liste.map((n) => (
          <div key={n.id} className={`notif ${n.type}`}>
            {n.type === 'erreur' ? <AlertTriangle size={18} /> : n.type === 'succes' ? <CheckCircle2 size={18} /> : <Info size={18} />}
            <span>{n.texte}</span>
          </div>
        ))}
      </div>
    </NotifCtx.Provider>
  );
}

/* ----------------------------------------------------------------- Apparition au défilement */
export function Reveler({ children, className = '', delai = 0 }: { children: ReactNode; className?: string; delai?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [vu, setVu] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || !('IntersectionObserver' in window)) { setVu(true); return; }
    const o = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setVu(true); o.disconnect(); } }, { threshold: 0.12 });
    o.observe(el);
    return () => o.disconnect();
  }, []);
  return <div ref={ref} className={`reveler ${vu ? 'visible' : ''} ${className}`} style={{ transitionDelay: `${delai}ms` }}>{children}</div>;
}

/** Texte multi-lignes → paragraphes */
export const Paragraphes = ({ texte }: { texte?: string | null }) => (
  <>{(texte ?? '').split(/\n{2,}|\n/).filter((p) => p.trim()).map((p, i) => <p key={i}>{p}</p>)}</>
);

export const initiales = (nom: string) =>
  nom.replace(/[«»"]/g, '').replace(/^Dr\.?\s+/i, '').split(/\s+/).filter(Boolean).slice(0, 2).map((m) => m[0]).join('').toUpperCase();
