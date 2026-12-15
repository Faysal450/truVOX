import React, { useState } from 'react';
import { StatusStamp } from '../../components/common/StatusBadges';
import { Modal } from '../../components/modals/Modal';
import { useApp } from '../../context/AppContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { AdminLayout } from '../../layouts/AdminLayout';
import { appendAudit, generateId, updateState } from '../../services/storage';
import type { PoliceStation } from '../../types/truvox';

export const AdminStations: React.FC = () => {
  const { user, state, refreshState, showToast } = useApp();
  useDocumentTitle('Police Stations Management — truVOX');

  const [addOpen, setAddOpen] = useState(false);
  const [csCode, setCsCode] = useState('');
  const [csDist, setCsDist] = useState('');
  const [csName, setCsName] = useState('');
  const [csAddr, setCsAddr] = useState('');
  const [csPhone, setCsPhone] = useState('');

  const [editTarget, setEditTarget] = useState<PoliceStation | null>(null);
  const [esName, setEsName] = useState('');
  const [esDist, setEsDist] = useState('');
  const [esAddr, setEsAddr] = useState('');
  const [esPhone, setEsPhone] = useState('');

  if (!user) return null;

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    updateState((s) => {
      const st: PoliceStation = {
        id: generateId('stn'),
        code: csCode.trim().toUpperCase(),
        name: csName.trim(),
        district: csDist.trim(),
        address: csAddr.trim(),
        phone: csPhone.trim() || null,
        isActive: true
      };
      s.stations.push(st);
      appendAudit(s, {
        actor: user,
        action: 'STATION_CREATED',
        entityType: 'PoliceStation',
        entityId: st.id,
        entityReference: st.code
      });
    });
    setAddOpen(false);
    setCsCode('');
    setCsDist('');
    setCsName('');
    setCsAddr('');
    setCsPhone('');
    showToast('Station Created', 'Police station added.', 'success');
    refreshState();
  };

  const handleEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editTarget) return;
    updateState((s) => {
      const t = s.stations.find((x) => x.id === editTarget.id);
      if (t) {
        t.name = esName.trim();
        t.district = esDist.trim();
        t.address = esAddr.trim();
        t.phone = esPhone.trim() || null;
        appendAudit(s, {
          actor: user,
          action: 'STATION_UPDATED',
          entityType: 'PoliceStation',
          entityId: t.id,
          entityReference: t.code
        });
      }
    });
    setEditTarget(null);
    showToast('Station Updated', 'Station details saved.', 'success');
    refreshState();
  };

  const handleToggle = (sid: string) => {
    updateState((s) => {
      const target = s.stations.find((x) => x.id === sid);
      if (target) {
        target.isActive = !target.isActive;
        appendAudit(s, {
          actor: user,
          action: 'STATION_STATUS_TOGGLED',
          entityType: 'PoliceStation',
          entityId: target.id,
          entityReference: target.code
        });
      }
    });
    showToast('Station Updated', 'Station active status updated.', 'info');
    refreshState();
  };

  return (
    <AdminLayout>
      <div className="tv-page-header">
        <div>
          <h1 style={{ fontSize: '1.5rem', marginBottom: '0.2rem' }}>Police Stations Configuration</h1>
          <p style={{ margin: 0, color: 'var(--secondary-text)', fontSize: '0.9rem' }}>
            Add, edit, or activate police station entries used for routing and caseload metrics.
          </p>
        </div>
        <button type="button" className="tv-btn tv-btn-primary tv-btn-sm" onClick={() => setAddOpen(true)}>
          + Add Police Station
        </button>
      </div>

      <div className="tv-table-wrap">
        <table className="tv-table">
          <thead>
            <tr>
              <th>Code</th>
              <th>Station Name</th>
              <th>District &amp; Address</th>
              <th>Officers &amp; Cases</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {state.stations.map((s) => (
              <tr key={s.id}>
                <td className="mono">{s.code}</td>
                <td>
                  <strong>{s.name}</strong>
                </td>
                <td style={{ fontSize: '0.84rem' }}>
                  <div>{s.district}</div>
                  <div style={{ color: 'var(--secondary-text)', fontSize: '0.77rem' }}>{s.address}</div>
                </td>
                <td className="mono" style={{ fontSize: '0.82rem' }}>
                  {state.users.filter((u) => u.stationId === s.id).length} officers ·{' '}
                  {state.cases.filter((c) => c.stationId === s.id).length} cases
                </td>
                <td>
                  <StatusStamp status={s.isActive ? 'ACTIVE' : 'CANCELLED'} />
                </td>
                <td>
                  <div style={{ display: 'flex', gap: '0.4rem' }}>
                    <button
                      type="button"
                      className="tv-btn tv-btn-secondary tv-btn-sm"
                      onClick={() => {
                        setEditTarget(s);
                        setEsName(s.name);
                        setEsDist(s.district);
                        setEsAddr(s.address);
                        setEsPhone(s.phone || '');
                      }}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="tv-btn tv-btn-secondary tv-btn-sm"
                      onClick={() => handleToggle(s.id)}
                    >
                      {s.isActive ? 'Deactivate' : 'Activate'}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal open={addOpen} title="Add Police Station" onClose={() => setAddOpen(false)}>
        <form onSubmit={handleAdd}>
          <div className="tv-grid-2">
            <div className="tv-field">
              <label className="tv-label" htmlFor="cs-code">
                Station Code <span className="tv-required">*</span>
              </label>
              <input
                id="cs-code"
                required
                className="tv-input mono"
                placeholder="e.g. DMP-UTT"
                value={csCode}
                onChange={(e) => setCsCode(e.target.value)}
              />
            </div>
            <div className="tv-field">
              <label className="tv-label" htmlFor="cs-dist">
                District <span className="tv-required">*</span>
              </label>
              <input
                id="cs-dist"
                required
                className="tv-input"
                placeholder="e.g. Dhaka"
                value={csDist}
                onChange={(e) => setCsDist(e.target.value)}
              />
            </div>
          </div>
          <div className="tv-field">
            <label className="tv-label" htmlFor="cs-name">
              Station Name <span className="tv-required">*</span>
            </label>
            <input
              id="cs-name"
              required
              className="tv-input"
              placeholder="e.g. Uttara East Thana"
              value={csName}
              onChange={(e) => setCsName(e.target.value)}
            />
          </div>
          <div className="tv-field">
            <label className="tv-label" htmlFor="cs-addr">
              Address <span className="tv-required">*</span>
            </label>
            <input
              id="cs-addr"
              required
              className="tv-input"
              placeholder="Sector 4, Uttara"
              value={csAddr}
              onChange={(e) => setCsAddr(e.target.value)}
            />
          </div>
          <div className="tv-field">
            <label className="tv-label" htmlFor="cs-phone">
              Duty Phone
            </label>
            <input
              id="cs-phone"
              className="tv-input mono"
              placeholder="+880-2-XXXXXXX"
              value={csPhone}
              onChange={(e) => setCsPhone(e.target.value)}
            />
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
            <button type="button" className="tv-btn tv-btn-secondary" onClick={() => setAddOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="tv-btn tv-btn-primary">
              Create Station
            </button>
          </div>
        </form>
      </Modal>

      <Modal open={Boolean(editTarget)} title="Edit Police Station" onClose={() => setEditTarget(null)}>
        <form onSubmit={handleEdit}>
          <div className="tv-field">
            <label className="tv-label" htmlFor="es-name">
              Station Name <span className="tv-required">*</span>
            </label>
            <input
              id="es-name"
              required
              className="tv-input"
              value={esName}
              onChange={(e) => setEsName(e.target.value)}
            />
          </div>
          <div className="tv-field">
            <label className="tv-label" htmlFor="es-dist">
              District <span className="tv-required">*</span>
            </label>
            <input
              id="es-dist"
              required
              className="tv-input"
              value={esDist}
              onChange={(e) => setEsDist(e.target.value)}
            />
          </div>
          <div className="tv-field">
            <label className="tv-label" htmlFor="es-addr">
              Address <span className="tv-required">*</span>
            </label>
            <input
              id="es-addr"
              required
              className="tv-input"
              value={esAddr}
              onChange={(e) => setEsAddr(e.target.value)}
            />
          </div>
          <div className="tv-field">
            <label className="tv-label" htmlFor="es-phone">
              Phone
            </label>
            <input
              id="es-phone"
              className="tv-input mono"
              value={esPhone}
              onChange={(e) => setEsPhone(e.target.value)}
            />
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
            <button type="button" className="tv-btn tv-btn-secondary" onClick={() => setEditTarget(null)}>
              Cancel
            </button>
            <button type="submit" className="tv-btn tv-btn-primary">
              Save Station
            </button>
          </div>
        </form>
      </Modal>
    </AdminLayout>
  );
};
