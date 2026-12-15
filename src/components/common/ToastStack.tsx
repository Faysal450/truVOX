import React from 'react';
import { useApp } from '../../context/AppContext';

export const ToastStack: React.FC = () => {
  const { toasts, dismissToast } = useApp();
  if (toasts.length === 0) return null;

  return (
    <div id="tv-toast-stack" className="tv-toast-stack" aria-live="polite">
      {toasts.map((toast) => (
        <div key={toast.id} className={`tv-toast ${toast.variant}`} role="status">
          <div style={{ flex: 1, fontSize: '0.86rem' }}>
            <div style={{ fontWeight: 700, color: 'var(--ink-navy)' }}>{toast.title}</div>
            {toast.message && (
              <div style={{ color: 'var(--secondary-text)', marginTop: 2 }}>{toast.message}</div>
            )}
          </div>
          <button
            type="button"
            aria-label="Dismiss notification"
            onClick={() => dismissToast(toast.id)}
            style={{
              background: 'transparent',
              border: 'none',
              cursor: 'pointer',
              color: 'var(--secondary-text)',
              padding: 2,
              display: 'inline-flex',
              alignItems: 'center'
            }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>
      ))}
    </div>
  );
};
