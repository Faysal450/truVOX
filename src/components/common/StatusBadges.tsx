import React from 'react';
import { useApp } from '../../context/AppContext';
import { formatDate } from '../../services/featureService';

const STATUS_STYLES: Record<string, { color: string; bg: string; border: string }> = {
  SUBMITTED: { color: '#142A32', bg: '#E5E9E8', border: '#C7D1CE' },
  RECEIVED: { color: '#142A32', bg: '#E5E9E8', border: '#C7D1CE' },
  UNDER_REVIEW: { color: '#946127', bg: '#FAF3EA', border: '#E4C8A5' },
  ADDITIONAL_INFORMATION_REQUIRED: { color: '#946127', bg: '#FAF3EA', border: '#E4C8A5' },
  ACCEPTED_FOR_PROCESSING: { color: '#1E5962', bg: '#ECF4F4', border: '#BDD7D9' },
  OPEN: { color: '#1E5962', bg: '#ECF4F4', border: '#BDD7D9' },
  ASSIGNED: { color: '#1E5962', bg: '#ECF4F4', border: '#BDD7D9' },
  IN_PROGRESS: { color: '#1E5962', bg: '#ECF4F4', border: '#BDD7D9' },
  INVESTIGATING: { color: '#1E5962', bg: '#ECF4F4', border: '#BDD7D9' },
  REPORT_SUBMITTED: { color: '#276049', bg: '#EDF5F1', border: '#B9DACB' },
  ACTION_RECORDED: { color: '#276049', bg: '#EDF5F1', border: '#B9DACB' },
  ACTION_INITIATED: { color: '#1E5962', bg: '#ECF4F4', border: '#BDD7D9' },
  CLOSED: { color: '#276049', bg: '#EDF5F1', border: '#B9DACB' },
  VERIFIED: { color: '#276049', bg: '#EDF5F1', border: '#B9DACB' },
  REGISTERED: { color: '#276049', bg: '#EDF5F1', border: '#B9DACB' },
  ACTIVE: { color: '#276049', bg: '#EDF5F1', border: '#B9DACB' },
  MATCH: { color: '#276049', bg: '#EDF5F1', border: '#B9DACB' },
  ACKNOWLEDGED: { color: '#1E5962', bg: '#ECF4F4', border: '#BDD7D9' },
  RESOLVED: { color: '#276049', bg: '#EDF5F1', border: '#B9DACB' },
  SCHEDULED: { color: '#1E5962', bg: '#ECF4F4', border: '#BDD7D9' },
  OTP_PENDING: { color: '#946127', bg: '#FAF3EA', border: '#E4C8A5' },
  REJECTED: { color: '#A94F49', bg: '#F9EFEF', border: '#E3BEBC' },
  FAILED: { color: '#A94F49', bg: '#F9EFEF', border: '#E3BEBC' },
  MISMATCH: { color: '#A94F49', bg: '#F9EFEF', border: '#E3BEBC' },
  CANCELLED: { color: '#69777B', bg: '#F1F3F2', border: '#D8DEDA' },
  DRAFT: { color: '#69777B', bg: '#F1F3F2', border: '#D8DEDA' },
  AMENDED: { color: '#946127', bg: '#FAF3EA', border: '#E4C8A5' }
};

export const StatusStamp: React.FC<{ status: string }> = ({ status }) => {
  const st = STATUS_STYLES[status] || {
    color: 'var(--ink-navy)',
    bg: 'var(--soft-slate)',
    border: 'var(--border)'
  };
  const label = String(status || '').replace(/_/g, ' ');
  return (
    <span
      className="tv-status-stamp"
      style={{
        color: st.color,
        backgroundColor: st.bg,
        border: `1px solid ${st.border}`
      }}
    >
      {label}
    </span>
  );
};

export const ReferencePill: React.FC<{
  reference: string | null | undefined;
  copyable?: boolean;
  size?: 'sm' | 'md';
}> = ({ reference, copyable = false, size = 'sm' }) => {
  const { showToast } = useApp();
  const safeRef = reference || '—';

  const handleCopy = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!reference) return;
    try {
      await navigator.clipboard.writeText(reference);
      showToast('Copied', `Copied ${reference}`, 'success');
    } catch {
      showToast('Reference', reference, 'info');
    }
  };

  return (
    <span className={`tv-ref-pill${size === 'md' ? ' md' : ''}`}>
      {safeRef}
      {copyable && reference && (
        <button
          type="button"
          className="tv-copy-btn"
          onClick={handleCopy}
          title="Copy reference"
          aria-label={`Copy reference ${safeRef}`}
        >
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <rect x="9" y="9" width="13" height="13" rx="2" />
            <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
          </svg>
        </button>
      )}
    </span>
  );
};

export const SlaBadge: React.FC<{ status: string; deadlineDate?: string | null }> = ({
  status,
  deadlineDate
}) => {
  const map: Record<string, { color: string; bg: string }> = {
    ON_TRACK: { color: 'var(--success)', bg: 'var(--success-bg)' },
    RESOLVED: { color: 'var(--success)', bg: 'var(--success-bg)' },
    APPROACHING_DEADLINE: { color: '#946127', bg: 'var(--amber-bg)' },
    OVERDUE: { color: 'var(--danger)', bg: 'var(--danger-bg)' },
    ESCALATED: { color: 'var(--danger)', bg: 'var(--danger-bg)' }
  };
  const cfg = map[status] || map.ON_TRACK;
  const label = String(status || '').replace(/_/g, ' ');
  return (
    <span
      className="tv-sla-badge"
      style={{
        color: cfg.color,
        backgroundColor: cfg.bg,
        border: '1px solid var(--border)'
      }}
    >
      {label}{' '}
      {deadlineDate && (
        <span className="mono" style={{ fontWeight: 500, opacity: 0.85 }}>
          ({formatDate(deadlineDate)})
        </span>
      )}
    </span>
  );
};

export const EvidenceIntegrityBadge: React.FC<{
  status: string;
  lastResult?: string | null;
}> = ({ status, lastResult }) => {
  if (lastResult === 'MISMATCH' || status === 'INTEGRITY_MISMATCH') {
    return (
      <span
        className="tv-evidence-badge"
        style={{ color: 'var(--danger)', background: 'var(--danger-bg)', border: '1px solid #E3BEBC' }}
      >
        MISMATCH DETECTED
      </span>
    );
  }
  if (lastResult === 'MATCH' || status === 'VERIFIED') {
    return (
      <span
        className="tv-evidence-badge"
        style={{ color: 'var(--success)', background: 'var(--success-bg)', border: '1px solid #B9DACB' }}
      >
        HASH MATCH
      </span>
    );
  }
  return (
    <span
      className="tv-evidence-badge"
      style={{ color: 'var(--secondary-text)', background: '#F2F4F3', border: '1px solid var(--border)' }}
    >
      HASH RECORDED
    </span>
  );
};
