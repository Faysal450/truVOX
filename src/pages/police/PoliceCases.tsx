import React from 'react';
import { CasesListView } from '../../components/tables/CasesListView';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { PoliceLayout } from '../../layouts/PoliceLayout';

export const PoliceCases: React.FC = () => {
  useDocumentTitle('Assigned Cases — truVOX');

  return (
    <PoliceLayout>
      <CasesListView
        basePath="/police"
        heading="Investigation Cases"
        emptySubtitle="Accepted complaints can be converted into investigation cases from the Complaint Inbox."
      />
    </PoliceLayout>
  );
};
