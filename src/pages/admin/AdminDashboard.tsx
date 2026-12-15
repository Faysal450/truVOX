import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Modal } from '../../components/modals/Modal';
import { useApp } from '../../context/AppContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { AdminLayout } from '../../layouts/AdminLayout';

export const AdminDashboard: React.FC = () => {
  const { state, resetAllData, showToast, t } = useApp();
  useDocumentTitle('System Administration Dashboard — truVOX');

  const [resetModalOpen, setResetModalOpen] = useState(false);

  const handleReset = () => {
    resetAllData();
    setResetModalOpen(false);
    showToast('Sample Data Reset', 'Restored initial dataset records.', 'success');
  };

  return (
    <AdminLayout>
      <div className="tv-page-header">
        <div>
          <h1 style={{ fontSize: '1.55rem', marginBottom: '0.2rem' }}>System Administration &amp; Governance</h1>
          <p style={{ margin: 0, color: 'var(--secondary-text)', fontSize: '0.9rem' }}>
            Manage user accounts, RBAC permissions, police stations, configurable SLA policies, and browser storage persistence.
          </p>
        </div>
        <button
          type="button"
          className="tv-btn tv-btn-secondary tv-btn-sm"
          onClick={() => setResetModalOpen(true)}
        >
          {t('resetDemoData')}
        </button>
      </div>

      <div className="tv-notice tv-notice-warning" style={{ marginBottom: '1.1rem' }}>
        <strong>Separation of Administrative Scope:</strong> System Administrators configure user accounts, stations, and SLA settings, and do not automatically access confidential citizen complaint contents or confidential reports.
      </div>

      <div className="tv-metric-strip">
        <div className="tv-metric-cell">
          <div className="tv-metric-label">User Accounts</div>
          <div className="tv-metric-value">{state.users.length}</div>
        </div>
        <div className="tv-metric-cell">
          <div className="tv-metric-label">Total Complaints</div>
          <div className="tv-metric-value" style={{ color: 'var(--deep-teal)' }}>
            {state.complaints.length}
          </div>
        </div>
        <div className="tv-metric-cell">
          <div className="tv-metric-label">Investigation Cases</div>
          <div className="tv-metric-value">{state.cases.length}</div>
        </div>
        <div className="tv-metric-cell">
          <div className="tv-metric-label">Audit Log Entries</div>
          <div className="tv-metric-value">{state.auditLogs.length}</div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(240px,1fr))', gap: '1rem' }}>
        <Link to="/admin/users" className="tv-sheet-padded" style={{ textDecoration: 'none', color: 'inherit', display: 'block' }}>
          <h2 style={{ fontSize: '1.05rem', marginBottom: '0.35rem' }}>User Management →</h2>
          <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--secondary-text)' }}>
            Create user accounts, change roles or station assignments, and activate or deactivate logins.
          </p>
        </Link>
        <Link to="/admin/roles" className="tv-sheet-padded" style={{ textDecoration: 'none', color: 'inherit', display: 'block' }}>
          <h2 style={{ fontSize: '1.05rem', marginBottom: '0.35rem' }}>Roles &amp; Permissions →</h2>
          <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--secondary-text)' }}>
            Inspect and update role permission keys across Citizen, Police Officer, OC, Senior Authority, and Admin.
          </p>
        </Link>
        <Link to="/admin/stations" className="tv-sheet-padded" style={{ textDecoration: 'none', color: 'inherit', display: 'block' }}>
          <h2 style={{ fontSize: '1.05rem', marginBottom: '0.35rem' }}>Police Stations →</h2>
          <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--secondary-text)' }}>
            Add police station entries, update district jurisdiction info, or toggle active station status.
          </p>
        </Link>
        <Link to="/admin/sla" className="tv-sheet-padded" style={{ textDecoration: 'none', color: 'inherit', display: 'block' }}>
          <h2 style={{ fontSize: '1.05rem', marginBottom: '0.35rem' }}>SLA Configuration →</h2>
          <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--secondary-text)' }}>
            Configure target days, reminder thresholds, escalation offsets, and run SLA monitoring checks.
          </p>
        </Link>
        <Link to="/admin/settings" className="tv-sheet-padded" style={{ textDecoration: 'none', color: 'inherit', display: 'block' }}>
          <h2 style={{ fontSize: '1.05rem', marginBottom: '0.35rem' }}>System Settings →</h2>
          <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--secondary-text)' }}>
            Adjust upload size limits, OTP expiry rules, and reset browser localStorage state.
          </p>
        </Link>
        <Link to="/admin/audit" className="tv-sheet-padded" style={{ textDecoration: 'none', color: 'inherit', display: 'block' }}>
          <h2 style={{ fontSize: '1.05rem', marginBottom: '0.35rem' }}>Audit Logs →</h2>
          <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--secondary-text)' }}>
            Review chronological platform events, user updates, permission changes, and record actions.
          </p>
        </Link>
      </div>

      <Modal open={resetModalOpen} title="Restore Default Sample Data?" onClose={() => setResetModalOpen(false)}>
        <p style={{ fontSize: '0.9rem', color: 'var(--secondary-text)' }}>
          This resets all complaints, cases, timelines, evidence hashes, user accounts, SLA policies, and notifications stored in this browser back to the initial dataset.
        </p>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
          <button type="button" className="tv-btn tv-btn-secondary" onClick={() => setResetModalOpen(false)}>
            Cancel
          </button>
          <button type="button" className="tv-btn tv-btn-danger" onClick={handleReset}>
            Reset Sample Data
          </button>
        </div>
      </Modal>
    </AdminLayout>
  );
};
