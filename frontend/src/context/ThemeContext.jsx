import { createContext, useContext, useState, useEffect, useCallback } from 'react';

const ThemeContext = createContext(null);

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within ThemeProvider');
  }
  return context;
};

export const ThemeProvider = ({ children }) => {
  // Aurora Premium : le sombre est le seul thème complet (les variables globales
  // n'ont pas de déclinaison claire). Démarrer en clair selon la préférence système
  // produisait des pages hybrides (fond clair sur certaines pages, sombre ailleurs).
  const [isDark, setIsDark] = useState(() => {
    const saved = localStorage.getItem('theme');
    if (saved) {
      return saved === 'dark';
    }
    return true; // Défaut : Aurora dark
  });

  // Detect reduced motion preference
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(() => {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  // Appliquer le thème au document
  useEffect(() => {
    const root = document.documentElement;
    // Aurora Premium: Always apply aurora class for the premium theme
    root.classList.add('aurora-premium');

    if (isDark) {
      root.classList.add('dark');
      root.setAttribute('data-theme', 'dark');
    } else {
      root.classList.remove('dark');
      root.setAttribute('data-theme', 'light');
    }
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
  }, [isDark]);

  // Note : pas d'écoute de prefers-color-scheme tant qu'un vrai thème clair
  // n'existe pas — le basculement automatique cassait la cohérence visuelle.

  // Listen to reduced motion preference changes
  useEffect(() => {
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleMotionChange = (e) => {
      setPrefersReducedMotion(e.matches);
      // Update document attribute for CSS targeting
      document.documentElement.setAttribute('data-reduced-motion', e.matches ? 'true' : 'false');
    };

    // Set initial attribute
    document.documentElement.setAttribute('data-reduced-motion', prefersReducedMotion ? 'true' : 'false');

    motionQuery.addEventListener('change', handleMotionChange);
    return () => motionQuery.removeEventListener('change', handleMotionChange);
  }, [prefersReducedMotion]);

  const toggleTheme = useCallback(() => {
    setIsDark(prev => !prev);
  }, []);

  const setTheme = useCallback((theme) => {
    setIsDark(theme === 'dark');
  }, []);

  const value = {
    isDark,
    theme: isDark ? 'dark' : 'light',
    toggleTheme,
    setTheme,
    prefersReducedMotion
  };

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
};

export default ThemeProvider;
