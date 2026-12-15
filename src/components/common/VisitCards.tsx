import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  formatDateTime,
  performVisitCheckIn,
  verifyVisitOtp
} from '../../services/featureService';
import type { InvestigationVisit } from '../../types/truvox';
import { ReferencePill, StatusStamp } from './StatusBadges';

interface VisitCardsProps {
  visits: InvestigationVisit[];
  mode: 'OFFICER' | 'CITIZEN';
}

export const VisitCards: React.FC<VisitCardsProps> = ({ visits, mode }) => {
  const { user, state, refreshState, showToast } = useApp();
  const [checkingId, setCheckingId] = useState<string | null>(null);
  const [otpInputs, setOtpInputs] = useState<Record<string, string>>({});

  if (visits.length === 0) {
    return <div className="tv-notice">No investigation visits scheduled yet.</div>;
  }

  const handleCheckIn = (visitId: string) => {
    if (!user) return;
    setCheckingId(visitId);

    const finalize = (coords: {
      latitude: number | null;
      longitude: number | null;
      locationAccuracy: number | null;
      locationStatus: InvestigationVisit['locationStatus'];
    }) => {
      try {
        const otp = performVisitCheckIn({ user, visitId, ...coords });
        showToast('Check-In Recorded', `Simulated visit OTP generated (${otp}).`, 'success');
        refreshState();
      } catch (err) {
        showToast('Check-In Failed', err instanceof Error ? err.message : 'Unable to check in', 'error');
      } finally {
        setCheckingId(null);
      }
    };

    if (!navigator.geolocation) {
      finalize({ latitude: null, longitude: null, locationAccuracy: null, locationStatus: 'UNAVAILABLE' });
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) =>
        finalize({
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
          locationAccuracy: pos.coords.accuracy,
          locationStatus: 'CAPTURED'
        }),
      (err) =>
        finalize({
          latitude: null,
          longitude: null,
          locationAccuracy: null,
          locationStatus: err.code === err.PERMISSION_DENIED ? 'PERMISSION_DENIED' : 'UNAVAILABLE'
        }),
      { enableHighAccuracy: true, timeout: 7000 }
    );
  };

  const handleVerifyOtp = (visitId: string) => {
    if (!user) return;
    try {
      verifyVisitOtp({ user, visitId, code: otpInputs[visitId] || '' });
      showToast('Visit Verified', 'Simulated OTP confirmed and timeline updated.', 'success');
      refreshState();
    } catch (err) {
      showToast('OTP Verification Failed', err instanceof Error ? err.message : 'Invalid OTP', 'error');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
      {visits.map((visit) => {
        const linkedCase = state.cases.find((c) => c.id === visit.caseId);
        return (
          <div key={visit.id} className="tv-sheet" style={{ padding: '1rem 1.15rem' }}>
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '0.5rem',
                marginBottom: '0.55rem'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                <ReferencePill reference={visit.visitReferenceId} />
                {linkedCase && (
                  <span className="mono" style={{ fontSize: '0.78rem', color: 'var(--secondary-text)' }}>
                    {linkedCase.caseReferenceId}
                  </span>
                )}
                <strong style={{ color: 'var(--ink-navy)' }}>{visit.purpose}</strong>
              </div>
              <StatusStamp status={visit.status} />
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit,minmax(190px,1fr))',
                gap: '0.5rem',
                fontSize: '0.82rem',
                color: 'var(--secondary-text)',
                marginBottom: '0.75rem'
              }}
            >
              <div>
                Scheduled: <span className="mono">{formatDateTime(visit.scheduledAt)}</span>
              </div>
              {visit.checkInAt && (
                <div>
                  Check-In: <span className="mono">{formatDateTime(visit.checkInAt)}</span>
                </div>
              )}
              {mode === 'OFFICER' && visit.latitude != null && visit.longitude != null ? (
                <div>
                  GPS ({visit.locationStatus}):{' '}
                  <span className="mono">
                    {visit.latitude.toFixed(5)}, {visit.longitude.toFixed(5)}
                    {visit.locationAccuracy ? ` (±${Math.round(visit.locationAccuracy)}m)` : ''}
                  </span>
                </div>
              ) : (
                <div>
                  Location Status: <span className="mono">{visit.locationStatus}</span>
                </div>
              )}
              <div>
                Method: <span className="mono">{visit.verificationMethod}</span>
              </div>
            </div>

            {visit.status === 'OTP_PENDING' && visit.demoOtp && (
              <div className="tv-notice tv-notice-amber" style={{ marginBottom: '0.75rem' }}>
                <strong>Simulated Visit OTP:</strong> Citizen confirmation code is{' '}
                <span className="mono" style={{ fontWeight: 700, fontSize: '1rem' }}>
                  {visit.demoOtp}
                </span>{' '}
                (simulated locally without SMS delivery; not real identity verification).
              </div>
            )}

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem', alignItems: 'center' }}>
              {mode === 'OFFICER' && (visit.status === 'SCHEDULED' || visit.status === 'FAILED') && (
                <button
                  type="button"
                  className="tv-btn tv-btn-primary tv-btn-sm"
                  disabled={checkingId === visit.id}
                  onClick={() => handleCheckIn(visit.id)}
                >
                  {checkingId === visit.id
                    ? 'Requesting location...'
                    : 'Check In (Request GPS + Generate Simulated OTP)'}
                </button>
              )}

              {visit.status === 'OTP_PENDING' && (
                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
                  <input
                    type="text"
                    maxLength={6}
                    className="tv-input mono"
                    style={{ width: 150 }}
                    placeholder="6-digit OTP"
                    value={otpInputs[visit.id] || ''}
                    onChange={(e) => setOtpInputs((prev) => ({ ...prev, [visit.id]: e.target.value }))}
                  />
                  <button
                    type="button"
                    className="tv-btn tv-btn-primary tv-btn-sm"
                    onClick={() => handleVerifyOtp(visit.id)}
                  >
                    Verify Simulated OTP
                  </button>
                </div>
              )}

              {visit.status === 'VERIFIED' && (
                <span
                  style={{
                    color: 'var(--success)',
                    fontSize: '0.84rem',
                    fontWeight: 600,
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 4
                  }}
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                  Visit confirmed (Simulated OTP &amp; timestamp)
                </span>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};
