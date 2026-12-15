import React from 'react';
import { CaseDetailView } from '../../components/cards/CaseDetailView';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { PoliceLayout } from '../../layouts/PoliceLayout';

export const PoliceCaseDetail: React.FC = () => {
  useDocumentTitle('Case Dossier — truVOX');

  return (
    <PoliceLayout>
      <CaseDetailView basePath="/police" backLabel="← Back to Cases" />
    </PoliceLayout>
  );
};
