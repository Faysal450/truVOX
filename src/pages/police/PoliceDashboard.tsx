import React from 'react';
import { PoliceOcDashboardView } from '../../components/cards/PoliceOcDashboardView';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { PoliceLayout } from '../../layouts/PoliceLayout';

export const PoliceDashboard: React.FC = () => {
  useDocumentTitle('Investigating Officer Dashboard — truVOX');

  return (
    <PoliceLayout>
      <PoliceOcDashboardView mode="police" />
    </PoliceLayout>
  );
};
