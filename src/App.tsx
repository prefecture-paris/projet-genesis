import { HashRouter, Route, Routes } from 'react-router';
import Layout from './components/Layout';
import { NotificationsProvider } from './components/ui';
import Accueil from './pages/Accueil';
import Decouvrir from './pages/Decouvrir';
import Histoire from './pages/Histoire';
import Acteurs, { FicheActeur } from './pages/Acteurs';
import Phases from './pages/Phases';
import Personnages from './pages/Personnages';
import Enlevement from './pages/Enlevement';
import Admin from './pages/Admin';
import Participer from './pages/Participer';
import OperationFinale from './pages/OperationFinale';
import Actualites, { Article } from './pages/Actualites';
import Faq from './pages/Faq';
import Recherche from './pages/Recherche';
import Introuvable from './pages/Introuvable';

export default function App() {
  return (
    <HashRouter>
        <NotificationsProvider>
          <Routes>
            <Route element={<Layout />}>
              <Route index element={<Accueil />} />
              <Route path="decouvrir" element={<Decouvrir />} />
              <Route path="histoire" element={<Histoire />} />
              <Route path="acteurs" element={<Acteurs />} />
              <Route path="acteurs/:slug" element={<FicheActeur />} />
              <Route path="phases" element={<Phases />} />
              <Route path="phases/:numero" element={<Phases />} />
              <Route path="personnages" element={<Personnages />} />
              {/* Page d'administration non référencée dans le menu */}
              <Route path="gestion" element={<Admin />} />
              <Route path="enlevement" element={<Enlevement />} />
              <Route path="participer" element={<Participer />} />
              <Route path="operation-finale" element={<OperationFinale />} />
              <Route path="actualites" element={<Actualites />} />
              <Route path="actualites/:id" element={<Article />} />
              <Route path="faq" element={<Faq />} />
              <Route path="recherche" element={<Recherche />} />
              <Route path="*" element={<Introuvable />} />
            </Route>
          </Routes>
        </NotificationsProvider>
    </HashRouter>
  );
}
