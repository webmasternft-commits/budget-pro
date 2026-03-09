import { lazy, Suspense, useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import FEATURE_FLAGS from './config/featureFlags';
import AuroraMeshBackground from './components/AuroraMeshBackground';

// Lazy loading des pages pour améliorer les performances
const Maintenance = lazy(() => import('./pages/Maintenance'));
const LandingPage = lazy(() => import('./pages/LandingPage'));
const Pricing = lazy(() => import('./pages/Pricing'));
const Login = lazy(() => import('./pages/Login'));
const Register = lazy(() => import('./pages/Register'));
const ForgotPassword = lazy(() => import('./pages/ForgotPassword'));
const ResetPassword = lazy(() => import('./pages/ResetPassword'));
const VerifyEmail = lazy(() => import('./pages/VerifyEmail'));
const Welcome = lazy(() => import('./pages/Welcome'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const Statistics = lazy(() => import('./pages/Statistics'));
const Demo = lazy(() => import('./pages/Demo'));
const SharePage = lazy(() => import('./pages/SharePage'));

// Pages statiques
const About = lazy(() => import('./pages/About'));
const Careers = lazy(() => import('./pages/Careers'));
const Contact = lazy(() => import('./pages/Contact'));
const Partners = lazy(() => import('./pages/Partners'));

// Pages légales
const Terms = lazy(() => import('./pages/Terms'));
const Privacy = lazy(() => import('./pages/Privacy'));
const Cookies = lazy(() => import('./pages/Cookies'));
const Legal = lazy(() => import('./pages/Legal'));

// Pages ressources
const Guides = lazy(() => import('./pages/Guides'));
const Api = lazy(() => import('./pages/Api'));
const Support = lazy(() => import('./pages/Support'));
const Blog = lazy(() => import('./pages/Blog'));
const BlogArticle = lazy(() => import('./pages/BlogArticle'));
const OutilsHub = lazy(() => import('./pages/OutilsHub'));
const OutilSimulateurRevenuFreelance = lazy(() => import('./pages/OutilSimulateurRevenuFreelance'));
const OutilSimulateurBudget = lazy(() => import('./pages/OutilSimulateurBudget'));
const OutilSimulateurEpargne = lazy(() => import('./pages/OutilSimulateurEpargne'));
const OutilSimulateurResteAVivre = lazy(() => import('./pages/OutilSimulateurResteAVivre'));
const OutilTestSanteFinanciere = lazy(() => import('./pages/OutilTestSanteFinanciere'));
const CookieConsent = lazy(() => import('./components/CookieConsent'));
const InstallPWA = lazy(() => import('./components/InstallPWA'));
const ExitIntent = lazy(() => import('./components/ExitIntent'));

// Page 404
const NotFound = lazy(() => import('./pages/NotFound'));

// Composant de chargement
const PageLoader = () => (
  <div className="loading-screen">
    <div className="loader-spinner"></div>
    <p>Chargement...</p>
  </div>
);

// Route protégée: auth uniquement
const PrivateRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="loader-spinner"></div>
        <p>Chargement...</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

// Route publique (redirige vers dashboard si déjà connecté)
const PublicRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="loader-spinner"></div>
        <p>Chargement...</p>
      </div>
    );
  }

  return !isAuthenticated ? children : <Navigate to="/dashboard" />;
};

const AuthOnlyRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="loader-spinner"></div>
        <p>Chargement...</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    const existingParams = new URLSearchParams(location.search || '');
    if (!existingParams.has('returnTo')) {
      const normalizedPath = String(location.pathname || '').replace(/^\/+/, '');
      if (normalizedPath) {
        existingParams.set('returnTo', normalizedPath);
        if (normalizedPath === 'demo' && !existingParams.has('from')) {
          existingParams.set('from', 'demo');
        }
      }
    }
    const query = existingParams.toString();
    return <Navigate to={`/login${query ? `?${query}` : ''}`} replace />;
  }

  return children;
};

