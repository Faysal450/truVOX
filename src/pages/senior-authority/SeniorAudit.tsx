import React from 'react';
import { AuditLogsView } from '../../components/tables/AuditLogsView';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { SeniorAuthorityLayout } from '../../layouts/SeniorAuthorityLayout';

export const SeniorAudit: React.FC = () => {
  useDocumentTitle('Oversight Audit Trail — truVOX');

  return (
    <SeniorAuthorityLayout>
      <AuditLogsView
        heading="Oversight & Accountability Audit Logs"
        subtitle="Chronological event ledger of actions recorded across the platform."
      />
    </SeniorAuthorityLayout>
  );
};
