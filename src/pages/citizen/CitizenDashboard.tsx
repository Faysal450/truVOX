import React from 'react';
import { Link } from 'react-router-dom';
import { ReferencePill, StatusStamp } from '../../components/common/StatusBadges';
import { useApp } from '../../context/AppContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { CitizenLayout } from '../../layouts/CitizenLayout';
import { formatDate, formatDateTime, listAuthorizedComplaints } from '../../services/featureService';

export const CitizenDashboard: React.FC = () => {
  const { user, state, unreadCount, t } = useApp();
  useDocumentTitle('Citizen Dashboard — truVOX');

  if (!user) return null;

  const mine = listAuthorizedComplaints(user);
  const recent = mine.slice(0, 5);
  const myCompIds = new Set(mine.map((c) => c.id));
  const myCaseIds = new Set(mine.map((c) => c.caseId).filter((id): id is string => Boolean(id)));
  const activity = state.events
    .filter(
      (ev) =>
        ev.visibility === 'CITIZEN_VISIBLE' &&
        ((ev.complaintId && myCompIds.has(ev.complaintId)) || (ev.caseId && myCaseIds.has(ev.caseId)))
    )
    .sort((a, b) => new Date(b.occurredAt).getTime() - new Date(a.occurredAt).getTime())
    .slice(0, 6);

  return (
    <CitizenLayout>
      <div className="tv-page-header">
        <div>
          <h1 style={{ fontSize: '1.55rem', marginBottom: '0.2rem' }}>{t('dashboard', 'Dashboard')}</h1>
          <p style={{ margin: 0, color: 'var(--secondary-text)', fontSize: '0.9rem' }}>
            Submit complaints or GD-related requests, compute SHA-256 evidence digests, and follow authorized progress.
          </p>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.55rem' }}>
          <Link to="/citizen/submit-complaint" className="tv-btn tv-btn-primary">
            {t('submitComplaint', 'Submit Complaint')}
          </Link>
          <Link to="/citizen/confidential-reports" className="tv-btn tv-btn-secondary">
            {t('confidentialReports', 'Confidential Reports')}
          </Link>
          <Link to="/track" className="tv-btn tv-btn-secondary">
            Track Reference
          </Link>
        </div>
      </div>

      {/* Summary Metric Strip */}
      <div className="tv-metric-strip">
        <div className="tv-metric-cell">
          <div className="tv-metric-label">{t('totalSubmitted')}</div>
          <div className="tv-metric-value">{mine.length}</div>
        </div>
        <div className="tv-metric-cell">
          <div className="tv-metric-label">{t('underReview')}</div>
          <div className="tv-metric-value" style={{ color: 'var(--amber)' }}>
            {mine.filter((c) => ['SUBMITTED', 'UNDER_REVIEW', 'ADDITIONAL_INFORMATION_REQUIRED'].includes(c.status)).length}
          </div>
        </div>
        <div className="tv-metric-cell">
          <div className="tv-metric-label">{t('inProgress')}</div>
          <div className="tv-metric-value" style={{ color: 'var(--deep-teal)' }}>
            {mine.filter((c) => ['ACCEPTED_FOR_PROCESSING', 'ASSIGNED', 'IN_PROGRESS'].includes(c.status)).length}
          </div>
        </div>
        <div className="tv-metric-cell">
          <div className="tv-metric-label">{t('resolvedClosed')}</div>
          <div className="tv-metric-value" style={{ color: 'var(--success)' }}>
            {mine.filter((c) => ['REPORT_SUBMITTED', 'CLOSED'].includes(c.status)).length}
          </div>
        </div>
        <div className="tv-metric-cell">
          <div className="tv-metric-label">{t('unreadNotices')}</div>
          <div className="tv-metric-value">{unreadCount}</div>
        </div>
      </div>

      <div className="tv-split-grid">
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.65rem' }}>
            <h2 style={{ fontSize: '1.1rem', margin: 0 }}>{t('recentSubmissions')}</h2>
            <Link to="/citizen/my-complaints" style={{ fontSize: '0.84rem', fontWeight: 600 }}>
              View all →
            </Link>
          </div>
          <div className="tv-table-wrap">
            <table className="tv-table">
              <thead>
                <tr>
                  <th>Reference</th>
                  <th>Subject</th>
                  <th>Status</th>
                  <th>Submitted</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {recent.length === 0 ? (
                  <tr>
                    <td colSpan={5} style={{ textAlign: 'center', color: 'var(--secondary-text)' }}>
                      No complaints submitted yet.
                    </td>
                  </tr>
                ) : (
                  recent.map((c) => (
                    <tr key={c.id}>
                      <td>
                        <ReferencePill reference={c.referenceId} />
                      </td>
                      <td>
                        <div style={{ fontWeight: 600, color: 'var(--ink-navy)' }}>{c.subject}</div>
                        <div style={{ fontSize: '0.76rem', color: 'var(--secondary-text)' }}>
                          {c.category} · {c.complaintType === 'GD_REQUEST' ? 'GD Request' : 'Complaint'}
                        </div>
                      </td>
                      <td>
                        <StatusStamp status={c.status} />
                      </td>
                      <td className="mono" style={{ fontSize: '0.78rem', whiteSpace: 'nowrap' }}>
                        {formatDate(c.createdAt)}
                      </td>
                      <td>
                        <Link to={`/citizen/complaint/${c.id}`} className="tv-btn tv-btn-secondary tv-btn-sm">
                          View
                        </Link>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div>
          <h2 style={{ fontSize: '1.1rem', marginBottom: '0.65rem' }}>{t('authorizedActivityUpdates')}</h2>
          <div className="tv-sheet-padded">
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              {activity.length === 0 ? (
                <li style={{ color: 'var(--secondary-text)', fontSize: '0.88rem' }}>
                  No public timeline updates recorded yet.
                </li>
              ) : (
                activity.map((ev) => {
                  const comp = state.complaints.find((c) => c.id === ev.complaintId);
                  const cs = state.cases.find((c) => c.id === ev.caseId);
                  const ref = comp?.referenceId || cs?.caseReferenceId || '';
                  return (
                    <li key={ev.id} style={{ borderBottom: '1px solid #ECEFEA', paddingBottom: '0.7rem' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem', marginBottom: 2 }}>
                        <strong style={{ fontSize: '0.87rem', color: 'var(--ink-navy)' }}>{ev.title}</strong>
                        {ref && (
                          <span className="mono" style={{ fontSize: '0.75rem', color: 'var(--deep-teal)' }}>
                            {ref}
                          </span>
                        )}
                      </div>
                      <p style={{ margin: '0 0 0.25rem 0', fontSize: '0.82rem', color: 'var(--body-text)' }}>
                        {ev.description}
                      </p>
                      <span className="mono" style={{ fontSize: '0.74rem', color: 'var(--secondary-text)' }}>
                        {formatDateTime(ev.occurredAt)}
                      </span>
                    </li>
                  );
                })
              )}
            </ul>
          </div>
        </div>
      </div>
    </CitizenLayout>
  );
};