function KeyboardShortcuts() {
  const navigate = useNavigate();
  useEffect(() => {
    let pending = null;
    let timer = null;
    const isInput = () => { const t = document.activeElement?.tagName; return t === 'INPUT' || t === 'TEXTAREA' || t === 'SELECT'; };
    const handler = (e) => {
      if (isInput()) return;
      if (e.key === 'Escape') { const m = document.getElementById('keyboard-shortcuts-modal'); if (m) m.remove(); return; }
      if (e.key === '?' && !e.ctrlKey && !e.metaKey) {
        e.preventDefault();
        const ex = document.getElementById('keyboard-shortcuts-modal');
        if (ex) { ex.remove(); return; }
        const ov = document.createElement('div');
        ov.id = 'keyboard-shortcuts-modal';
        ov.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.5);z-index:10000;display:flex;align-items:center;justify-content:center;backdrop-filter:blur(4px)';
        ov.onclick = (ev) => { if (ev.target === ov) ov.remove(); };
        ov.innerHTML = `<div style="background:var(--card-bg,#fff);border-radius:16px;padding:32px;max-width:420px;width:90%;box-shadow:0 20px 60px rgba(0,0,0,0.3);color:var(--text-primary,#1a1a2e)"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:20px"><h3 style="margin:0;font-size:18px">Raccourcis clavier</h3><button id="close-shortcuts" style="background:none;border:none;font-size:20px;cursor:pointer;color:inherit;padding:4px 8px">✕</button></div><div style="display:flex;flex-direction:column;gap:10px">${[['?','Afficher les raccourcis'],['Esc','Fermer'],['g d','Dashboard'],['g s','Statistiques'],['g h','Accueil'],['g b','Blog']].map(([k,d])=>`<div style="display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid rgba(128,128,128,0.15)"><span style="opacity:0.8;font-size:14px">${d}</span><kbd style="background:rgba(128,128,128,0.12);padding:3px 8px;border-radius:6px;font-size:13px;font-family:monospace">${k}</kbd></div>`).join('')}</div></div>`;
        document.body.appendChild(ov);
        document.getElementById('close-shortcuts').onclick = () => ov.remove();
        return;
      }
      if (e.key === 'g' && !e.ctrlKey && !e.metaKey) { pending = 'g'; clearTimeout(timer); timer = setTimeout(() => { pending = null; }, 800); return; }
      if (pending === 'g') { pending = null; clearTimeout(timer); switch(e.key) { case 'd': navigate('/dashboard'); break; case 's': navigate('/statistics'); break; case 'h': navigate('/'); break; case 'b': navigate('/blog'); break; } }
    };
    window.addEventListener('keydown', handler);
    return () => { window.removeEventListener('keydown', handler); clearTimeout(timer); };
  }, [navigate]);
  return null;
}

const DeferredUxWidgets = () => {
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    const idle = window.requestIdleCallback
      ? window.requestIdleCallback(() => setIsReady(true), { timeout: 2500 })
      : setTimeout(() => setIsReady(true), 1200);

    return () => {
      if (window.cancelIdleCallback && typeof idle === 'number') {
        window.cancelIdleCallback(idle);
      } else {
        clearTimeout(idle);
      }
    };
  }, []);

  if (!isReady) return null;

  return (
    <>
      <CookieConsent />
      <InstallPWA />
      <ExitIntent />
    </>
  );
};

