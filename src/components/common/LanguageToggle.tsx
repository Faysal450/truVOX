import React from 'react';
import { useApp } from '../../context/AppContext';

export const LanguageToggle: React.FC = () => {
  const { lang, setLang } = useApp();

  return (
    <div className="tv-lang-toggle" role="group" aria-label="Language selector">
      <span className="tv-lang-icon">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <circle cx="12" cy="12" r="10" />
          <line x1="2" y1="12" x2="22" y2="12" />
          <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
        </svg>
      </span>
      <button
        type="button"
        className={`tv-lang-btn${lang === 'en' ? ' active' : ''}`}
        onClick={() => setLang('en')}
      >
        EN
      </button>
      <button
        type="button"
        className={`tv-lang-btn${lang === 'bn' ? ' active' : ''}`}
        onClick={() => setLang('bn')}
      >
        বাংলা
      </button>
    </div>
  );
};
