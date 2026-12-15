import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { COMPLAINT_CATEGORIES } from '../../data/seedData';
import { formatDate, listAuthorizedComplaints } from '../../services/featureService';
import { ReferencePill, StatusStamp } from '../common/StatusBadges';

interface ComplaintInboxViewProps {
  basePath: '/police' | '/oc';
  heading: string;
}

export const ComplaintInboxView: React.FC<ComplaintInboxViewProps> = ({ basePath, heading }) => {
  const { user, state } = useApp();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [category, setCategory] = useState('');
  const [stationId, setStationId] = useState('');
  const [sortOrder, setSortOrder] = useState<'desc' | 'asc'>('desc');

  if (!user) return null;

  const items = listAuthorizedComplaints(user, { search, status, category, stationId, sortOrder });

  return (
    <>
      <h1 style={{ fontSize: '1.5rem', marginBottom: '0.85rem' }}>{heading}</h1>

      <div className="tv-sheet-padded tv-filter-bar">
        <input
          type="search"
          className="tv-input"
          style={{ flex: 1, minWidth: 200 }}
          placeholder="Search reference ID, subject, district..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select
          className="tv-select"
          style={{ width: 185 }}
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          <option value="">All Statuses</option>
          <option value="SUBMITTED">Submitted</option>
          <option value="UNDER_REVIEW">Under Review</option>
          <option value="ADDITIONAL_INFORMATION_REQUIRED">Additional Info Required</option>
          <option value="ACCEPTED_FOR_PROCESSING">Accepted</option>
          <option value="ASSIGNED">Assigned</option>
          <option value="IN_PROGRESS">In Progress</option>
          <option value="CLOSED">Closed</option>
          <option value="REJECTED">Rejected</option>
        </select>
        <select
          className="tv-select"
          style={{ width: 185 }}
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          <option value="">All Categories</option>
          {COMPLAINT_CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
        <select
          className="tv-select"
          style={{ width: 185 }}
          value={stationId}
          onChange={(e) => setStationId(e.target.value)}
        >
          <option value="">All Stations</option>
          {state.stations.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>
        <select
          className="tv-select"
          style={{ width: 150 }}
          value={sortOrder}
          onChange={(e) => setSortOrder(e.target.value === 'asc' ? 'asc' : 'desc')}
        >
          <option value="desc">Newest First</option>
          <option value="asc">Oldest First</option>
        </select>
      </div>

      {items.length === 0 ? (
        <div className="tv-sheet tv-empty-state">
          <h4 style={{ color: 'var(--ink-navy)' }}>No complaints match these filters.</h4>
          <p style={{ margin: 0, fontSize: '0.9rem' }}>
            Try clearing filters or check back when new citizen submissions arrive.
          </p>
        </div>
      ) : (
        <div className="tv-table-wrap">
          <table className="tv-table">
            <thead>
              <tr>
                <th>Reference ID</th>
                <th>Subject</th>
                <th>Citizen</th>
                <th>Category</th>
                <th>Submitted</th>
                <th>Status</th>
                <th>Assigned Officer</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {items.map((c) => (
                <tr key={c.id}>
                  <td>
                    <ReferencePill reference={c.referenceId} />
                  </td>
                  <td>
                    <div style={{ fontWeight: 600, color: 'var(--ink-navy)' }}>{c.subject}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--secondary-text)' }}>
                      {c.station?.name || c.incidentDistrict}
                    </div>
                  </td>
                  <td style={{ fontSize: '0.84rem' }}>{c.citizen?.fullName || '—'}</td>
                  <td style={{ fontSize: '0.82rem' }}>{c.category}</td>
                  <td className="mono" style={{ fontSize: '0.78rem' }}>
                    {formatDate(c.createdAt)}
                  </td>
                  <td>
                    <StatusStamp status={c.status} />
                  </td>
                  <td style={{ fontSize: '0.82rem' }}>{c.assignedOfficer?.fullName || 'Unassigned'}</td>
                  <td>
                    <Link
                      to={`${basePath}/complaint-review/${c.id}`}
                      className="tv-btn tv-btn-secondary tv-btn-sm"
                    >
                      Review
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
