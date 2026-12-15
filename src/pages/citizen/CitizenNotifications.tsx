import React from 'react';
import { NotificationsPanel } from '../../components/notifications/NotificationsPanel';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { CitizenLayout } from '../../layouts/CitizenLayout';

export const CitizenNotifications: React.FC = () => {
  useDocumentTitle('Citizen Notifications — truVOX');

  return (
    <CitizenLayout>
      <NotificationsPanel />
    </CitizenLayout>
  );
};
