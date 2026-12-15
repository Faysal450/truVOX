import React from 'react';
import { useApp } from '../context/AppContext';
import { WorkspaceShell, type SidebarNavItem } from './WorkspaceShell';

export const PoliceLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { t, user } = useApp();

  const navItems: SidebarNavItem[] = [
    { to: '/police/dashboard', label: t('overview', 'Overview') },
    {
      to: '/police/complaints',
      label: t('complaintInbox', 'Complaint Inbox'),
      matchPrefixes: ['/police/complaint-review']
    },
    {
      to: '/police/cases',
      label: t('myCases', 'My Cases'),
      matchPrefixes: ['/police/case']
    },
    { to: '/police/evidence', label: t('evidence', 'Evidence Vault') },
    { to: '/police/visits', label: t('investigationVisits', 'Investigation Visits') },
    { to: '/police/notifications', label: t('notifications', 'Notifications') }
  ];

  return (
    <WorkspaceShell
      roleBadge="INVESTIGATING OFFICER WORKSPACE"
      sidebarLabel="Police Officer navigation"
      sidebarFooter={user?.station ? `${user.station.name} · DMP Gulshan Division` : 'Vatara PS · DMP Gulshan Division'}
      notificationsPath="/police/notifications"
      navItems={navItems}
    >
      {children}
    </WorkspaceShell>
  );
};
