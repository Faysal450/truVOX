import React from 'react';
import { PoliceOcDashboardView } from '../../components/cards/PoliceOcDashboardView';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { OCLayout } from '../../layouts/OCLayout';

export const OCDashboard: React.FC = () => {
  useDocumentTitle('OC Command Overview — truVOX');

  return (
    <OCLayout>
      <PoliceOcDashboardView mode="oc" />
    </OCLayout>
  );
};
