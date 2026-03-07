import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

import fr from './locales/fr.json';
import en from './locales/en.json';

const resources = {
  fr: { translation: fr },
  en: { translation: en }
};

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    fallbackLng: 'fr', // Français comme langue par défaut
    supportedLngs: ['fr', 'en'],
    
    detection: {
      // Ordre de détection : localStorage > htmlTag > navigator
      // Permet de garder le français par défaut (index.html lang="fr")
      order: ['localStorage', 'htmlTag', 'navigator'],
      caches: ['localStorage'],
      lookupLocalStorage: 'i18nextLng',
    },
    
    interpolation: {
      escapeValue: false // React gère déjà l'échappement
    },
    
    react: {
      useSuspense: false
    }
  });

export default i18n;
