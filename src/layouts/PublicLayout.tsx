import React from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { getHomeRouteForRole, hasRole } from '../services/authService';
import { LanguageToggle } from '../components/common/LanguageToggle';
import { Wordmark } from '../components/common/Wordmark';

interface PublicLayoutProps {
  children: React.ReactNode;
  showFooter?: boolean;
  hideGuestActions?: boolean;
  minimalHeader?: boolean;
}

export const PublicLayout: React.FC<PublicLayoutProps> = ({
  children,
  showFooter = true,
  hideGuestActions = false,
  minimalHeader = false
}) => {
  const { user, t } = useApp();

  return (
    <div className="tv-public-shell">
      <header className="tv-public-header">
        <div className="tv-container tv-public-header-inner">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
            <Link to="/" style={{ textDecoration: 'none' }} aria-label="truVOX Home">
              <Wordmark />
            </Link>
          </div>

          {!minimalHeader && (
            <nav className="tv-public-nav" aria-label="Public navigation">
              <NavLink
                to="/about"
                className={({ isActive }) => `tv-public-nav-link${isActive ? ' active' : ''}`}
              >
                {t('aboutNav', 'How It Works')}
              </NavLink>
              <NavLink
                to="/track"
                className={({ isActive }) => `tv-public-nav-link${isActive ? ' active' : ''}`}
              >
                {t('trackComplaintCta', 'Track a Complaint')}
              </NavLink>

              <LanguageToggle />

              {!hideGuestActions && (
                <>
                  {user ? (
                    <Link
                      to={getHomeRouteForRole(user.primaryRole)}
                      className="tv-btn tv-btn-primary tv-btn-sm"
                    >
                      {t('dashboard', 'Dashboard')}
                    </Link>
                  ) : (
                    <span style={{ display: 'inline-flex', gap: '0.5rem' }}>
                      <Link to="/login" className="tv-btn tv-btn-secondary tv-btn-sm">
                        {t('login', 'Sign In')}
                      </Link>
                      <Link to="/register" className="tv-btn tv-btn-primary tv-btn-sm">
                        {t('register', 'Register')}
                      </Link>
                    </span>
                  )}
                </>
              )}
            </nav>
          )}
        </div>
      </header>

      <main style={{ flex: 1 }}>{children}</main>

      {showFooter && (
        <footer className="tv-public-footer">
          <div
            className="tv-container"
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              gap: '1.5rem',
              alignItems: 'flex-start'
            }}
          >
            <div style={{ maxWidth: 520 }}>
              <Wordmark dark />
              <p style={{ marginTop: '0.65rem', fontSize: '0.86rem', color: '#B7C7C8' }}>
                {t('brandTagline')}
              </p>
              <p style={{ margin: 0, fontSize: '0.78rem', color: '#96AAAD' }}>
                {t('demoDisclaimer')}
              </p>
            </div>
            <div style={{ display: 'flex', gap: '1.75rem', fontSize: '0.85rem' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                <strong style={{ color: '#FFFFFF' }}>Portal</strong>
                <Link to="/track" style={{ color: '#C9D8D8' }}>
                  Track a Complaint
                </Link>
                <Link to="/about" style={{ color: '#C9D8D8' }}>
                  Legal &amp; Technical Scope
                </Link>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                <strong style={{ color: '#FFFFFF' }}>Access</strong>
                {user ? (
                  <Link
                    to={
                      hasRole(user, 'CITIZEN')
                        ? '/citizen/submit-complaint'
                        : getHomeRouteForRole(user.primaryRole)
                    }
                    style={{ color: '#C9D8D8' }}
                  >
                    Open Workspace
                  </Link>
                ) : (
                  <>
                    <Link to="/login" style={{ color: '#C9D8D8' }}>
                      Sign In
                    </Link>
                    <Link to="/register" style={{ color: '#C9D8D8' }}>
                      Citizen Registration
                    </Link>
                  </>
                )}
              </div>
            </div>
          </div>
        </footer>
      )}
    </div>
  );
};
