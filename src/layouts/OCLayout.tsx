import React from 'react';
import { useApp } from '../context/AppContext';
import { WorkspaceShell, type SidebarNavItem } from './WorkspaceShell';

export const OCLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { t, user } = useApp();

  const navItems: SidebarNavItem[] = [
    { to: '/oc/dashboard', label: t('overview', 'Overview') },
    {
      to: '/oc/complaints',
      label: t('complaints', 'Complaints'),
      matchPrefixes: ['/oc/complaint-review']
    },
    { to: '/oc/assignments', label: t('caseAssignment', 'Case Assignment') },
    {
      to: '/oc/cases',
      label: t('investigations', 'Investigations'),
      matchPrefixes: ['/oc/case']
    },
    { to: '/oc/escalations', label: t('overdueEscalations', 'Overdue & Escalations') },
    { to: '/oc/reports', label: t('reports', 'Reports') }
  ];

  return (
    <WorkspaceShell
      roleBadge="OC STATION WORKSPACE"
      sidebarLabel="OC navigation"
      sidebarFooter={`OC Desk · ${user?.station?.name || 'Vatara Police Station'}`}
      notificationsPath="/notifications"
      navItems={navItems}
    >
      {children}
    </WorkspaceShell>
  );
};
