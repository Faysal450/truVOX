import React from 'react';
import { EscalationsView } from '../../components/tables/EscalationsView';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { OCLayout } from '../../layouts/OCLayout';

export const OCEscalations: React.FC = () => {
  useDocumentTitle('Station Overdue & Escalations — truVOX');

  return (
    <OCLayout>
      <EscalationsView
        basePath="/oc"
        heading="Overdue & Escalation Queue"
        subtitle="Track configurable SLA deadline reminders, overdue warnings, and supervisor escalations."
        noticeText="SLA indicators are configurable project parameters for accountability monitoring, not statutory Bangladesh Police deadlines."
      />
    </OCLayout>
  );
};
