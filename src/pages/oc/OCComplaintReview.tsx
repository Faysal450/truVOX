import React from 'react';
import { ComplaintReviewView } from '../../components/forms/ComplaintReviewView';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { OCLayout } from '../../layouts/OCLayout';

export const OCComplaintReview: React.FC = () => {
  useDocumentTitle('OC Complaint Review — truVOX');

  return (
    <OCLayout>
      <ComplaintReviewView basePath="/oc" backLabel="← Back to Complaints" />
    </OCLayout>
  );
};
