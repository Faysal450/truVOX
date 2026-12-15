import React from 'react';
import { AccountabilityDashboardView } from '../../components/cards/AccountabilityDashboardView';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { SeniorAuthorityLayout } from '../../layouts/SeniorAuthorityLayout';

export const SeniorDashboard: React.FC = () => {
  useDocumentTitle('Senior Authority Accountability Overview — truVOX');

  return (
    <SeniorAuthorityLayout>
      <AccountabilityDashboardView
        mode="senior-authority"
        heading="Senior Authority Accountability & Oversight Dashboard"
        subtitle="Jurisdiction-wide SLA indicators, station caseload distribution, escalated cases, and evidence integrity checks."
        stationSummaryTitle="Station Accountability Summary"
      />
    </SeniorAuthorityLayout>
  );
};
