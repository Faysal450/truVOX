import React, { useState } from 'react';
import { StatusStamp } from '../../components/common/StatusBadges';
import { Modal } from '../../components/modals/Modal';
import { useApp } from '../../context/AppContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { AdminLayout } from '../../layouts/AdminLayout';
import { appendAudit, generateId, getState, updateState } from '../../services/storage';
import type { RoleName, UserAccount } from '../../types/truvox';

export const AdminUsers: React.FC = () => {
  const { user, state, refreshState, showToast } = useApp();
  useDocumentTitle('User Management — truVOX');

  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');

  // Create modal
  const [createOpen, setCreateOpen] = useState(false);
  const [cuName, setCuName] = useState('');
  const [cuEmail, setCuEmail] = useState('');
  const [cuMobile, setCuMobile] = useState('');
  const [cuRole, setCuRole] = useState<RoleName>('CITIZEN');
  const [cuStn, setCuStn] = useState('');
  const [cuBadge, setCuBadge] = useState('');
  const [cuDesig, setCuDesig] = useState('');
  const [cuPw, setCuPw] = useState('Demo@123');

  // Edit modal
  const [editTarget, setEditTarget] = useState<UserAccount | null>(null);
  const [euRole, setEuRole] = useState<RoleName>('CITIZEN');
  const [euStn, setEuStn] = useState('');

  // Toggle modal
  const [toggleTarget, setToggleTarget] = useState<UserAccount | null>(null);

  if (!user) return null;

  const q = search.trim().toLowerCase();
  let users = [...state.users];
  if (q) {
    users = users.filter(
      (u) =>
        u.fullName.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.mobile.toLowerCase().includes(q) ||
        (u.badgeNumber || '').toLowerCase().includes(q)
    );
  }
  if (roleFilter) {
    users = users.filter((u) => u.roles.includes(roleFilter as RoleName));
  }

  const handleCreateUser = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = cuEmail.trim().toLowerCase();
    if (getState().users.some((u) => u.email.toLowerCase() === cleanEmail)) {
      showToast('Duplicate Email', 'Account already exists.', 'error');
      return;
    }
    updateState((s) => {
      const newUser: UserAccount = {
        id: generateId('usr'),
        fullName: cuName.trim(),
        email: cleanEmail,
        mobile: cuMobile.trim(),
        password: cuPw,
        address: null,
        badgeNumber: cuBadge.trim() || null,
        designation: cuDesig.trim() || null,
        stationId: cuStn || null,
        roles: [cuRole],
        primaryRole: cuRole,
        isActive: true,
        createdAt: new Date().toISOString()
      };
      s.users.push(newUser);
      appendAudit(s, {
        actor: user,
        action: 'ADMIN_USER_CREATED',
        entityType: 'User',
        entityId: newUser.id,
        entityReference: newUser.email
      });
    });
    setCreateOpen(false);
    setCuName('');
    setCuEmail('');
    setCuMobile('');
    setCuBadge('');
    setCuDesig('');
    showToast('User Created', 'User account provisioned and audited.', 'success');
    refreshState();
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editTarget) return;
    updateState((s) => {
      const u = s.users.find((x) => x.id === editTarget.id);
      if (u) {
        u.roles = [euRole];
        u.primaryRole = euRole;
        u.stationId = euStn || null;
        appendAudit(s, {
          actor: user,
          action: 'ADMIN_USER_UPDATED',
          entityType: 'User',
          entityId: u.id,
          entityReference: u.email,
          metadata: { nextRole: euRole }
        });
      }
    });
    setEditTarget(null);
    showToast('Account Updated', 'Role and station assignment saved.', 'success');
    refreshState();
  };

  const handleToggleConfirm = () => {
    if (!toggleTarget) return;
    updateState((s) => {
      const u = s.users.find((x) => x.id === toggleTarget.id);
      if (u) {
        u.isActive = !u.isActive;
        appendAudit(s, {
          actor: user,
          action: u.isActive ? 'ADMIN_USER_ACTIVATED' : 'ADMIN_USER_DEACTIVATED',
          entityType: 'User',
          entityId: u.id,
          entityReference: u.email
        });
      }
    });
    setToggleTarget(null);
    showToast('Account Status Updated', 'Changes saved.', 'success');
    refreshState();
  };

  return (
    <AdminLayout>
      <div className="tv-page-header">
        <div>
          <h1 style={{ fontSize: '1.5rem', marginBottom: '0.2rem' }}>User Management</h1>
          <p style={{ margin: 0, color: 'var(--secondary-text)', fontSize: '0.9rem' }}>
            Create accounts, assign stations and roles, or toggle account activation.
          </p>
        </div>
        <button type="button" className="tv-btn tv-btn-primary tv-btn-sm" onClick={() => setCreateOpen(true)}>
          + Create User
        </button>
      </div>

      <div className="tv-sheet-padded tv-filter-bar">
        <input
          type="search"
          className="tv-input"
          style={{ flex: 1, minWidth: 210 }}
          placeholder="Search by name, email, mobile, or badge..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select
          className="tv-select"
          style={{ width: 200 }}
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
        >
          <option value="">All Roles</option>
          <option value="CITIZEN">Citizen</option>
          <option value="POLICE_OFFICER">Police Officer</option>
          <option value="OC">Officer in Charge (OC)</option>
          <option value="SENIOR_AUTHORITY">Senior Authority — DC, Gulshan Division (DMP)</option>
          <option value="SYSTEM_ADMIN">System Administrator</option>
        </select>
      </div>

      <div className="tv-table-wrap">
        <table className="tv-table">
          <thead>
            <tr>
              <th>User &amp; Contact</th>
              <th>Roles</th>
              <th>Station / Badge</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => {
              const st = u.stationId ? state.stations.find((s) => s.id === u.stationId) : null;
              const roleNames = u.roles
                .map((rn) => state.roles.find((r) => r.name === rn)?.displayName || rn)
                .join(', ');
              return (
                <tr key={u.id}>
                  <td>
                    <div style={{ fontWeight: 600 }}>{u.fullName}</div>
                    <div className="mono" style={{ fontSize: '0.76rem', color: 'var(--secondary-text)' }}>
                      {u.email} · {u.mobile}
                    </div>
                  </td>
                  <td style={{ fontSize: '0.82rem' }}>{roleNames}</td>
                  <td style={{ fontSize: '0.82rem' }}>
                    <div>{st?.name || '—'}</div>
                    {u.badgeNumber && (
                      <div className="mono" style={{ fontSize: '0.74rem' }}>
                        {u.badgeNumber}
                      </div>
                    )}
                  </td>
                  <td>
                    <StatusStamp status={u.isActive ? 'ACTIVE' : 'CANCELLED'} />
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: '0.4rem' }}>
                      <button
                        type="button"
                        className="tv-btn tv-btn-secondary tv-btn-sm"
                        onClick={() => {
                          setEditTarget(u);
                          setEuRole(u.primaryRole);
                          setEuStn(u.stationId || '');
                        }}
                      >
                        Role / Station
                      </button>
                      <button
                        type="button"
                        className={`tv-btn tv-btn-sm ${u.isActive ? 'tv-btn-danger' : 'tv-btn-primary'}`}
                        onClick={() => {
                          if (u.id === user.id) {
                            showToast('Blocked', 'You cannot deactivate your own active admin session.', 'error');
                            return;
                          }
                          setToggleTarget(u);
                        }}
                      >
                        {u.isActive ? 'Deactivate' : 'Activate'}
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Create User Modal */}
      <Modal open={createOpen} title="Create User Account" onClose={() => setCreateOpen(false)}>
        <form onSubmit={handleCreateUser}>
          <div className="tv-field">
            <label className="tv-label" htmlFor="cu-name">
              Full Name <span className="tv-required">*</span>
            </label>
            <input
              id="cu-name"
              required
              className="tv-input"
              placeholder="e.g. Tariqul Islam"
              value={cuName}
              onChange={(e) => setCuName(e.target.value)}
            />
          </div>
          <div className="tv-grid-2">
            <div className="tv-field">
              <label className="tv-label" htmlFor="cu-email">
                Email <span className="tv-required">*</span>
              </label>
              <input
                id="cu-email"
                type="email"
                required
                className="tv-input"
                placeholder="user@truvox.demo"
                value={cuEmail}
                onChange={(e) => setCuEmail(e.target.value)}
              />
            </div>
            <div className="tv-field">
              <label className="tv-label" htmlFor="cu-mobile">
                Mobile <span className="tv-required">*</span>
              </label>
              <input
                id="cu-mobile"
                required
                className="tv-input"
                placeholder="017XXXXXXXX"
                value={cuMobile}
                onChange={(e) => setCuMobile(e.target.value)}
              />
            </div>
          </div>
          <div className="tv-grid-2">
            <div className="tv-field">
              <label className="tv-label" htmlFor="cu-role">
                Primary Role
              </label>
              <select
                id="cu-role"
                className="tv-select"
                value={cuRole}
                onChange={(e) => setCuRole(e.target.value as RoleName)}
              >
                <option value="CITIZEN">Citizen</option>
                <option value="POLICE_OFFICER">Police Officer</option>
                <option value="OC">Officer in Charge (OC)</option>
                <option value="SENIOR_AUTHORITY">Senior Authority — DC, Gulshan Division (DMP)</option>
                <option value="SYSTEM_ADMIN">System Administrator</option>
              </select>
            </div>
            <div className="tv-field">
              <label className="tv-label" htmlFor="cu-stn">
                Police Station
              </label>
              <select id="cu-stn" className="tv-select" value={cuStn} onChange={(e) => setCuStn(e.target.value)}>
                <option value="">None</option>
                {state.stations.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="tv-grid-2">
            <div className="tv-field">
              <label className="tv-label" htmlFor="cu-badge">
                Badge Number
              </label>
              <input
                id="cu-badge"
                className="tv-input mono"
                placeholder="e.g. DMP-VAT-SI-220"
                value={cuBadge}
                onChange={(e) => setCuBadge(e.target.value)}
              />
            </div>
            <div className="tv-field">
              <label className="tv-label" htmlFor="cu-desig">
                Designation
              </label>
              <input
                id="cu-desig"
                className="tv-input"
                placeholder="e.g. Sub-Inspector"
                value={cuDesig}
                onChange={(e) => setCuDesig(e.target.value)}
              />
            </div>
          </div>
          <div className="tv-field">
            <label className="tv-label" htmlFor="cu-pw">
              Password <span className="tv-required">*</span>
            </label>
            <input
              id="cu-pw"
              required
              minLength={6}
              className="tv-input"
              value={cuPw}
              onChange={(e) => setCuPw(e.target.value)}
            />
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
            <button type="button" className="tv-btn tv-btn-secondary" onClick={() => setCreateOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="tv-btn tv-btn-primary">
              Create User
            </button>
          </div>
        </form>
      </Modal>

      {/* Edit User Modal */}
      <Modal
        open={Boolean(editTarget)}
        title="Update Role & Station Assignment"
        onClose={() => setEditTarget(null)}
      >
        <form onSubmit={handleEditSubmit}>
          <div className="tv-field">
            <label className="tv-label" htmlFor="eu-role">
              Primary Role
            </label>
            <select
              id="eu-role"
              className="tv-select"
              value={euRole}
              onChange={(e) => setEuRole(e.target.value as RoleName)}
            >
              <option value="CITIZEN">Citizen</option>
              <option value="POLICE_OFFICER">Police Officer</option>
              <option value="OC">Officer in Charge (OC)</option>
              <option value="SENIOR_AUTHORITY">Senior Authority</option>
              <option value="SYSTEM_ADMIN">System Administrator</option>
            </select>
          </div>
          <div className="tv-field">
            <label className="tv-label" htmlFor="eu-stn">
              Assigned Station
            </label>
            <select id="eu-stn" className="tv-select" value={euStn} onChange={(e) => setEuStn(e.target.value)}>
              <option value="">None</option>
              {state.stations.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
            <button type="button" className="tv-btn tv-btn-secondary" onClick={() => setEditTarget(null)}>
              Cancel
            </button>
            <button type="submit" className="tv-btn tv-btn-primary">
              Save Changes
            </button>
          </div>
        </form>
      </Modal>

      {/* Toggle Status Modal */}
      <Modal
        open={Boolean(toggleTarget)}
        title="Confirm Account Status Change"
        onClose={() => setToggleTarget(null)}
      >
        <p style={{ fontSize: '0.9rem', color: 'var(--secondary-text)' }}>
          Are you sure you want to {toggleTarget?.isActive ? 'deactivate' : 'activate'}{' '}
          {toggleTarget?.fullName}?
        </p>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
          <button type="button" className="tv-btn tv-btn-secondary" onClick={() => setToggleTarget(null)}>
            Cancel
          </button>
          <button type="button" className="tv-btn tv-btn-primary" onClick={handleToggleConfirm}>
            Confirm
          </button>
        </div>
      </Modal>
    </AdminLayout>
  );
};
