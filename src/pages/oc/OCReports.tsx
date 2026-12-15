import React from 'react';
import { AccountabilityDashboardView } from '../../components/cards/AccountabilityDashboardView';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { OCLayout } from '../../layouts/OCLayout';

export const OCReports: React.FC = () => {
  useDocumentTitle('Station Accountability Reports — truVOX');

  return (
    <OCLayout>
      <AccountabilityDashboardView
        mode="oc"
        heading="Station Accountability & Performance Reports"
        subtitle="Configurable SLA compliance, caseload balance, and evidence verification indicators."
        stationSummaryTitle="Station Case Summary"
      />
    </OCLayout>
  );
};
