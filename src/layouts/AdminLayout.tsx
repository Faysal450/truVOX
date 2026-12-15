import React from 'react';
import { useApp } from '../context/AppContext';
import { WorkspaceShell, type SidebarNavItem } from './WorkspaceShell';

export const AdminLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { t } = useApp();

  const navItems: SidebarNavItem[] = [
    { to: '/admin/dashboard', label: t('overview', 'Overview') },
    { to: '/admin/users', label: t('users', 'Users') },
    { to: '/admin/roles', label: t('rolesPermissions', 'Roles & Permissions') },
    { to: '/admin/stations', label: t('stations', 'Police Stations') },
    { to: '/admin/sla', label: t('slaConfiguration', 'SLA Configuration') },
    { to: '/admin/settings', label: t('systemSettings', 'System Settings') },
    { to: '/admin/audit', label: t('audit', 'Audit Logs') }
  ];

  return (
    <WorkspaceShell
      roleBadge="SYSTEM ADMINISTRATOR WORKSPACE"
      sidebarLabel="System Admin navigation"
      sidebarFooter="System Configuration & RBAC"
      notificationsPath="/notifications"
      navItems={navItems}
    >
      {children}
    </WorkspaceShell>
  );
};
