import { useTranslation } from 'react-i18next';
import './LanguageSelector.css';

const LanguageSelector = ({ variant = 'default' }) => {
  const { i18n } = useTranslation();

  const languages = [
    { code: 'fr', name: 'FR', flag: '🇫🇷', fullName: 'Français' },
    { code: 'en', name: 'EN', flag: '🇺🇸', fullName: 'English' }
  ];

  const currentLang = languages.find(l => l.code === i18n.language) || languages[0];

  const changeLanguage = (langCode) => {
    i18n.changeLanguage(langCode);
    // Mettre à jour l'attribut lang du HTML
    document.documentElement.lang = langCode;
  };

  if (variant === 'minimal') {
    return (
      <div className="language-selector minimal">
        {languages.map((lang) => (
          <button
            key={lang.code}
            className={`lang-btn ${i18n.language === lang.code ? 'active' : ''}`}
            onClick={() => changeLanguage(lang.code)}
            title={lang.fullName}
          >
            {lang.flag}
          </button>
        ))}
      </div>
    );
  }

  return (
    <div className="language-selector">
      <div className="lang-dropdown">
        <button className="lang-current">
          <span className="lang-flag">{currentLang.flag}</span>
          <span className="lang-code">{currentLang.name}</span>
          <i className="fas fa-chevron-down"></i>
        </button>
        <div className="lang-menu">
          {languages.map((lang) => (
            <button
              key={lang.code}
              className={`lang-option ${i18n.language === lang.code ? 'active' : ''}`}
              onClick={() => changeLanguage(lang.code)}
            >
              <span className="lang-flag">{lang.flag}</span>
              <span className="lang-name">{lang.fullName}</span>
              {i18n.language === lang.code && <i className="fas fa-check"></i>}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default LanguageSelector;
