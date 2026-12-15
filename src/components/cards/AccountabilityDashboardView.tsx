import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { COMPLAINT_CATEGORIES } from '../../data/seedData';
import {
  listAuthorizedCases,
  listAuthorizedComplaints,
  runSlaMonitoringCycle
} from '../../services/featureService';
import { ReferencePill, SlaBadge, StatusStamp } from '../common/StatusBadges';

interface AccountabilityDashboardViewProps {
  mode: 'oc' | 'senior-authority';
  heading: string;
  subtitle: string;
  stationSummaryTitle: string;
}

export const AccountabilityDashboardView: React.FC<AccountabilityDashboardViewProps> = ({
  mode,
  heading,
  subtitle,
  stationSummaryTitle
}) => {
  const { user, state, refreshState, showToast } = useApp();
  const [stationFilter, setStationFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [officerFilter, setOfficerFilter] = useState('');
  const [levelFilter, setLevelFilter] = useState('');

  if (!user) return null;

  const basePath = mode === 'oc' ? '/oc' : '/senior-authority';

  const officerOptions = state.users.filter(
    (u) =>
      u.roles.includes('POLICE_OFFICER') &&
      (mode !== 'oc' || !user.stationId || u.stationId === user.stationId)
  );

  let cases = listAuthorizedCases(user);
  if (stationFilter) cases = cases.filter((c) => c.stationId === stationFilter);
  if (categoryFilter) cases = cases.filter((c) => c.category === categoryFilter);
  if (officerFilter) cases = cases.filter((c) => c.assignedOfficerId === officerFilter);
  if (levelFilter) cases = cases.filter((c) => String(c.deadline?.escalationLevel || 0) === levelFilter);

  let complaints = listAuthorizedComplaints(user);
  if (stationFilter) complaints = complaints.filter((c) => c.stationId === stationFilter);
  if (categoryFilter) complaints = complaints.filter((c) => c.category === categoryFilter);

  const caseIdSet = new Set(cases.map((c) => c.id));
  const compIdSet = new Set(complaints.map((c) => c.id));
  const mismatches = state.evidence.filter(
    (e) =>
      e.lastVerificationResult === 'MISMATCH' &&
      ((e.caseId && caseIdSet.has(e.caseId)) || (e.complaintId && compIdSet.has(e.complaintId)))
  ).length;

  const overdueList = cases.filter(
    (c) =>
      c.status !== 'CLOSED' &&
      c.deadline &&
      ['APPROACHING_DEADLINE', 'OVERDUE', 'ESCALATED'].includes(c.deadline.escalationStatus)
  );

  const statusCounts: Record<string, number> = {};
  cases.forEach((c) => {
    statusCounts[c.status] = (statusCounts[c.status] || 0) + 1;
  });
  const dist = Object.entries(statusCounts);
  const maxDist = Math.max(...dist.map(([, cnt]) => cnt), 1);

  const scopedOfficers = state.users.filter((u) => {
    if (!u.roles.includes('POLICE_OFFICER')) return false;
    if (mode === 'oc' && user.stationId && u.stationId !== user.stationId) return false;
    if (stationFilter && u.stationId !== stationFilter) return false;
    if (officerFilter && u.id !== officerFilter) return false;
    return true;
  });

  const scopedStations = state.stations.filter((s) => {
    if (mode === 'oc' && user.stationId && s.id !== user.stationId) return false;
    if (stationFilter && s.id !== stationFilter) return false;
    return true;
  });

  const handleRunSla = () => {
    const res = runSlaMonitoringCycle(user);
    showToast(
      'SLA Check Completed',
      `Checked ${res.checked} active cases (${res.remindersCreated} reminders, ${res.overdueCreated} overdue, ${res.escalationsCreated} escalations).`,
      'success'
    );
    refreshState();
  };

  return (
    <>
      <div className="tv-page-header">
        <div>
          <h1 style={{ fontSize: '1.55rem', marginBottom: '0.2rem' }}>{heading}</h1>
          <p style={{ margin: 0, color: 'var(--secondary-text)', fontSize: '0.9rem' }}>{subtitle}</p>
        </div>
        <button type="button" className="tv-btn tv-btn-primary tv-btn-sm" onClick={handleRunSla}>
          Run SLA Monitoring Check
        </button>
      </div>

      <div className="tv-sheet-padded tv-filter-bar">
        {mode === 'senior-authority' && (
          <select
            className="tv-select"
            style={{ width: 190 }}
            value={stationFilter}
            onChange={(e) => setStationFilter(e.target.value)}
          >
            <option value="">All Stations</option>
            {state.stations.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        )}
        <select
          className="tv-select"
          style={{ width: 190 }}
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
        >
          <option value="">All Categories</option>
          {COMPLAINT_CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <select
          className="tv-select"
          style={{ width: 190 }}
          value={officerFilter}
          onChange={(e) => setOfficerFilter(e.target.value)}
        >
          <option value="">All Officers</option>
          {officerOptions.map((o) => (
            <option key={o.id} value={o.id}>
              {o.fullName}
            </option>
          ))}
        </select>
        <select
          className="tv-select"
          style={{ width: 190 }}
          value={levelFilter}
          onChange={(e) => setLevelFilter(e.target.value)}
        >
          <option value="">All Escalation Levels</option>
          <option value="0">On Track (L0)</option>
          <option value="1">Level 1 Reminder</option>
          <option value="2">Level 2 Overdue</option>
          <option value="3">Level 3 Escalated</option>
        </select>
      </div>

      <div className="tv-metric-strip">
        <div className="tv-metric-cell">
          <div className="tv-metric-label">Complaints</div>
          <div className="tv-metric-value">{complaints.length}</div>
        </div>
        <div className="tv-metric-cell">
          <div className="tv-metric-label">Active Cases</div>
          <div className="tv-metric-value" style={{ color: 'var(--deep-teal)' }}>
            {cases.filter((c) => c.status !== 'CLOSED').length}
          </div>
        </div>
        <div className="tv-metric-cell">
          <div className="tv-metric-label">Approaching Deadline</div>
          <div className="tv-metric-value" style={{ color: 'var(--amber)' }}>
            {cases.filter((c) => c.deadline?.escalationStatus === 'APPROACHING_DEADLINE').length}
          </div>
        </div>
        <div className="tv-metric-cell">
          <div className="tv-metric-label">Overdue Cases</div>
          <div className="tv-metric-value" style={{ color: 'var(--danger)' }}>
            {cases.filter((c) => c.deadline?.escalationStatus === 'OVERDUE').length}
          </div>
        </div>
        <div className="tv-metric-cell">
          <div className="tv-metric-label">Escalated</div>
          <div className="tv-metric-value" style={{ color: 'var(--danger)' }}>
            {cases.filter((c) => c.deadline?.escalationStatus === 'ESCALATED').length}
          </div>
        </div>
        <div className="tv-metric-cell">
          <div className="tv-metric-label">Evidence Mismatches</div>
          <div className="tv-metric-value" style={{ color: mismatches > 0 ? 'var(--danger)' : 'var(--success)' }}>
            {mismatches}
          </div>
        </div>
      </div>

      <div className="tv-split-grid" style={{ marginBottom: '1.15rem' }}>
        <div className="tv-sheet-padded">
          <h2 style={{ fontSize: '1.08rem', marginBottom: '0.75rem' }}>
            Overdue &amp; Approaching Deadline Cases
          </h2>
          <div className="tv-table-wrap">
            <table className="tv-table">
              <thead>
                <tr>
                  <th>Case</th>
                  <th>Officer</th>
                  <th>SLA Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {overdueList.length === 0 ? (
                  <tr>
                    <td colSpan={4} style={{ textAlign: 'center', color: 'var(--success)' }}>
                      No approaching, overdue, or escalated cases match filters.
                    </td>
                  </tr>
                ) : (
                  overdueList.map((c) => (
                    <tr key={c.id}>
                      <td>
                        <ReferencePill reference={c.caseReferenceId} />
                        <div style={{ fontWeight: 600, fontSize: '0.84rem', marginTop: 3 }}>{c.title}</div>
                      </td>
                      <td style={{ fontSize: '0.82rem' }}>{c.assignedOfficer?.fullName || 'Unassigned'}</td>
                      <td>
                        {c.deadline && (
                          <SlaBadge status={c.deadline.escalationStatus} deadlineDate={c.deadline.deadlineDate} />
                        )}
                      </td>
                      <td>
                        <Link to={`${basePath}/case/${c.id}`} className="tv-btn tv-btn-secondary tv-btn-sm">
                          Inspect
                        </Link>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="tv-sheet-padded">
          <h2 style={{ fontSize: '1.08rem', marginBottom: '0.75rem' }}>Case Status Distribution</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem' }}>
            {dist.length === 0 ? (
              <p style={{ margin: 0, color: 'var(--secondary-text)' }}>No cases match current filters.</p>
            ) : (
              dist.map(([status, cnt]) => (
                <div key={status}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', marginBottom: 3 }}>
                    <StatusStamp status={status} />
                    <strong className="mono">{cnt}</strong>
                  </div>
                  <div className="tv-dist-bar-bg">
                    <div className="tv-dist-bar-fill" style={{ width: `${Math.round((cnt / maxDist) * 100)}%` }} />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      <div className="tv-split-grid">
        <div className="tv-sheet-padded">
          <h2 style={{ fontSize: '1.08rem', marginBottom: '0.75rem' }}>Officer Caseload Summary</h2>
          <div className="tv-table-wrap">
            <table className="tv-table">
              <thead>
                <tr>
                  <th>Officer</th>
                  <th>Station</th>
                  <th>Active Cases</th>
                </tr>
              </thead>
              <tbody>
                {scopedOfficers.map((o) => (
                  <tr key={o.id}>
                    <td>
                      <strong>{o.fullName}</strong>
                      <div className="mono" style={{ fontSize: '0.74rem', color: 'var(--secondary-text)' }}>
                        {o.badgeNumber || ''}
                      </div>
                    </td>
                    <td style={{ fontSize: '0.82rem' }}>
                      {state.stations.find((s) => s.id === o.stationId)?.name || '—'}
                    </td>
                    <td className="mono" style={{ fontWeight: 700 }}>
                      {cases.filter((c) => c.assignedOfficerId === o.id && c.status !== 'CLOSED').length}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="tv-sheet-padded">
          <h2 style={{ fontSize: '1.08rem', marginBottom: '0.75rem' }}>{stationSummaryTitle}</h2>
          <div className="tv-table-wrap">
            <table className="tv-table">
              <thead>
                <tr>
                  <th>Code</th>
                  <th>Station</th>
                  <th>District</th>
                  <th>Complaints</th>
                  <th>Cases</th>
                </tr>
              </thead>
              <tbody>
                {scopedStations.map((s) => (
                  <tr key={s.id}>
                    <td className="mono">{s.code}</td>
                    <td>
                      <strong>{s.name}</strong>
                    </td>
                    <td>{s.district}</td>
                    <td className="mono">{complaints.filter((c) => c.stationId === s.id).length}</td>
                    <td className="mono">{cases.filter((c) => c.stationId === s.id).length}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </>
  );
};
