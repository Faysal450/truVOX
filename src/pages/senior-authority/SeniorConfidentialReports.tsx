import React, { useState } from 'react';
import { ReferencePill, StatusStamp } from '../../components/common/StatusBadges';
import { useApp } from '../../context/AppContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { SeniorAuthorityLayout } from '../../layouts/SeniorAuthorityLayout';
import { canReviewConfidential } from '../../services/authService';
import { formatDate, formatDateTime } from '../../services/featureService';
import {
  appendAudit,
  generateId,
  getUserById,
  pushNotification,
  updateState
} from '../../services/storage';
import type { ConfidentialReport } from '../../types/truvox';

export const SeniorConfidentialReports: React.FC = () => {
  const { user, state, refreshState, showToast } = useApp();
  useDocumentTitle('Confidential Oversight Queue — truVOX');

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [statusAfter, setStatusAfter] = useState<ConfidentialReport['status']>('UNDER_REVIEW');
  const [actionType, setActionType] = useState('');
  const [internalNotes, setInternalNotes] = useState('');

  if (!user) return null;

  if (!canReviewConfidential(user)) {
    return (
      <SeniorAuthorityLayout>
        <div className="tv-notice tv-notice-danger">
          Access Restricted: You do not hold permission to review confidential reports.
        </div>
      </SeniorAuthorityLayout>
    );
  }

  const items = [...state.confidentialReports].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
  const detail = selectedId ? items.find((r) => r.id === selectedId) || null : null;
  const reporter = detail ? getUserById(state, detail.reporterId) : null;

  const handleOpenReport = (rep: ConfidentialReport) => {
    setSelectedId(rep.id);
    setStatusAfter(rep.status);
    updateState((s) =>
      appendAudit(s, {
        actor: user,
        action: 'CONFIDENTIAL_REPORT_ACCESSED',
        entityType: 'ConfidentialComplaint',
        entityId: rep.id,
        entityReference: rep.referenceId
      })
    );
    refreshState();
  };

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedId) return;
    updateState((s) => {
      const target = s.confidentialReports.find((r) => r.id === selectedId);
      if (!target) return;
      target.status = statusAfter;
      target.assignedReviewerId = user.id;
      target.updatedAt = new Date().toISOString();
      target.reviews = target.reviews || [];
      target.reviews.unshift({
        id: generateId('crev'),
        reviewerId: user.id,
        actionType: actionType.trim(),
        internalNotes: internalNotes.trim(),
        statusAfter,
        createdAt: new Date().toISOString()
      });
      pushNotification(s, {
        recipientId: target.reporterId,
        title: `Confidential Report Update (${target.referenceId})`,
        message: `Status updated to ${statusAfter.replace(/_/g, ' ')}.`,
        category: 'CONFIDENTIAL_REPORT',
        relatedType: 'CONFIDENTIAL_REPORT',
        relatedId: target.id,
        relatedReference: target.referenceId
      });
      appendAudit(s, {
        actor: user,
        action: 'CONFIDENTIAL_REPORT_REVIEWED',
        entityType: 'ConfidentialComplaint',
        entityId: target.id,
        entityReference: target.referenceId,
        metadata: { statusAfter, actionType: actionType.trim() }
      });
    });
    setActionType('');
    setInternalNotes('');
    showToast('Confidential Review Recorded', 'Access & status change logged.', 'success');
    refreshState();
  };

  return (
    <SeniorAuthorityLayout>
      <div className="tv-page-header">
        <div>
          <h1 style={{ fontSize: '1.5rem', marginBottom: '0.2rem' }}>
            Restricted Confidential Reports Oversight
          </h1>
          <p style={{ margin: 0, color: 'var(--secondary-text)', fontSize: '0.9rem' }}>
            Accessible strictly to authorized Senior Authority oversight roles. Every access and review action is audit-logged.
          </p>
        </div>
      </div>

      <div className="tv-notice tv-notice-warning" style={{ marginBottom: '1rem' }}>
        <strong>Confidentiality Boundary:</strong> Confidential submissions are excluded from regular police officer queues and System Administrator views. Confidential handling does not imply anonymity.
      </div>

      {items.length === 0 ? (
        <div className="tv-sheet tv-empty-state">
          <h4 style={{ color: 'var(--ink-navy)' }}>No confidential reports on file.</h4>
          <p style={{ margin: 0, fontSize: '0.9rem' }}>
            Citizen confidential submissions will appear here when logged.
          </p>
        </div>
      ) : (
        <div className="tv-split-grid">
          <div className="tv-table-wrap">
            <table className="tv-table">
              <thead>
                <tr>
                  <th>Reference</th>
                  <th>Category</th>
                  <th>Status</th>
                  <th>Submitted</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {items.map((r) => (
                  <tr key={r.id}>
                    <td>
                      <ReferencePill reference={r.referenceId} />
                    </td>
                    <td>{r.category}</td>
                    <td>
                      <StatusStamp status={r.status} />
                    </td>
                    <td className="mono" style={{ fontSize: '0.77rem' }}>
                      {formatDate(r.createdAt)}
                    </td>
                    <td>
                      <button
                        type="button"
                        className="tv-btn tv-btn-secondary tv-btn-sm"
                        onClick={() => handleOpenReport(r)}
                      >
                        Open
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {detail && (
            <div className="tv-sheet-padded">
              <div style={{ marginBottom: '0.65rem' }}>
                <ReferencePill reference={detail.referenceId} copyable />
              </div>
              <div style={{ fontSize: '0.84rem', color: 'var(--secondary-text)', marginBottom: '0.5rem' }}>
                <strong>Reporter:</strong> {reporter?.fullName || 'Citizen'} ({reporter?.mobile || '—'})
              </div>
              <p
                style={{
                  whiteSpace: 'pre-wrap',
                  fontSize: '0.9rem',
                  background: '#FAF9F6',
                  padding: '0.75rem',
                  border: 'var(--border-hairline)',
                  borderRadius: 'var(--radius-sm)'
                }}
              >
                {detail.description}
              </p>

              <hr className="tv-divider" />
              <form onSubmit={handleReviewSubmit}>
                <h2 style={{ fontSize: '1.02rem', marginBottom: '0.65rem' }}>Record Confidential Review Action</h2>
                <div className="tv-grid-2">
                  <div className="tv-field">
                    <label className="tv-label" htmlFor="sc-status">
                      New Status <span className="tv-required">*</span>
                    </label>
                    <select
                      id="sc-status"
                      className="tv-select"
                      value={statusAfter}
                      onChange={(e) => setStatusAfter(e.target.value as ConfidentialReport['status'])}
                    >
                      <option value="SUBMITTED">Submitted</option>
                      <option value="UNDER_REVIEW">Under Review</option>
                      <option value="ACTION_INITIATED">Action Initiated</option>
                      <option value="CLOSED">Closed</option>
                    </select>
                  </div>
                  <div className="tv-field">
                    <label className="tv-label" htmlFor="sc-action">
                      Action Type <span className="tv-required">*</span>
                    </label>
                    <input
                      id="sc-action"
                      required
                      className="tv-input"
                      placeholder="e.g. Supervisory Inquiry Initiated"
                      value={actionType}
                      onChange={(e) => setActionType(e.target.value)}
                    />
                  </div>
                </div>
                <div className="tv-field">
                  <label className="tv-label" htmlFor="sc-notes">
                    Internal Review Notes <span className="tv-required">*</span>
                  </label>
                  <textarea
                    id="sc-notes"
                    required
                    minLength={5}
                    className="tv-textarea"
                    placeholder="Document supervisory review steps and findings..."
                    value={internalNotes}
                    onChange={(e) => setInternalNotes(e.target.value)}
                  />
                </div>
                <button type="submit" className="tv-btn tv-btn-primary btn-sm tv-btn-sm">
                  Save Confidential Review
                </button>
              </form>

              <hr className="tv-divider" />
              <h3 style={{ fontSize: '0.98rem', marginBottom: '0.5rem' }}>Review History</h3>
              <div>
                {detail.reviews.map((rev) => (
                  <div key={rev.id} style={{ fontSize: '0.82rem', padding: '0.45rem 0', borderBottom: '1px solid #ECEFEA' }}>
                    <div>
                      <strong>{rev.actionType}</strong> → {rev.statusAfter}
                    </div>
                    <div>{rev.internalNotes}</div>
                    <div className="mono" style={{ fontSize: '0.73rem', color: 'var(--secondary-text)' }}>
                      {getUserById(state, rev.reviewerId)?.fullName || 'Reviewer'} · {formatDateTime(rev.createdAt)}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </SeniorAuthorityLayout>
  );
};
