import React from 'react';
import { useApp } from '../context/AppContext';
import { WorkspaceShell, type SidebarNavItem } from './WorkspaceShell';

export const CitizenLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { t } = useApp();

  const navItems: SidebarNavItem[] = [
    { to: '/citizen/dashboard', label: t('dashboard', 'Dashboard') },
    { to: '/citizen/submit-complaint', label: t('submitComplaint', 'Submit Complaint') },
    {
      to: '/citizen/my-complaints',
      label: t('myComplaints', 'My Complaints'),
      matchPrefixes: ['/citizen/complaint']
    },
    { to: '/citizen/confidential-reports', label: t('confidentialReports', 'Confidential Reports') },
    { to: '/citizen/notifications', label: t('notifications', 'Notifications') },
    { to: '/citizen/profile', label: t('profile', 'Profile') }
  ];

  return (
    <WorkspaceShell
      roleBadge="CITIZEN PORTAL"
      sidebarLabel="Citizen navigation"
      sidebarFooter="Citizen Self-Service Portal"
      notificationsPath="/citizen/notifications"
      navItems={navItems}
    >
      {children}
    </WorkspaceShell>
  );
};
