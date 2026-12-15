import React from 'react';
import { NotificationsPanel } from '../../components/notifications/NotificationsPanel';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { PoliceLayout } from '../../layouts/PoliceLayout';

export const PoliceNotifications: React.FC = () => {
  useDocumentTitle('Officer Notifications — truVOX');

  return (
    <PoliceLayout>
      <NotificationsPanel />
    </PoliceLayout>
  );
};