function App() {
  return (
    <BrowserRouter>
      {/* Aurora Premium animated mesh background */}
      <AuroraMeshBackground variant="default" intensity="medium" fixed={true} />
      <KeyboardShortcuts />
      <Suspense fallback={<PageLoader />}>
        <Routes>
          <Route 
            path="/login" 
            element={
              <PublicRoute>
                <Login />
              </PublicRoute>
            } 
          />
          <Route 
            path="/register" 
            element={
              <PublicRoute>
                <Register />
              </PublicRoute>
            } 
          />
          <Route
            path="/signup"
            element={(
              <PublicRoute>
                <Register />
              </PublicRoute>
            )}
          />
          <Route 
            path="/forgot-password" 
            element={
              <PublicRoute>
                <ForgotPassword />
              </PublicRoute>
            } 
          />
          <Route 
            path="/reset-password" 
            element={
              <PublicRoute>
                <ResetPassword />
              </PublicRoute>
            } 
          />
          <Route 
            path="/verify-email" 
            element={<VerifyEmail />} 
          />
          <Route
            path="/pricing"
            element={
              <PrivateRoute>
                <Pricing />
              </PrivateRoute>
            }
          />
          <Route
            path="/checkout/success"
            element={
              <PrivateRoute>
                <Welcome />
              </PrivateRoute>
            }
          />
          <Route
            path="/welcome"
            element={
              <PrivateRoute>
                <Welcome />
              </PrivateRoute>
            }
          />
          <Route
            path="/onboarding"
            element={
              <PrivateRoute>
                <Welcome />
              </PrivateRoute>
            }
          />
          <Route 
            path="/dashboard" 
            element={
              <PrivateRoute>
                <Dashboard />
              </PrivateRoute>
            } 
          />
          <Route 
            path="/statistics" 
            element={
              <PrivateRoute>
                <Statistics />
              </PrivateRoute>
            } 
          />
          <Route
            path="/"
            element={
              <LandingPage />
            }
          />
          <Route
            path="/landing"
            element={
              <LandingPage />
            }
          />
          <Route
            path="/demo"
            element={
              <AuthOnlyRoute>
                <Demo />
              </AuthOnlyRoute>
            }
          />
          <Route path="/share/:token" element={FEATURE_FLAGS.SHARE_ENABLED ? <SharePage /> : <NotFound />} />
          
          {/* Pages statiques */}
          <Route path="/about" element={<About />} />
          <Route path="/careers" element={<Careers />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/partners" element={<Partners />} />
          
          {/* Pages légales */}
          <Route path="/terms" element={<Terms />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="/cookies" element={<Cookies />} />
          <Route path="/legal" element={<Legal />} />
          
          {/* Pages ressources */}
          <Route
            path="/blog"
            element={<Blog />}
          />
          <Route
            path="/blog/:slug"
            element={<BlogArticle />}
          />
          <Route path="/guides" element={<Guides />} />
          <Route path="/api" element={<Api />} />
          <Route path="/support" element={<Support />} />
          <Route path="/outils" element={FEATURE_FLAGS.SEO_TOOLS_ENABLED ? <OutilsHub /> : <NotFound />} />
          <Route path="/outils/simulateur-revenu-net" element={FEATURE_FLAGS.SEO_TOOLS_ENABLED ? <OutilSimulateurRevenuFreelance /> : <NotFound />} />
          <Route path="/outils/simulateur-budget" element={FEATURE_FLAGS.SEO_TOOLS_ENABLED ? <OutilSimulateurBudget /> : <NotFound />} />
          <Route path="/outils/simulateur-epargne" element={FEATURE_FLAGS.SEO_TOOLS_ENABLED ? <OutilSimulateurEpargne /> : <NotFound />} />
          <Route path="/outils/simulateur-reste-a-vivre" element={FEATURE_FLAGS.SEO_TOOLS_ENABLED ? <OutilSimulateurResteAVivre /> : <NotFound />} />
          <Route path="/outils/test-sante-financiere" element={FEATURE_FLAGS.SEO_TOOLS_ENABLED ? <OutilTestSanteFinanciere /> : <NotFound />} />
          
          {/* Page 404 */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
      <Suspense fallback={null}>
        <DeferredUxWidgets />
      </Suspense>
    </BrowserRouter>
  );
}

export default App;
