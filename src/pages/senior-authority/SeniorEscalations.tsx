import React from 'react';
import { EscalationsView } from '../../components/tables/EscalationsView';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { SeniorAuthorityLayout } from '../../layouts/SeniorAuthorityLayout';

export const SeniorEscalations: React.FC = () => {
  useDocumentTitle('Jurisdiction Escalations — truVOX');

  return (
    <SeniorAuthorityLayout>
      <EscalationsView
        basePath="/senior-authority"
        heading="Escalation Oversight Queue"
        subtitle="Review and acknowledge SLA escalations raised across police stations."
        noticeText="SLA indicators are configurable project target durations, not official Bangladesh Police statutory deadlines."
      />
    </SeniorAuthorityLayout>
  );
};
