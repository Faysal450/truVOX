import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import {
  formatDateTime,
  listAuthorizedCases,
  runSlaMonitoringCycle
} from '../../services/featureService';
import { appendAudit, getUserById, updateState } from '../../services/storage';
import { ReferencePill, StatusStamp } from '../common/StatusBadges';

interface EscalationsViewProps {
  basePath: '/oc' | '/senior-authority';
  heading: string;
  subtitle: string;
  noticeText: string;
}

export const EscalationsView: React.FC<EscalationsViewProps> = ({
  basePath,
  heading,
  subtitle,
  noticeText
}) => {
  const { user, state, refreshState, showToast } = useApp();
  const [filter, setFilter] = useState('');

  if (!user) return null;

  const authCaseIds = new Set(listAuthorizedCases(user).map((c) => c.id));
  let items = state.escalationAlerts
    .filter((a) => authCaseIds.has(a.caseId))
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  if (filter) items = items.filter((a) => a.status === filter);

  const handleAcknowledge = (alertId: string) => {
    updateState((s) => {
      const item = s.escalationAlerts.find((x) => x.id === alertId);
      if (item) {
        item.status = 'ACKNOWLEDGED';
        item.acknowledgedById = user.id;
        item.acknowledgedAt = new Date().toISOString();
        appendAudit(s, {
          actor: user,
          action: 'ESCALATION_ACKNOWLEDGED',
          entityType: 'Case',
          entityId: item.caseId,
          entityReference: s.cases.find((c) => c.id === item.caseId)?.caseReferenceId || null
        });
      }
    });
    showToast('Escalation Acknowledged', 'Recorded in audit log.', 'success');
    refreshState();
  };

  const handleRunSla = () => {
    runSlaMonitoringCycle(user);
    showToast('SLA Cycle Run', 'Refreshed configured SLA deadline alerts.', 'info');
    refreshState();
  };

  return (
    <>
      <div className="tv-page-header">
        <div>
          <h1 style={{ fontSize: '1.5rem', marginBottom: '0.2rem' }}>{heading}</h1>
          <p style={{ margin: 0, color: 'var(--secondary-text)', fontSize: '0.9rem' }}>{subtitle}</p>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
          <select
            className="tv-select"
            style={{ width: 170 }}
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          >
            <option value="">All Alert States</option>
            <option value="OPEN">Open Alerts</option>
            <option value="ACKNOWLEDGED">Acknowledged</option>
            <option value="RESOLVED">Resolved</option>
          </select>
          <button type="button" className="tv-btn tv-btn-primary tv-btn-sm" onClick={handleRunSla}>
            Run SLA Check
          </button>
        </div>
      </div>

      <div className="tv-notice tv-notice-info" style={{ marginBottom: '1rem' }}>
        <strong>Configured Project Deadlines:</strong> {noticeText}
      </div>

      {items.length === 0 ? (
        <div className="tv-sheet tv-empty-state">
          <h4 style={{ color: 'var(--ink-navy)' }}>No escalation alerts match this filter.</h4>
          <p style={{ margin: 0, fontSize: '0.9rem' }}>
            Run the SLA Check or clear your status filter.
          </p>
        </div>
      ) : (
        <div className="tv-table-wrap">
          <table className="tv-table">
            <thead>
              <tr>
                <th>Case &amp; Officer</th>
                <th>Alert Type &amp; Target</th>
                <th>Message</th>
                <th>Status</th>
                <th>Created</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {items.map((a) => {
                const cs = state.cases.find((c) => c.id === a.caseId);
                const st = cs ? state.stations.find((s) => s.id === cs.stationId) : null;
                const off = cs?.assignedOfficerId ? getUserById(state, cs.assignedOfficerId) : null;
                return (
                  <tr key={a.id}>
                    <td>
                      <Link to={`${basePath}/case/${a.caseId}`}>
                        <ReferencePill reference={cs?.caseReferenceId || a.caseId} />
                      </Link>
                      <div style={{ fontSize: '0.78rem', color: 'var(--secondary-text)', marginTop: 2 }}>
                        {st?.name || ''} · {off?.fullName || 'Unassigned'}
                      </div>
                    </td>
                    <td className="mono" style={{ fontSize: '0.78rem' }}>
                      <strong>{a.alertType}</strong> · L{a.level}
                      <div style={{ color: 'var(--secondary-text)' }}>{a.targetRole}</div>
                    </td>
                    <td style={{ fontSize: '0.84rem', maxWidth: 340 }}>{a.message}</td>
                    <td>
                      <StatusStamp status={a.status} />
                    </td>
                    <td className="mono" style={{ fontSize: '0.77rem' }}>
                      {formatDateTime(a.createdAt)}
                    </td>
                    <td>
                      {a.status === 'OPEN' ? (
                        <button
                          type="button"
                          className="tv-btn tv-btn-primary tv-btn-sm"
                          onClick={() => handleAcknowledge(a.id)}
                        >
                          Acknowledge
                        </button>
                      ) : (
                        <span style={{ fontSize: '0.78rem', color: 'var(--secondary-text)' }}>Reviewed</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
};
