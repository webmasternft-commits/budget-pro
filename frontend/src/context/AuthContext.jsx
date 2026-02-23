import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authService } from '../services/authService';

const AuthContext = createContext(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authError, setAuthError] = useState(null);

  // Fonction de déconnexion (définie avant checkAuth pour éviter les problèmes de hoisting)
  const logout = useCallback(() => {
    authService.logout();
    setUser(null);
    setIsAuthenticated(false);
    setAuthError(null);
  }, []);

  // Vérification de l'authentification au chargement
  const checkAuth = useCallback(async () => {
    try {
      const token = authService.getToken();
      if (token) {
        // Vérifier si le token est valide (optionnel : appeler /api/auth/profile)
        const currentUser = authService.getCurrentUser();
        if (currentUser) {
          setUser(currentUser);
          setIsAuthenticated(true);
        } else {
          // Token présent mais utilisateur invalide
          logout();
        }
      }
    } catch (error) {
      console.error('Auth check failed:', error);
      logout();
    } finally {
      setLoading(false);
    }
  }, [logout]);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  // Connexion
  const login = useCallback(async (credentials) => {
    try {
      setAuthError(null);
      const response = await authService.login(credentials);
      
      if (response.data?.data?.user) {
        setUser(response.data.data.user);
        setIsAuthenticated(true);
        return { success: true, data: response.data };
      }
      
      throw new Error('Réponse invalide du serveur');
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Erreur de connexion';
      setAuthError(errorMessage);
      throw error;
    }
  }, []);

  // Inscription
  const register = useCallback(async (userData) => {
    try {
      setAuthError(null);
      const response = await authService.register(userData);
      
      // Si la vérification d'email est requise, ne pas connecter l'utilisateur
      if (response.data?.requiresVerification) {
        return { 
          success: true, 
          requiresVerification: true,
          data: response.data 
        };
      }
      
      // Ancien comportement : connexion automatique si token retourné
      if (response.data?.data?.token && response.data?.data?.user) {
        setUser(response.data.data.user);
        setIsAuthenticated(true);
        return { success: true, data: response.data };
      }
      
      // Si pas de token mais success, c'est probablement une vérification requise
      if (response.data?.success) {
        return { 
          success: true, 
          requiresVerification: true,
          data: response.data 
        };
      }
      
      throw new Error('Réponse invalide du serveur');
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Erreur d\'inscription';
      setAuthError(errorMessage);
      throw error;
    }
  }, []);

  // Effacer les erreurs
  const clearError = useCallback(() => {
    setAuthError(null);
  }, []);

  const value = {
    user,
    loading,
    isAuthenticated,
    authError,
    login,
    register,
    logout,
    clearError
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
