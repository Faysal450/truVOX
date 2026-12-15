import React, { useState } from 'react';
import { ReferencePill, StatusStamp } from '../../components/common/StatusBadges';
import { TimelineList } from '../../components/common/TimelineList';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { PublicLayout } from '../../layouts/PublicLayout';
import {
  formatDateTime,
  type PublicTrackResult,
  trackPublicComplaintByReference
} from '../../services/featureService';

export const TrackComplaintPage: React.FC = () => {
  useDocumentTitle('Track Complaint — truVOX');

  const [query, setQuery] = useState('TRV-2026-000001');
  const [errorMsg, setErrorMsg] = useState('');
  const [result, setResult] = useState<PublicTrackResult | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const val = query.trim();
    setErrorMsg('');
    if (!val) {
      setResult(null);
      setErrorMsg('Enter a complaint reference ID (e.g., TRV-2026-000001).');
      return;
    }
    const found = trackPublicComplaintByReference(val);
    if (!found) {
      setResult(null);
      setErrorMsg(`No complaint found with reference ID "${val}".`);
      return;
    }
    setResult(found);
  };

  return (
    <PublicLayout>
      <div className="tv-container" style={{ paddingTop: '2rem', paddingBottom: '2rem', maxWidth: 840 }}>
        <h1 style={{ fontSize: '1.75rem', marginBottom: '0.4rem' }}>Track a Complaint Reference</h1>
        <p style={{ color: 'var(--secondary-text)', marginBottom: '1.25rem' }}>
          Enter your complaint reference ID (e.g. <span className="mono">TRV-2026-000001</span>) to view its current status and authorized citizen-visible timeline updates. Personal details, evidence files, and internal investigation notes are never exposed publicly.
        </p>

        <form
          onSubmit={handleSubmit}
          className="tv-sheet-padded"
          style={{ display: 'flex', flexWrap: 'wrap', gap: '0.65rem', marginBottom: '1.5rem' }}
        >
          <input
            type="text"
            className="tv-input mono"
            style={{ flex: 1, minWidth: 220 }}
            placeholder="e.g. TRV-2026-000001"
            aria-label="Complaint reference ID"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button type="submit" className="tv-btn tv-btn-primary">
            Look Up Reference
          </button>
        </form>

        {errorMsg && (
          <div className="tv-notice tv-notice-danger" role="alert">
            {errorMsg}
          </div>
        )}

        {result && (
          <div className="tv-sheet-padded">
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flexWrap: 'wrap' }}>
                <ReferencePill reference={result.referenceId} copyable />
                <StatusStamp status={result.status} />
              </div>
              <span className="mono" style={{ fontSize: '0.78rem', color: 'var(--secondary-text)' }}>
                Updated: {formatDateTime(result.updatedAt)}
              </span>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit,minmax(180px,1fr))',
                gap: '0.85rem',
                fontSize: '0.86rem',
                padding: '0.85rem',
                background: '#FAF9F6',
                borderRadius: 'var(--radius-sm)',
                border: 'var(--border-hairline)',
                marginBottom: '1.25rem'
              }}
            >
              <div>
                <div style={{ color: 'var(--secondary-text)', fontSize: '0.76rem' }}>Submission Type</div>
                <strong>{result.complaintType.replace(/_/g, ' ')}</strong>
              </div>
              <div>
                <div style={{ color: 'var(--secondary-text)', fontSize: '0.76rem' }}>Category</div>
                <strong>{result.category}</strong>
              </div>
              <div>
                <div style={{ color: 'var(--secondary-text)', fontSize: '0.76rem' }}>District / Station</div>
                <strong>{result.station ? result.station.name : result.incidentDistrict}</strong>
              </div>
              {result.gdReference && (
                <div>
                  <div style={{ color: 'var(--secondary-text)', fontSize: '0.76rem' }}>Official GD Reference</div>
                  <span className="mono" style={{ fontWeight: 600, color: 'var(--success)' }}>
                    {result.gdReference}
                  </span>
                </div>
              )}
              {result.linkedCaseReference && (
                <div>
                  <div style={{ color: 'var(--secondary-text)', fontSize: '0.76rem' }}>Linked Case</div>
                  <span className="mono" style={{ fontWeight: 600 }}>
                    {result.linkedCaseReference}
                  </span>
                </div>
              )}
            </div>

            {result.statusReason && (
              <div className="tv-notice" style={{ marginBottom: '1.25rem' }}>
                <strong>Status Explanation:</strong> {result.statusReason}
              </div>
            )}

            <h2 style={{ fontSize: '1.08rem', marginBottom: '0.85rem' }}>Citizen-Visible Timeline</h2>
            <TimelineList events={result.timeline} viewerRole="PUBLIC" />
          </div>
        )}
      </div>
    </PublicLayout>
  );
};
