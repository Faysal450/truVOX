import React from 'react';
import { CasesListView } from '../../components/tables/CasesListView';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { OCLayout } from '../../layouts/OCLayout';

export const OCCases: React.FC = () => {
  useDocumentTitle('Station Investigations — truVOX');

  return (
    <OCLayout>
      <CasesListView
        basePath="/oc"
        heading="Station Investigation Cases"
        emptySubtitle="Accepted station complaints can be converted into investigation cases."
      />
    </OCLayout>
  );
};
