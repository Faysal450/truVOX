import React, { useState } from 'react';
import { Modal } from '../../components/modals/Modal';
import { useApp } from '../../context/AppContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { AdminLayout } from '../../layouts/AdminLayout';
import { appendAudit, updateState } from '../../services/storage';
import type { RoleName } from '../../types/truvox';

export const AdminRoles: React.FC = () => {
  const { user, state, refreshState, showToast } = useApp();
  useDocumentTitle('Roles & Permissions — truVOX');

  const [selectedRoleName, setSelectedRoleName] = useState<RoleName | null>(null);
  const [draftKeys, setDraftKeys] = useState<string[]>([]);
  const [confirmOpen, setConfirmOpen] = useState(false);

  if (!user) return null;

  const selectedRole = selectedRoleName
    ? state.roles.find((r) => r.name === selectedRoleName) || null
    : null;

  const selectRole = (name: RoleName) => {
    setSelectedRoleName(name);
    const found = state.roles.find((r) => r.name === name);
    setDraftKeys(found ? [...found.permissionKeys] : []);
  };

  const toggleKey = (key: string, checked: boolean) => {
    setDraftKeys((prev) =>
      checked ? (prev.includes(key) ? prev : [...prev, key]) : prev.filter((k) => k !== key)
    );
  };

  const handleConfirmSave = () => {
    if (!selectedRoleName) return;
    updateState((s) => {
      const r = s.roles.find((x) => x.name === selectedRoleName);
      if (r) {
        r.permissionKeys = [...draftKeys];
        appendAudit(s, {
          actor: user,
          action: 'ROLE_PERMISSIONS_UPDATED',
          entityType: 'Role',
          entityId: r.id,
          entityReference: r.name,
          metadata: { count: draftKeys.length }
        });
      }
    });
    setConfirmOpen(false);
    showToast('Permissions Updated', 'RBAC permissions saved.', 'success');
    refreshState();
  };

  return (
    <AdminLayout>
      <div className="tv-page-header">
        <div>
          <h1 style={{ fontSize: '1.5rem', marginBottom: '0.2rem' }}>Roles &amp; Permission Matrix</h1>
          <p style={{ margin: 0, color: 'var(--secondary-text)', fontSize: '0.9rem' }}>
            Configure fine-grained RBAC capability keys assigned to each platform role.
          </p>
        </div>
      </div>

      <div className="tv-split-grid">
        <div className="tv-table-wrap">
          <table className="tv-table">
            <thead>
              <tr>
                <th>Role</th>
                <th>Users</th>
                <th>Permissions</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {state.roles.map((r) => (
                <tr key={r.id}>
                  <td>
                    <strong>{r.displayName}</strong>
                    <div style={{ fontSize: '0.78rem', color: 'var(--secondary-text)' }}>{r.description}</div>
                  </td>
                  <td className="mono">{state.users.filter((u) => u.roles.includes(r.name)).length}</td>
                  <td className="mono">{r.permissionKeys.length}</td>
                  <td>
                    <button
                      type="button"
                      className="tv-btn tv-btn-secondary tv-btn-sm"
                      onClick={() => selectRole(r.name)}
                    >
                      Configure
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="tv-sheet-padded">
          {!selectedRole ? (
            <div style={{ color: 'var(--secondary-text)', fontSize: '0.9rem', padding: '1.5rem 0', textAlign: 'center' }}>
              Select a role on the left and click <strong>Configure</strong> to edit its permission keys.
            </div>
          ) : (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.8rem', flexWrap: 'wrap', gap: '0.5rem' }}>
                <h2 style={{ fontSize: '1.08rem', margin: 0 }}>
                  {selectedRole.displayName} ({selectedRole.name})
                </h2>
                <button type="button" className="tv-btn tv-btn-primary tv-btn-sm" onClick={() => setConfirmOpen(true)}>
                  Save Permissions
                </button>
              </div>
              <div style={{ maxHeight: 460, overflowY: 'auto' }}>
                {state.permissions.map((p) => (
                  <label
                    key={p.id}
                    style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: '0.55rem',
                      padding: '0.4rem 0.5rem',
                      borderBottom: '1px solid #ECEFEA',
                      fontSize: '0.84rem',
                      cursor: 'pointer'
                    }}
                  >
                    <input
                      type="checkbox"
                      style={{ marginTop: 3 }}
                      checked={draftKeys.includes(p.key)}
                      onChange={(e) => toggleKey(p.key, e.target.checked)}
                    />
                    <div>
                      <span className="mono" style={{ fontWeight: 600 }}>
                        {p.key}
                      </span>
                      <div style={{ fontSize: '0.76rem', color: 'var(--secondary-text)' }}>{p.description}</div>
                    </div>
                  </label>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <Modal open={confirmOpen} title="Confirm Permission Matrix Update" onClose={() => setConfirmOpen(false)}>
        <p style={{ fontSize: '0.9rem', color: 'var(--secondary-text)' }}>
          Applying these permissions takes effect immediately in frontend route and action guards and is recorded in the audit log.
        </p>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
          <button type="button" className="tv-btn tv-btn-secondary" onClick={() => setConfirmOpen(false)}>
            Cancel
          </button>
          <button type="button" className="tv-btn tv-btn-primary" onClick={handleConfirmSave}>
            Confirm Save
          </button>
        </div>
      </Modal>
    </AdminLayout>
  );
};
