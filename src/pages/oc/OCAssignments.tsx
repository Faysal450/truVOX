import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ReferencePill, StatusStamp } from '../../components/common/StatusBadges';
import { Modal } from '../../components/modals/Modal';
import { useApp } from '../../context/AppContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { OCLayout } from '../../layouts/OCLayout';
import { assignCaseOfficer, listAuthorizedCases } from '../../services/featureService';
import type { EnrichedCase } from '../../types/truvox';

export const OCAssignments: React.FC = () => {
  const { user, state, refreshState, showToast } = useApp();
  useDocumentTitle('Officer Case Assignment — truVOX');

  const [selectedCase, setSelectedCase] = useState<EnrichedCase | null>(null);
  const [officerId, setOfficerId] = useState('');
  const [reason, setReason] = useState('');

  if (!user) return null;

  const cases = listAuthorizedCases(user);
  const officers = state.users.filter(
    (u) =>
      u.isActive &&
      u.roles.includes('POLICE_OFFICER') &&
      (!user.stationId || !u.stationId || u.stationId === user.stationId)
  );

  const openModal = (c: EnrichedCase) => {
    setSelectedCase(c);
    setOfficerId(c.assignedOfficerId || '');
    setReason('');
  };

  const handleAssign = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCase) return;
    try {
      assignCaseOfficer({ user, caseId: selectedCase.id, officerId, reason });
      setSelectedCase(null);
      setReason('');
      showToast('Case Assigned', 'Officer assignment recorded.', 'success');
      refreshState();
    } catch (err) {
      showToast('Assignment Failed', err instanceof Error ? err.message : 'Unable to assign', 'error');
    }
  };

  return (
    <OCLayout>
      <div className="tv-page-header">
        <div>
          <h1 style={{ fontSize: '1.5rem', marginBottom: '0.2rem' }}>Officer Assignment &amp; Workload Desk</h1>
          <p style={{ margin: 0, color: 'var(--secondary-text)', fontSize: '0.9rem' }}>
            Assign or reassign station investigating officers based on current active caseload.
          </p>
        </div>
      </div>

      <div className="tv-table-wrap">
        <table className="tv-table">
          <thead>
            <tr>
              <th>Case Reference</th>
              <th>Case Title</th>
              <th>Status</th>
              <th>Current Investigating Officer</th>
              <th>Assignment Action</th>
            </tr>
          </thead>
          <tbody>
            {cases.map((c) => (
              <tr key={c.id}>
                <td>
                  <ReferencePill reference={c.caseReferenceId} />
                </td>
                <td>
                  <Link to={`/oc/case/${c.id}`} style={{ fontWeight: 600 }}>
                    {c.title}
                  </Link>
                </td>
                <td>
                  <StatusStamp status={c.status} />
                </td>
                <td>
                  {c.assignedOfficer ? (
                    c.assignedOfficer.fullName
                  ) : (
                    <span style={{ color: 'var(--amber)', fontWeight: 600 }}>Unassigned</span>
                  )}
                </td>
                <td>
                  <button
                    type="button"
                    className="tv-btn tv-btn-secondary tv-btn-sm"
                    onClick={() => openModal(c)}
                  >
                    {c.assignedOfficer ? 'Reassign' : 'Assign'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal
        open={Boolean(selectedCase)}
        title={`Assign Case ${selectedCase?.caseReferenceId || ''}`}
        onClose={() => setSelectedCase(null)}
        ariaLabel="Assign Investigating Officer"
      >
        <form onSubmit={handleAssign}>
          <div className="tv-field">
            <label className="tv-label" htmlFor="oca-off">
              Investigating Officer <span className="tv-required">*</span>
            </label>
            <select
              id="oca-off"
              required
              className="tv-select"
              value={officerId}
              onChange={(e) => setOfficerId(e.target.value)}
            >
              <option value="">-- Select Officer --</option>
              {officers.map((o) => {
                const count = state.cases.filter(
                  (cs) => cs.assignedOfficerId === o.id && cs.status !== 'CLOSED'
                ).length;
                return (
                  <option key={o.id} value={o.id}>
                    {o.fullName} ({o.badgeNumber || 'Staff'}) — {count} active
                  </option>
                );
              })}
            </select>
          </div>
          <div className="tv-field">
            <label className="tv-label" htmlFor="oca-reason">
              Assignment / Reassignment Note
            </label>
            <input
              id="oca-reason"
              className="tv-input"
              placeholder="Optional workload distribution or supervisory note"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            />
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
            <button type="button" className="tv-btn tv-btn-secondary" onClick={() => setSelectedCase(null)}>
              Cancel
            </button>
            <button type="submit" className="tv-btn tv-btn-primary">
              Confirm Assignment
            </button>
          </div>
        </form>
      </Modal>
    </OCLayout>
  );
};
