import React from 'react';
import { NotificationsPanel } from '../../components/notifications/NotificationsPanel';
import { useApp } from '../../context/AppContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { WorkspaceShell } from '../../layouts/WorkspaceShell';

export const NotificationsPage: React.FC = () => {
  const { user } = useApp();
  useDocumentTitle('Notifications — truVOX');

  const ROLE_BADGE_LABELS: Record<string, string> = {
    CITIZEN: 'CITIZEN PORTAL',
    POLICE_OFFICER: 'INVESTIGATING OFFICER WORKSPACE',
    OC: 'OC STATION WORKSPACE',
    SENIOR_AUTHORITY: 'DMP GULSHAN DIVISION OVERSIGHT',
    SYSTEM_ADMIN: 'SYSTEM ADMINISTRATOR WORKSPACE'
  };

  return (
    <WorkspaceShell
      roleBadge={user ? ROLE_BADGE_LABELS[user.primaryRole] || 'WORKSPACE' : 'WORKSPACE'}
      sidebarLabel="Notifications"
      sidebarFooter=""
      notificationsPath="/notifications"
      navItems={[]}
      hideSidebar
    >
      <div style={{ margin: '0 auto', width: '100%', maxWidth: 880 }}>
        <NotificationsPanel />
      </div>
    </WorkspaceShell>
  );
};
