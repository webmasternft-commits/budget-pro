import { useState, useEffect, createContext, useContext, useCallback, useMemo } from 'react';
import './Toast.css';

// Context pour les toasts
const ToastContext = createContext(null);

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within ToastProvider');
  }
  return context;
};

// Types de toast
const TOAST_TYPES = {
  success: { icon: 'fa-check-circle', color: '#10b981' },
  error: { icon: 'fa-exclamation-circle', color: '#ef4444' },
  warning: { icon: 'fa-exclamation-triangle', color: '#f59e0b' },
  info: { icon: 'fa-info-circle', color: '#3b82f6' }
};

// Composant Toast individuel
const ToastItem = ({ id, type, message, onClose }) => {
  const [isExiting, setIsExiting] = useState(false);
  const config = TOAST_TYPES[type] || TOAST_TYPES.info;

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsExiting(true);
      setTimeout(() => onClose(id), 300);
    }, 4000);

    return () => clearTimeout(timer);
  }, [id, onClose]);

  const handleClose = () => {
    setIsExiting(true);
    setTimeout(() => onClose(id), 300);
  };

  return (
    <div 
      className={`toast-item ${type} ${isExiting ? 'exit' : ''}`}
      style={{ '--toast-color': config.color }}
    >
      <div className="toast-icon">
        <i className={`fas ${config.icon}`}></i>
      </div>
      <div className="toast-content">
        <p>{message}</p>
      </div>
      <button className="toast-close" onClick={handleClose}>
        <i className="fas fa-times"></i>
      </button>
      <div className="toast-progress"></div>
    </div>
  );
};

// Container des toasts
const ToastContainer = ({ toasts, removeToast }) => {
  if (toasts.length === 0) return null;

  return (
    <div className="toast-container">
      {toasts.map((toast) => (
        <ToastItem
          key={toast.id}
          {...toast}
          onClose={removeToast}
        />
      ))}
    </div>
  );
};

// Provider
export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((type, message) => {
    const id = crypto.randomUUID();
    setToasts((prev) => [...prev, { id, type, message }]);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  }, []);

  // Mémoïsé : une identité stable évite de re-déclencher les effets des consommateurs
  // qui mettent `toast` dans leurs dépendances (sinon chaque toast affiché relançait
  // leurs fetchs — boucle infinie en cas d'erreur réseau).
  const toast = useMemo(() => ({
    success: (message) => addToast('success', message),
    error: (message) => addToast('error', message),
    warning: (message) => addToast('warning', message),
    info: (message) => addToast('info', message)
  }), [addToast]);

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <ToastContainer toasts={toasts} removeToast={removeToast} />
    </ToastContext.Provider>
  );
};

export default ToastProvider;
