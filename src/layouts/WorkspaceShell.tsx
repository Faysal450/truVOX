import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { LanguageToggle } from '../components/common/LanguageToggle';
import { Wordmark } from '../components/common/Wordmark';

export interface SidebarNavItem {
  to: string;
  label: string;
  matchPrefixes?: string[];
}

interface WorkspaceShellProps {
  roleBadge: string;
  sidebarLabel: string;
  sidebarFooter: string;
  notificationsPath: string;
  navItems: SidebarNavItem[];
  hideSidebar?: boolean;
  children: React.ReactNode;
}

export const WorkspaceShell: React.FC<WorkspaceShellProps> = ({
  roleBadge,
  sidebarLabel,
  sidebarFooter,
  notificationsPath,
  navItems,
  hideSidebar = false,
  children
}) => {
  const { user, unreadCount, logout, t } = useApp();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isNavItemActive = (item: SidebarNavItem) => {
    if (location.pathname === item.to) return true;
    if (item.matchPrefixes) {
      return item.matchPrefixes.some((prefix) => location.pathname.startsWith(prefix));
    }
    return false;
  };

  return (
    <div className="tv-workspace-shell">
      <header className="tv-topbar">
        <div className="tv-topbar-inner">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            {!hideSidebar && (
              <button
                type="button"
                id="tv-mobile-menu-btn"
                className="tv-mobile-menu-btn"
                aria-label="Toggle navigation menu"
                onClick={() => setSidebarOpen((prev) => !prev)}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
                  <line x1="3" y1="6" x2="21" y2="6" />
                  <line x1="3" y1="12" x2="21" y2="12" />
                  <line x1="3" y1="18" x2="21" y2="18" />
                </svg>
              </button>
            )}
            <Link to="/" style={{ textDecoration: 'none' }}>
              <Wordmark dark compact />
            </Link>
            <span className="tv-workspace-badge">{roleBadge}</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <LanguageToggle />
            <Link to={notificationsPath} className="tv-notif-bell" aria-label="Notifications">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
                <path d="M13.73 21a2 2 0 0 1-3.46 0" />
              </svg>
              {unreadCount > 0 && <span className="tv-notif-count">{unreadCount}</span>}
            </Link>
            {user && (
              <div className="tv-user-chip" style={{ textAlign: 'right', fontSize: '0.8rem' }}>
                <div style={{ fontWeight: 600, color: '#FFFFFF' }}>{user.fullName}</div>
                <div style={{ fontSize: '0.72rem', color: '#A7C7C8' }}>
                  {user.station ? user.station.name : user.division || user.designation || user.email}
                </div>
              </div>
            )}
            <button
              type="button"
              id="tv-logout-btn"
              onClick={handleLogout}
              className="tv-btn tv-btn-sm"
              style={{ background: '#22424D', color: '#FFFFFF', borderColor: '#365C68' }}
            >
              <span className="tv-logout-label">{t('logout', 'Sign Out')}</span>
            </button>
          </div>
        </div>
      </header>

      <div className="tv-workspace-body">
        {!hideSidebar && (
          <>
            {sidebarOpen && (
              <div
                className="tv-sidebar-backdrop"
                aria-hidden="true"
                onClick={() => setSidebarOpen(false)}
              />
            )}
            <aside
              id="tv-sidebar"
              className={`tv-sidebar${sidebarOpen ? ' open' : ''}`}
              aria-label={sidebarLabel}
            >
              <nav className="tv-sidebar-nav">
                {navItems.map((item) => {
                  const active = isNavItemActive(item);
                  return (
                    <Link
                      key={item.to}
                      to={item.to}
                      onClick={() => setSidebarOpen(false)}
                      className={`tv-sidebar-link${active ? ' active' : ''}`}
                      aria-current={active ? 'page' : undefined}
                    >
                      {item.label}
                    </Link>
                  );
                })}
              </nav>
              <div className="tv-sidebar-footer">
                <div>{sidebarFooter}</div>
              </div>
            </aside>
          </>
        )}

        <main className="tv-main-content">{children}</main>
      </div>
    </div>
  );
};
