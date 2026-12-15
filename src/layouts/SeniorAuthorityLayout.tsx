import React from 'react';
import { useApp } from '../context/AppContext';
import { WorkspaceShell, type SidebarNavItem } from './WorkspaceShell';

export const SeniorAuthorityLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { t } = useApp();

  const navItems: SidebarNavItem[] = [
    { to: '/senior-authority/dashboard', label: t('overview', 'Overview') },
    { to: '/senior-authority/escalations', label: t('escalations', 'Escalations') },
    {
      to: '/senior-authority/cases',
      label: t('investigations', 'Investigations'),
      matchPrefixes: ['/senior-authority/case']
    },
    { to: '/senior-authority/stations', label: t('stations', 'Stations') },
    { to: '/senior-authority/officers', label: t('officers', 'Officers') },
    { to: '/senior-authority/confidential-reports', label: t('confidentialReports', 'Confidential Reports') },
    { to: '/senior-authority/audit', label: t('audit', 'Audit Logs') }
  ];

  return (
    <WorkspaceShell
      roleBadge="DMP GULSHAN DIVISION OVERSIGHT"
      sidebarLabel="Senior Authority navigation"
      sidebarFooter="DMP Gulshan Division · DC Oversight"
      notificationsPath="/notifications"
      navItems={navItems}
    >
      {children}
    </WorkspaceShell>
  );
};
