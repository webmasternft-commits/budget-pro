import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import CookieConsent from './components/CookieConsent';
import InstallPWA from './components/InstallPWA';
import ExitIntent from './components/ExitIntent';
import useKeyboardShortcuts from './lib/useKeyboardShortcuts';

// Lazy loading des pages pour améliorer les performances
const LandingPage = lazy(() => import('./pages/LandingPage'));
const Login = lazy(() => import('./pages/Login'));
const Register = lazy(() => import('./pages/Register'));
const ForgotPassword = lazy(() => import('./pages/ForgotPassword'));
const ResetPassword = lazy(() => import('./pages/ResetPassword'));
const VerifyEmail = lazy(() => import('./pages/VerifyEmail'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const Statistics = lazy(() => import('./pages/Statistics'));
const Demo = lazy(() => import('./pages/Demo'));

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
const Blog = lazy(() => import('./pages/Blog'));
const BlogArticle = lazy(() => import('./pages/BlogArticle'));
const Guides = lazy(() => import('./pages/Guides'));
const Api = lazy(() => import('./pages/Api'));
const Support = lazy(() => import('./pages/Support'));

// Page 404
const NotFound = lazy(() => import('./pages/NotFound'));

// Composant de chargement
const PageLoader = () => (
  <div className="loading-screen">
    <div className="loader-spinner"></div>
    <p>Chargement...</p>
  </div>
);

// Route protégée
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

  return isAuthenticated ? children : <Navigate to="/login" />;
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

function KeyboardShortcutsProvider({ children }) {
  useKeyboardShortcuts();
  return children;
}

function App() {
  return (
    <BrowserRouter>
      <KeyboardShortcutsProvider>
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
          <Route path="/" element={<LandingPage />} />
          <Route path="/demo" element={<Demo />} />
          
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
          <Route path="/blog" element={<Blog />} />
          <Route path="/blog/:slug" element={<BlogArticle />} />
          <Route path="/guides" element={<Guides />} />
          <Route path="/api" element={<Api />} />
          <Route path="/support" element={<Support />} />
          
          {/* Page 404 */}
          <Route path="*" element={<NotFound />} />
        </Routes>
        <CookieConsent />
        <InstallPWA />
        <ExitIntent />
      </Suspense>
      </KeyboardShortcutsProvider>
    </BrowserRouter>
  );
}

export default App;
