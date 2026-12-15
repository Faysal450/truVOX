import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { listAuthorizedCases } from '../../services/featureService';
import { ReferencePill, SlaBadge, StatusStamp } from '../common/StatusBadges';

interface CasesListViewProps {
  basePath: '/police' | '/oc' | '/senior-authority';
  heading: string;
  emptySubtitle: string;
}

export const CasesListView: React.FC<CasesListViewProps> = ({ basePath, heading, emptySubtitle }) => {
  const { user } = useApp();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [escalationStatus, setEscalationStatus] = useState('');

  if (!user) return null;

  const items = listAuthorizedCases(user, { search, status, escalationStatus });

  return (
    <>
      <h1 style={{ fontSize: '1.5rem', marginBottom: '0.85rem' }}>{heading}</h1>

      <div className="tv-sheet-padded tv-filter-bar">
        <input
          type="search"
          className="tv-input"
          style={{ flex: 1, minWidth: 200 }}
          placeholder="Search case reference, title, category..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select
          className="tv-select"
          style={{ width: 185 }}
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          <option value="">All Case Statuses</option>
          <option value="OPEN">Open</option>
          <option value="ASSIGNED">Assigned</option>
          <option value="INVESTIGATING">Investigating</option>
          <option value="REPORT_SUBMITTED">Report Submitted</option>
          <option value="CLOSED">Closed</option>
        </select>
        <select
          className="tv-select"
          style={{ width: 200 }}
          value={escalationStatus}
          onChange={(e) => setEscalationStatus(e.target.value)}
        >
          <option value="">All SLA States</option>
          <option value="ON_TRACK">On Track</option>
          <option value="APPROACHING_DEADLINE">Approaching Deadline</option>
          <option value="OVERDUE">Overdue</option>
          <option value="ESCALATED">Escalated</option>
          <option value="RESOLVED">Resolved</option>
        </select>
      </div>

      {items.length === 0 ? (
        <div className="tv-sheet tv-empty-state">
          <h4 style={{ color: 'var(--ink-navy)' }}>No cases match your current scope and filters.</h4>
          <p style={{ margin: 0, fontSize: '0.9rem' }}>{emptySubtitle}</p>
        </div>
      ) : (
        <div className="tv-table-wrap">
          <table className="tv-table">
            <thead>
              <tr>
                <th>Case Reference</th>
                <th>Title &amp; Station</th>
                <th>Investigating Officer</th>
                <th>Status</th>
                <th>SLA Target</th>
                <th>Priority</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {items.map((c) => (
                <tr key={c.id}>
                  <td>
                    <ReferencePill reference={c.caseReferenceId} />
                  </td>
                  <td>
                    <div style={{ fontWeight: 600, color: 'var(--ink-navy)' }}>{c.title}</div>
                    <div style={{ fontSize: '0.76rem', color: 'var(--secondary-text)' }}>
                      {c.category} · {c.station?.name || ''}
                    </div>
                  </td>
                  <td style={{ fontSize: '0.84rem' }}>
                    {c.assignedOfficer ? (
                      <>
                        <div>{c.assignedOfficer.fullName}</div>
                        <div className="mono" style={{ fontSize: '0.73rem', color: 'var(--secondary-text)' }}>
                          {c.assignedOfficer.badgeNumber || ''}
                        </div>
                      </>
                    ) : (
                      <span style={{ color: 'var(--amber)', fontWeight: 600 }}>Unassigned</span>
                    )}
                  </td>
                  <td>
                    <StatusStamp status={c.status} />
                  </td>
                  <td>
                    {c.deadline ? (
                      <SlaBadge status={c.deadline.escalationStatus} deadlineDate={c.deadline.deadlineDate} />
                    ) : (
                      '—'
                    )}
                  </td>
                  <td className="mono" style={{ fontSize: '0.78rem' }}>
                    {c.priority}
                  </td>
                  <td>
                    <Link to={`${basePath}/case/${c.id}`} className="tv-btn tv-btn-secondary tv-btn-sm">
                      Open Case File
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
};
