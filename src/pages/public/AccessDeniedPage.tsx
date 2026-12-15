import React from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { PublicLayout } from '../../layouts/PublicLayout';
import { getHomeRouteForRole } from '../../services/authService';

export const AccessDeniedPage: React.FC = () => {
  const { user } = useApp();
  useDocumentTitle('Access Restricted — truVOX');

  const returnPath = user ? getHomeRouteForRole(user.primaryRole) : '/login';

  return (
    <PublicLayout showFooter={false} minimalHeader>
      <div className="tv-container" style={{ paddingTop: '4rem', maxWidth: 520 }}>
        <div className="tv-sheet-padded" style={{ borderTop: '3px solid var(--danger)', textAlign: 'center' }}>
          <div style={{ fontSize: '2rem', color: 'var(--danger)', marginBottom: '0.5rem' }}>
            <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
          </div>
          <h1 style={{ fontSize: '1.4rem' }}>Access Restricted</h1>
          <p style={{ color: 'var(--secondary-text)', fontSize: '0.92rem' }}>
            Your current role does not have authorization to view this workspace or record. Role and record-level permissions are enforced across all routes.
          </p>
          <Link to={returnPath} className="tv-btn tv-btn-primary">
            Return to Authorized Workspace
          </Link>
        </div>
      </div>
    </PublicLayout>
  );
};
