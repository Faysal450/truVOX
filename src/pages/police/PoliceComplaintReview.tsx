import React from 'react';
import { ComplaintReviewView } from '../../components/forms/ComplaintReviewView';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { PoliceLayout } from '../../layouts/PoliceLayout';

export const PoliceComplaintReview: React.FC = () => {
  useDocumentTitle('Complaint Review — truVOX');

  return (
    <PoliceLayout>
      <ComplaintReviewView basePath="/police" backLabel="← Back to Complaint Inbox" />
    </PoliceLayout>
  );
};
