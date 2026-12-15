import React from 'react';
import { CaseDetailView } from '../../components/cards/CaseDetailView';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { SeniorAuthorityLayout } from '../../layouts/SeniorAuthorityLayout';

export const SeniorCaseDetail: React.FC = () => {
  useDocumentTitle('Senior Oversight Case Dossier — truVOX');

  return (
    <SeniorAuthorityLayout>
      <CaseDetailView
        basePath="/senior-authority"
        backLabel="← Back to Investigations"
        timelineHeading="Record Oversight Update"
      />
    </SeniorAuthorityLayout>
  );
};
