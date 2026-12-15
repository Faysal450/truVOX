import React from 'react';
import { VisitCards } from '../../components/common/VisitCards';
import { useApp } from '../../context/AppContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { PoliceLayout } from '../../layouts/PoliceLayout';
import { listAuthorizedCases } from '../../services/featureService';

export const PoliceVisits: React.FC = () => {
  const { user, state } = useApp();
  useDocumentTitle('Investigation Visits — truVOX');

  if (!user) return null;

  const authCaseIds = new Set(listAuthorizedCases(user).map((c) => c.id));
  const visits = state.visits
    .filter((v) => v.officerId === user.id || authCaseIds.has(v.caseId))
    .sort((a, b) => new Date(b.scheduledAt).getTime() - new Date(a.scheduledAt).getTime());

  return (
    <PoliceLayout>
      <h1 style={{ fontSize: '1.5rem', marginBottom: '0.35rem' }}>
        Investigation Field Visits (Simulated Verification)
      </h1>
      <p style={{ color: 'var(--secondary-text)', fontSize: '0.88rem', marginBottom: '1rem' }}>
        Check in at visit locations using explicit browser geolocation, timestamping, and simulated citizen OTP confirmation.
      </p>
      <div className="tv-notice" style={{ marginBottom: '1rem' }}>
        <strong>Simulated Visit Verification Notice:</strong> Browser GPS coordinates are requested only when you click Check In. GPS alone cannot prove physical presence, and a frontend-only OTP without an SMS gateway is simulated and does not perform real identity verification.
      </div>
      <VisitCards visits={visits} mode="OFFICER" />
    </PoliceLayout>
  );
};
