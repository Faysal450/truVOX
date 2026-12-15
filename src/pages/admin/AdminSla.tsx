import React, { useState } from 'react';
import { StatusStamp } from '../../components/common/StatusBadges';
import { Modal } from '../../components/modals/Modal';
import { useApp } from '../../context/AppContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { AdminLayout } from '../../layouts/AdminLayout';
import { runSlaMonitoringCycle } from '../../services/featureService';
import { appendAudit, generateId, updateState } from '../../services/storage';
import type { SlaConfig } from '../../types/truvox';

export const AdminSla: React.FC = () => {
  const { user, state, refreshState, showToast } = useApp();
  useDocumentTitle('Configurable SLA Policies — truVOX');

  const [modalOpen, setModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [cat, setCat] = useState('');
  const [days, setDays] = useState(7);
  const [basis, setBasis] = useState<'BUSINESS_DAYS' | 'CALENDAR_DAYS'>('BUSINESS_DAYS');
  const [remPct, setRemPct] = useState(75);
  const [escDays, setEscDays] = useState(2);

  if (!user) return null;

  const handleToggle = (sid: string) => {
    updateState((s) => {
      const target = s.slaConfigs.find((x) => x.id === sid);
      if (target) {
        target.isActive = !target.isActive;
        appendAudit(s, {
          actor: user,
          action: 'SLA_CONFIG_TOGGLED',
          entityType: 'SLAConfig',
          entityId: target.id,
          entityReference: target.caseCategory
        });
      }
    });
    refreshState();
  };

  const handleRunCycle = () => {
    const res = runSlaMonitoringCycle(user);
    showToast(
      'SLA Monitoring Cycle Complete',
      `Checked ${res.checked} active cases (${res.escalationsCreated} new escalations).`,
      'info'
    );
    refreshState();
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    updateState((s) => {
      const cfg: SlaConfig = {
        id: generateId('sla'),
        name: name.trim(),
        caseCategory: cat.trim(),
        workflowType: 'INVESTIGATION',
        targetDurationDays: Number(days) || 7,
        basis,
        reminderThresholdPct: Number(remPct) || 75,
        escalationThresholdDays: Number(escDays) || 2,
        escalationLevel1Role: 'POLICE_OFFICER',
        escalationLevel2Role: 'OC',
        escalationLevel3Role: 'SENIOR_AUTHORITY',
        isActive: true
      };
      s.slaConfigs.push(cfg);
      appendAudit(s, {
        actor: user,
        action: 'SLA_CONFIG_CREATED',
        entityType: 'SLAConfig',
        entityId: cfg.id,
        entityReference: cfg.caseCategory
      });
    });
    setModalOpen(false);
    setName('');
    setCat('');
    setDays(7);
    setRemPct(75);
    setEscDays(2);
    showToast('SLA Policy Saved', 'Configurable deadline policy created.', 'success');
    refreshState();
  };

  return (
    <AdminLayout>
      <div className="tv-page-header">
        <div>
          <h1 style={{ fontSize: '1.5rem', marginBottom: '0.2rem' }}>Configurable SLA Policies</h1>
          <p style={{ margin: 0, color: 'var(--secondary-text)', fontSize: '0.9rem' }}>
            Configure investigation target days, reminder thresholds, and escalation rules.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          <button type="button" className="tv-btn tv-btn-secondary tv-btn-sm" onClick={handleRunCycle}>
            Run SLA Monitoring Cycle
          </button>
          <button type="button" className="tv-btn tv-btn-primary tv-btn-sm" onClick={() => setModalOpen(true)}>
            + New SLA Policy
          </button>
        </div>
      </div>

      <div className="tv-notice tv-notice-info" style={{ marginBottom: '1rem' }}>
        <strong>Configuration Scope:</strong> Configured SLA target durations are project accountability parameters and do not represent official statutory deadlines under Bangladesh law.
      </div>

      <div className="tv-table-wrap">
        <table className="tv-table">
          <thead>
            <tr>
              <th>Policy Name</th>
              <th>Category</th>
              <th>Target Duration</th>
              <th>Reminder &amp; Escalation</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {state.slaConfigs.map((c) => (
              <tr key={c.id}>
                <td>
                  <strong>{c.name}</strong>
                </td>
                <td>{c.caseCategory}</td>
                <td className="mono">
                  {c.targetDurationDays} {c.basis.toLowerCase().replace('_', ' ')}
                </td>
                <td className="mono" style={{ fontSize: '0.8rem' }}>
                  Reminder @ {c.reminderThresholdPct}% · Escalate +{c.escalationThresholdDays}d
                </td>
                <td>
                  <StatusStamp status={c.isActive ? 'ACTIVE' : 'CANCELLED'} />
                </td>
                <td>
                  <button
                    type="button"
                    className="tv-btn tv-btn-secondary tv-btn-sm"
                    onClick={() => handleToggle(c.id)}
                  >
                    {c.isActive ? 'Disable' : 'Enable'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal open={modalOpen} title="New Configurable SLA Policy" onClose={() => setModalOpen(false)}>
        <form onSubmit={handleCreate}>
          <div className="tv-field">
            <label className="tv-label" htmlFor="msla-name">
              Policy Name <span className="tv-required">*</span>
            </label>
            <input
              id="msla-name"
              required
              className="tv-input"
              placeholder="e.g. Rapid Property Review"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div className="tv-field">
            <label className="tv-label" htmlFor="msla-cat">
              Case Category <span className="tv-required">*</span>
            </label>
            <input
              id="msla-cat"
              required
              className="tv-input"
              placeholder="e.g. Theft-related Complaint"
              value={cat}
              onChange={(e) => setCat(e.target.value)}
            />
          </div>
          <div className="tv-grid-2">
            <div className="tv-field">
              <label className="tv-label" htmlFor="msla-days">
                Target Days <span className="tv-required">*</span>
              </label>
              <input
                id="msla-days"
                type="number"
                min={1}
                max={120}
                required
                className="tv-input"
                value={days}
                onChange={(e) => setDays(Number(e.target.value))}
              />
            </div>
            <div className="tv-field">
              <label className="tv-label" htmlFor="msla-basis">
                Day Counting Basis
              </label>
              <select
                id="msla-basis"
                className="tv-select"
                value={basis}
                onChange={(e) => setBasis(e.target.value as 'BUSINESS_DAYS' | 'CALENDAR_DAYS')}
              >
                <option value="BUSINESS_DAYS">Business Days</option>
                <option value="CALENDAR_DAYS">Calendar Days</option>
              </select>
            </div>
          </div>
          <div className="tv-grid-2">
            <div className="tv-field">
              <label className="tv-label" htmlFor="msla-rem">
                Reminder Trigger (%)
              </label>
              <input
                id="msla-rem"
                type="number"
                min={10}
                max={95}
                className="tv-input"
                value={remPct}
                onChange={(e) => setRemPct(Number(e.target.value))}
              />
            </div>
            <div className="tv-field">
              <label className="tv-label" htmlFor="msla-esc">
                Escalation Offset (+days)
              </label>
              <input
                id="msla-esc"
                type="number"
                min={1}
                max={30}
                className="tv-input"
                value={escDays}
                onChange={(e) => setEscDays(Number(e.target.value))}
              />
            </div>
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
            <button type="button" className="tv-btn tv-btn-secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="tv-btn tv-btn-primary">
              Create Policy
            </button>
          </div>
        </form>
      </Modal>
    </AdminLayout>
  );
};
