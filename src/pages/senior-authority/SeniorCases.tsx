import React from 'react';
import { CasesListView } from '../../components/tables/CasesListView';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { SeniorAuthorityLayout } from '../../layouts/SeniorAuthorityLayout';

export const SeniorCases: React.FC = () => {
  useDocumentTitle('Jurisdiction Investigations — truVOX');

  return (
    <SeniorAuthorityLayout>
      <CasesListView
        basePath="/senior-authority"
        heading="Jurisdiction Investigation Cases"
        emptySubtitle="Adjust your search term or status filter."
      />
    </SeniorAuthorityLayout>
  );
};
