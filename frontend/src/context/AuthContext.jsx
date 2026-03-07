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

  // Fonction de deconnexion (definie avant checkAuth pour eviter les problemes de hoisting)
  const logout = useCallback(() => {
    authService.logout();
    setUser(null);
    setIsAuthenticated(false);
    setAuthError(null);
  }, []);

  // Verification de l'authentification au chargement
  const checkAuth = useCallback(async () => {
    try {
      const token = authService.getToken();
      if (token) {
        const currentUser = authService.getCurrentUser();
        if (currentUser) {
          setUser(currentUser);
          setIsAuthenticated(true);
        } else {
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
      
      throw new Error('Reponse invalide du serveur');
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
      
      if (response.data?.requiresVerification) {
        return { 
          success: true, 
          requiresVerification: true,
          data: response.data 
        };
      }
      
      if (response.data?.data?.token && response.data?.data?.user) {
        setUser(response.data.data.user);
        setIsAuthenticated(true);
        return { success: true, data: response.data };
      }
      
      if (response.data?.success) {
        return { 
          success: true, 
          requiresVerification: true,
          data: response.data 
        };
      }
      
      throw new Error('Reponse invalide du serveur');
    } catch (error) {
      const errorMessage = error.response?.data?.message || "Erreur d'inscription";
      setAuthError(errorMessage);
      throw error;
    }
  }, []);

  // Initialiser explicitement une session (ex: verify email)
  const setAuthSession = useCallback((token, userData) => {
    if (!token || !userData) return;
    authService.setSession(token, userData);
    setUser(userData);
    setIsAuthenticated(true);
    setAuthError(null);
  }, []);

  // Mettre a jour le user (apres onboarding par exemple)
  const updateUser = useCallback((updatedUserData) => {
    if (updatedUserData) {
      const newUser = { ...user, ...updatedUserData };
      setUser(newUser);
      authService.updateUser(newUser);
    }
  }, [user]);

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
    setAuthSession,
    logout,
    updateUser,
    clearError
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
