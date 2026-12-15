import React from 'react';
import { ComplaintInboxView } from '../../components/tables/ComplaintInboxView';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { PoliceLayout } from '../../layouts/PoliceLayout';

export const PoliceComplaints: React.FC = () => {
  useDocumentTitle('Complaint Inbox — truVOX');

  return (
    <PoliceLayout>
      <ComplaintInboxView basePath="/police" heading="Complaint Intake Inbox" />
    </PoliceLayout>
  );
};
