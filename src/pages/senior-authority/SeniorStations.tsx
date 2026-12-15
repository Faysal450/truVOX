import React from 'react';
import { useApp } from '../../context/AppContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { SeniorAuthorityLayout } from '../../layouts/SeniorAuthorityLayout';

export const SeniorStations: React.FC = () => {
  const { state } = useApp();
  useDocumentTitle('Jurisdiction Police Stations — truVOX');

  return (
    <SeniorAuthorityLayout>
      <div className="tv-page-header">
        <div>
          <h1 style={{ fontSize: '1.5rem', marginBottom: '0.2rem' }}>
            DMP Gulshan Division — Police Stations
          </h1>
          <p style={{ margin: 0, color: 'var(--secondary-text)', fontSize: '0.9rem' }}>
            Published DMP contact numbers verified 12 Dec 2026 alongside active station complaint and case workloads.
          </p>
        </div>
      </div>

      <div className="tv-table-wrap">
        <table className="tv-table">
          <thead>
            <tr>
              <th>Code</th>
              <th>Station &amp; Address</th>
              <th>Division &amp; Official DMP Contacts</th>
              <th>Officers</th>
              <th>Complaints</th>
              <th>Cases</th>
            </tr>
          </thead>
          <tbody>
            {state.stations.map((s) => (
              <tr key={s.id}>
                <td className="mono">{s.code}</td>
                <td>
                  <strong>{s.name}</strong>
                  <div style={{ fontSize: '0.77rem', color: 'var(--secondary-text)' }}>{s.address || ''}</div>
                </td>
                <td>
                  <div>{s.division || s.district}</div>
                  {s.ocPhone ? (
                    <>
                      <div className="mono" style={{ fontSize: '0.76rem', color: 'var(--secondary-text)' }}>
                        OC: {s.ocPhone} · Inv: {s.inspectorInvestigationPhone || '—'} · Duty:{' '}
                        {s.dutyOfficerPhone || s.phone || '—'}
                      </div>
                      {s.email && (
                        <div className="mono" style={{ fontSize: '0.74rem', color: 'var(--deep-teal)' }}>
                          {s.email}
                        </div>
                      )}
                    </>
                  ) : (
                    <div className="mono" style={{ fontSize: '0.76rem', color: 'var(--secondary-text)' }}>
                      {s.phone || '—'}
                    </div>
                  )}
                </td>
                <td className="mono">{state.users.filter((u) => u.stationId === s.id).length}</td>
                <td className="mono">{state.complaints.filter((c) => c.stationId === s.id).length}</td>
                <td className="mono">{state.cases.filter((c) => c.stationId === s.id).length}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </SeniorAuthorityLayout>
  );
};
