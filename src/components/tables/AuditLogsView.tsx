import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { AuditTable } from './AuditTable';

interface AuditLogsViewProps {
  heading: string;
  subtitle: string;
}

export const AuditLogsView: React.FC<AuditLogsViewProps> = ({ heading, subtitle }) => {
  const { state } = useApp();
  const [search, setSearch] = useState('');
  const [entityType, setEntityType] = useState('');

  let logs = [...state.auditLogs].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
  const q = search.trim().toLowerCase();
  if (q) {
    logs = logs.filter(
      (l) =>
        l.action.toLowerCase().includes(q) ||
        (l.entityReference || '').toLowerCase().includes(q) ||
        l.actorRole.toLowerCase().includes(q)
    );
  }
  if (entityType) {
    logs = logs.filter((l) => l.entityType === entityType);
  }

  return (
    <>
      <div className="tv-page-header">
        <div>
          <h1 style={{ fontSize: '1.5rem', marginBottom: '0.2rem' }}>{heading}</h1>
          <p style={{ margin: 0, color: 'var(--secondary-text)', fontSize: '0.9rem' }}>{subtitle}</p>
        </div>
      </div>

      <div className="tv-sheet-padded tv-filter-bar">
        <input
          type="search"
          className="tv-input"
          style={{ flex: 1, minWidth: 220 }}
          placeholder="Filter by action, reference ID, or actor role..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select
          className="tv-select"
          style={{ width: 210 }}
          value={entityType}
          onChange={(e) => setEntityType(e.target.value)}
        >
          <option value="">All Entity Types</option>
          <option value="Complaint">Complaint</option>
          <option value="Case">Case</option>
          <option value="Evidence">Evidence</option>
          <option value="ConfidentialComplaint">ConfidentialComplaint</option>
          <option value="GDRecord">GDRecord</option>
          <option value="FIRRecord">FIRRecord</option>
          <option value="Visit">Visit</option>
          <option value="User">User</option>
          <option value="Role">Role</option>
          <option value="PoliceStation">PoliceStation</option>
          <option value="SLAConfig">SLAConfig</option>
          <option value="SystemSetting">SystemSetting</option>
        </select>
      </div>

      <AuditTable logs={logs} />
    </>
  );
};
