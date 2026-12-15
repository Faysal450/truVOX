import React from 'react';

interface WordmarkProps {
  dark?: boolean;
  compact?: boolean;
}

export const Wordmark: React.FC<WordmarkProps> = ({ dark = false, compact = false }) => {
  const size = compact ? 24 : 26;
  return (
    <span className={`tv-wordmark${dark ? ' tv-wordmark-dark' : ''}`}>
      {dark ? (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width={size}
          height={size}
          viewBox="0 0 26 26"
          fill="none"
          aria-hidden="true"
        >
          <rect x="1.5" y="1.5" width="23" height="23" rx="4" stroke="#6BB2B4" strokeWidth="2" />
          <line x1="6.5" y1="8" x2="19.5" y2="8" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
          <line x1="6.5" y1="13" x2="15.5" y2="13" stroke="#6BB2B4" strokeWidth="2" strokeLinecap="round" />
          <path
            d="M14.5 17.5L16.8 19.8L20.5 15.5"
            stroke="#6BB2B4"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      ) : (
        <img src="/assets/logos/truvox-mark.svg" width={size} height={size} alt="" />
      )}
      <span className={`tv-wordmark-text${compact ? ' compact' : ''}`}>
        tru<span className="accent">VOX</span>
      </span>
    </span>
  );
};
