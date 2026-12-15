import React from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import {
  formatDateTime,
  listAuthorizedCases,
  listAuthorizedComplaints
} from '../../services/featureService';
import { getUserById } from '../../services/storage';

interface PoliceOcDashboardViewProps {
  mode: 'police' | 'oc';
}

export const PoliceOcDashboardView: React.FC<PoliceOcDashboardViewProps> = ({ mode }) => {
  const { user, state, t } = useApp();
  if (!user) return null;

  const complaints = listAuthorizedComplaints(user);
  const cases = listAuthorizedCases(user);
  const caseIds = new Set(cases.map((c) => c.id));
  const compIds = new Set(complaints.map((c) => c.id));
  const scopedEvidence = state.evidence.filter(
    (e) => (e.caseId && caseIds.has(e.caseId)) || (e.complaintId && compIds.has(e.complaintId))
  );

  const awaitingCount = complaints.filter((c) =>
    ['SUBMITTED', 'UNDER_REVIEW', 'ADDITIONAL_INFORMATION_REQUIRED'].includes(c.status)
  ).length;
  const assignedCount =
    mode === 'oc'
      ? cases.length
      : cases.filter((c) => c.assignedOfficerId === user.id && c.status !== 'CLOSED').length;
  const activeCount = cases.filter((c) => c.status !== 'CLOSED').length;
  const overdueCount = cases.filter(
    (c) => c.deadline && ['OVERDUE', 'ESCALATED'].includes(c.deadline.escalationStatus)
  ).length;

  const recent = state.events
    .filter((ev) => (ev.caseId && caseIds.has(ev.caseId)) || (ev.complaintId && compIds.has(ev.complaintId)))
    .sort((a, b) => new Date(b.occurredAt).getTime() - new Date(a.occurredAt).getTime())
    .slice(0, 8);

  const basePath = mode === 'oc' ? '/oc' : '/police';

  return (
    <>
      <div className="tv-page-header">
        <div>
          <h1 style={{ fontSize: '1.55rem', marginBottom: '0.2rem' }}>
            {mode === 'oc' ? 'Officer in Charge Station Supervision' : 'Investigating Officer Workspace'}
          </h1>
          <p style={{ margin: 0, color: 'var(--secondary-text)', fontSize: '0.9rem' }}>
            {mode === 'oc'
              ? 'Supervise station complaints, assign investigating officers, monitor SLA escalations, and review station reports.'
              : 'Operational intake queue, active case files, evidence verification, and deadline alerts.'}
          </p>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          {mode === 'oc' ? (
            <>
              <Link to="/oc/assignments" className="tv-btn tv-btn-primary tv-btn-sm">
                {t('caseAssignment', 'Case Assignment')}
              </Link>
              <Link to="/oc/complaints" className="tv-btn tv-btn-secondary tv-btn-sm">
                {t('complaints', 'Complaints')}
              </Link>
              <Link to="/oc/escalations" className="tv-btn tv-btn-secondary tv-btn-sm">
                {t('overdueEscalations', 'Overdue & Escalations')}
              </Link>
              <Link to="/oc/reports" className="tv-btn tv-btn-secondary tv-btn-sm">
                {t('reports', 'Reports')}
              </Link>
            </>
          ) : (
            <>
              <Link to="/police/complaints" className="tv-btn tv-btn-primary tv-btn-sm">
                {t('complaintInbox', 'Complaint Inbox')}
              </Link>
              <Link to="/police/cases" className="tv-btn tv-btn-secondary tv-btn-sm">
                {t('myCases', 'My Cases')}
              </Link>
              <Link to="/police/evidence" className="tv-btn tv-btn-secondary tv-btn-sm">
                {t('evidence', 'Evidence Vault')}
              </Link>
              <Link to="/police/visits" className="tv-btn tv-btn-secondary tv-btn-sm">
                {t('investigationVisits', 'Investigation Visits')}
              </Link>
            </>
          )}
        </div>
      </div>

      <div className="tv-metric-strip">
        <div className="tv-metric-cell">
          <div className="tv-metric-label">Awaiting Review</div>
          <div className="tv-metric-value" style={{ color: 'var(--amber)' }}>
            {awaitingCount}
          </div>
        </div>
        <div className="tv-metric-cell">
          <div className="tv-metric-label">{mode === 'oc' ? 'Station Cases' : 'Assigned to Me'}</div>
          <div className="tv-metric-value">{assignedCount}</div>
        </div>
        <div className="tv-metric-cell">
          <div className="tv-metric-label">Active Cases</div>
          <div className="tv-metric-value" style={{ color: 'var(--deep-teal)' }}>
            {activeCount}
          </div>
        </div>
        <div className="tv-metric-cell">
          <div className="tv-metric-label">Overdue / Escalated</div>
          <div className="tv-metric-value" style={{ color: 'var(--danger)' }}>
            {overdueCount}
          </div>
        </div>
        <div className="tv-metric-cell">
          <div className="tv-metric-label">{mode === 'oc' ? 'Evidence Files' : 'Scoped Evidence'}</div>
          <div className="tv-metric-value">{scopedEvidence.length}</div>
        </div>
      </div>

      <div className="tv-sheet-padded">
        <h2 style={{ fontSize: '1.1rem', marginBottom: '0.85rem' }}>Recent Station &amp; Case Activity</h2>
        <div className="tv-table-wrap">
          <table className="tv-table">
            <thead>
              <tr>
                <th>Time</th>
                <th>Reference</th>
                <th>Update</th>
                <th>Actor</th>
              </tr>
            </thead>
            <tbody>
              {recent.length === 0 ? (
                <tr>
                  <td colSpan={4} style={{ textAlign: 'center', color: 'var(--secondary-text)' }}>
                    No recent activity recorded.
                  </td>
                </tr>
              ) : (
                recent.map((ev) => {
                  const cs = ev.caseId ? state.cases.find((c) => c.id === ev.caseId) : null;
                  const comp = ev.complaintId ? state.complaints.find((c) => c.id === ev.complaintId) : null;
                  const actor = getUserById(state, ev.actorId);
                  return (
                    <tr key={ev.id}>
                      <td className="mono" style={{ fontSize: '0.78rem', whiteSpace: 'nowrap' }}>
                        {formatDateTime(ev.occurredAt)}
                      </td>
                      <td className="mono" style={{ fontSize: '0.82rem' }}>
                        {cs ? (
                          <Link to={`${basePath}/case/${cs.id}`}>{cs.caseReferenceId}</Link>
                        ) : comp ? (
                          <Link to={`${basePath}/complaint-review/${comp.id}`}>{comp.referenceId}</Link>
                        ) : (
                          '—'
                        )}
                      </td>
                      <td>
                        <strong>{ev.title}</strong>
                        <div style={{ fontSize: '0.8rem', color: 'var(--secondary-text)' }}>{ev.description}</div>
                      </td>
                      <td style={{ fontSize: '0.82rem' }}>{actor?.fullName || 'System'}</td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
};
