import React from 'react';
import { useApp } from '../../context/AppContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { SeniorAuthorityLayout } from '../../layouts/SeniorAuthorityLayout';

export const SeniorOfficers: React.FC = () => {
  const { state } = useApp();
  useDocumentTitle('Investigating Officers Directory — truVOX');

  const officers = state.users.filter(
    (u) =>
      u.roles.includes('POLICE_OFFICER') ||
      u.roles.includes('OC') ||
      u.roles.includes('SENIOR_AUTHORITY')
  );

  return (
    <SeniorAuthorityLayout>
      <div className="tv-page-header">
        <div>
          <h1 style={{ fontSize: '1.5rem', marginBottom: '0.2rem' }}>
            DMP Gulshan Division — Officer &amp; Supervisory Directory
          </h1>
          <p style={{ margin: 0, color: 'var(--secondary-text)', fontSize: '0.9rem' }}>
            Distinguishes verified public DMP postings (with verification date; postings subject to transfer) from fictional supporting officers.
          </p>
        </div>
      </div>

      <div className="tv-table-wrap">
        <table className="tv-table">
          <thead>
            <tr>
              <th>Officer &amp; Verification Source</th>
              <th>Badge / Unit</th>
              <th>Designation</th>
              <th>Station / Division</th>
              <th>Active Assigned Cases</th>
            </tr>
          </thead>
          <tbody>
            {officers.map((o) => {
              const stnName =
                state.stations.find((s) => s.id === o.stationId)?.name ||
                o.division ||
                'Gulshan Division, DMP';
              const sourceTag =
                o.profileType === 'VERIFIED_PUBLIC_APPOINTMENT'
                  ? 'Official DMP Order Record'
                  : 'Supporting Staff Profile';
              const activeCount = state.cases.filter(
                (c) => (c.assignedOfficerId === o.id || c.supervisingOfficerId === o.id) && c.status !== 'CLOSED'
              ).length;

              return (
                <tr key={o.id}>
                  <td>
                    <strong>{o.fullName}</strong>
                    <div style={{ fontSize: '0.74rem', color: 'var(--secondary-text)' }}>
                      {sourceTag} · <span className="mono">{o.mobile || ''}</span>
                    </div>
                  </td>
                  <td className="mono">{o.badgeNumber || '—'}</td>
                  <td>{o.designation || 'Officer'}</td>
                  <td>{stnName}</td>
                  <td className="mono" style={{ fontWeight: 700 }}>
                    {activeCount}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </SeniorAuthorityLayout>
  );
};
