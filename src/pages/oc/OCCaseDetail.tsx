import React from 'react';
import { CaseDetailView } from '../../components/cards/CaseDetailView';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { OCLayout } from '../../layouts/OCLayout';

export const OCCaseDetail: React.FC = () => {
  useDocumentTitle('OC Case Supervision — truVOX');

  return (
    <OCLayout>
      <CaseDetailView basePath="/oc" backLabel="← Back to Investigations" />
    </OCLayout>
  );
};
