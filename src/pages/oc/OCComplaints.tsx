import React from 'react';
import { ComplaintInboxView } from '../../components/tables/ComplaintInboxView';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { OCLayout } from '../../layouts/OCLayout';

export const OCComplaints: React.FC = () => {
  useDocumentTitle('Station Complaints — truVOX');

  return (
    <OCLayout>
      <ComplaintInboxView basePath="/oc" heading="Station Complaint Supervision Queue" />
    </OCLayout>
  );
};
