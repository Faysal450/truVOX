import React from 'react';
import { useApp } from '../../context/AppContext';
import { formatDateTime } from '../../services/featureService';
import { getUserById } from '../../services/storage';
import type { AuditLog } from '../../types/truvox';
import { ReferencePill } from '../common/StatusBadges';

export const AuditTable: React.FC<{ logs: AuditLog[] }> = ({ logs }) => {
  const { state } = useApp();

  return (
    <div className="tv-table-wrap">
      <table className="tv-table">
        <thead>
          <tr>
            <th>Timestamp</th>
            <th>Action</th>
            <th>Actor</th>
            <th>Entity</th>
            <th>Reference</th>
          </tr>
        </thead>
        <tbody>
          {logs.length === 0 ? (
            <tr>
              <td colSpan={5} style={{ textAlign: 'center', color: 'var(--secondary-text)' }}>
                No audit entries recorded yet.
              </td>
            </tr>
          ) : (
            logs.map((log) => {
              const actor = getUserById(state, log.actorId);
              return (
                <tr key={log.id}>
                  <td className="mono" style={{ whiteSpace: 'nowrap', fontSize: '0.78rem' }}>
                    {formatDateTime(log.createdAt)}
                  </td>
                  <td>
                    <strong style={{ fontSize: '0.8rem', color: 'var(--ink-navy)', wordBreak: 'break-word' }}>
                      {log.action}
                    </strong>
                  </td>
                  <td>
                    <div>{actor?.fullName || 'System Process'}</div>
                    <div style={{ fontSize: '0.74rem', color: 'var(--secondary-text)' }}>{log.actorRole}</div>
                  </td>
                  <td className="mono" style={{ fontSize: '0.8rem' }}>
                    {log.entityType}
                  </td>
                  <td>
                    {log.entityReference ? (
                      <ReferencePill reference={log.entityReference} />
                    ) : (
                      <span className="mono" style={{ fontSize: '0.76rem', color: 'var(--secondary-text)' }}>
                        {String(log.entityId || '').slice(0, 10)}
                      </span>
                    )}
                  </td>
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
};
