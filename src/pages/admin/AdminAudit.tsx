import React from 'react';
import { AuditLogsView } from '../../components/tables/AuditLogsView';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { AdminLayout } from '../../layouts/AdminLayout';

export const AdminAudit: React.FC = () => {
  useDocumentTitle('System Audit Logs — truVOX');

  return (
    <AdminLayout>
      <AuditLogsView
        heading="Platform Audit Trail"
        subtitle="Traceable record of configuration updates, user account actions, and case operations."
      />
    </AdminLayout>
  );
};
