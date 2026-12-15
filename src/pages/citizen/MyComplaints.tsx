import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ReferencePill, StatusStamp } from '../../components/common/StatusBadges';
import { useApp } from '../../context/AppContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { CitizenLayout } from '../../layouts/CitizenLayout';
import { formatDate, listAuthorizedComplaints } from '../../services/featureService';

export const MyComplaints: React.FC = () => {
  const { user, t } = useApp();
  useDocumentTitle('My Complaints — truVOX');

  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const pageSize = 8;

  if (!user) return null;

  const all = listAuthorizedComplaints(user, { search, status });
  const totalPages = Math.max(1, Math.ceil(all.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const items = all.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  return (
    <CitizenLayout>
      <div className="tv-page-header">
        <h1 style={{ fontSize: '1.5rem', margin: 0 }}>My Complaints &amp; GD Requests</h1>
        <Link to="/citizen/submit-complaint" className="tv-btn tv-btn-primary">
          {t('submitComplaint')}
        </Link>
      </div>

      <div className="tv-sheet-padded tv-filter-bar">
        <input
          type="search"
          className="tv-input"
          style={{ flex: 1, minWidth: 220 }}
          placeholder="Search by reference ID or subject..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
        />
        <select
          className="tv-select"
          style={{ width: 220 }}
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All Statuses</option>
          <option value="SUBMITTED">Submitted</option>
          <option value="UNDER_REVIEW">Under Review</option>
          <option value="ADDITIONAL_INFORMATION_REQUIRED">Additional Info Required</option>
          <option value="ACCEPTED_FOR_PROCESSING">Accepted for Processing</option>
          <option value="ASSIGNED">Assigned</option>
          <option value="IN_PROGRESS">In Progress</option>
          <option value="REPORT_SUBMITTED">Report Submitted</option>
          <option value="CLOSED">Closed</option>
          <option value="REJECTED">Rejected</option>
        </select>
      </div>

      {items.length === 0 ? (
        <div className="tv-sheet tv-empty-state">
          <h4 style={{ color: 'var(--ink-navy)', marginBottom: '0.35rem' }}>No matching complaints found.</h4>
          <p style={{ maxWidth: 440, margin: '0 auto 1rem auto', fontSize: '0.9rem' }}>
            You have not submitted any complaints matching the current filter.
          </p>
          <Link to="/citizen/submit-complaint" className="tv-btn tv-btn-primary tv-btn-sm">
            Submit a Complaint
          </Link>
        </div>
      ) : (
        <div className="tv-table-wrap">
          <table className="tv-table">
            <thead>
              <tr>
                <th>Reference ID</th>
                <th>Subject &amp; Category</th>
                <th>Station</th>
                <th>Status</th>
                <th>Linked Case</th>
                <th>Submitted</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {items.map((c) => (
                <tr key={c.id}>
                  <td>
                    <ReferencePill reference={c.referenceId} />
                  </td>
                  <td>
                    <div style={{ fontWeight: 600 }}>{c.subject}</div>
                    <div style={{ fontSize: '0.76rem', color: 'var(--secondary-text)' }}>{c.category}</div>
                  </td>
                  <td>{c.station?.name || c.incidentDistrict}</td>
                  <td>
                    <StatusStamp status={c.status} />
                  </td>
                  <td>
                    {c.case ? (
                      <ReferencePill reference={c.case.caseReferenceId} />
                    ) : (
                      <span style={{ color: 'var(--secondary-text)', fontSize: '0.8rem' }}>Pending review</span>
                    )}
                  </td>
                  <td className="mono" style={{ fontSize: '0.78rem' }}>
                    {formatDate(c.createdAt)}
                  </td>
                  <td>
                    <Link to={`/citizen/complaint/${c.id}`} className="tv-btn tv-btn-secondary tv-btn-sm">
                      Open File
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {totalPages > 1 && (
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem', marginTop: '0.9rem' }}>
          <button
            type="button"
            className="tv-btn tv-btn-secondary tv-btn-sm"
            disabled={currentPage <= 1}
            onClick={() => setPage((p) => p - 1)}
          >
            Previous
          </button>
          <span style={{ alignSelf: 'center', fontSize: '0.84rem' }}>
            Page {currentPage} of {totalPages}
          </span>
          <button
            type="button"
            className="tv-btn tv-btn-secondary tv-btn-sm"
            disabled={currentPage >= totalPages}
            onClick={() => setPage((p) => p + 1)}
          >
            Next
          </button>
        </div>
      )}
    </CitizenLayout>
  );
};
