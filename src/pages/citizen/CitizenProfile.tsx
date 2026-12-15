import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { CitizenLayout } from '../../layouts/CitizenLayout';
import { appendAudit, getState, updateState } from '../../services/storage';

export const CitizenProfile: React.FC = () => {
  const { user, refreshState, showToast } = useApp();
  useDocumentTitle('Account Profile — truVOX');

  const [fullName, setFullName] = useState(user?.fullName || '');
  const [mobile, setMobile] = useState(user?.mobile || '');
  const [address, setAddress] = useState(user?.address || '');

  const [curPw, setCurPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [confPw, setConfPw] = useState('');

  if (!user) return null;

  const handleProfileSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateState((s) => {
      const u = s.users.find((item) => item.id === user.id);
      if (u) {
        u.fullName = fullName.trim();
        u.mobile = mobile.trim();
        u.address = address.trim() || null;
        appendAudit(s, {
          actor: user,
          action: 'PROFILE_UPDATED',
          entityType: 'User',
          entityId: u.id,
          entityReference: u.email
        });
      }
    });
    refreshState();
    showToast('Profile Updated', 'Your permitted profile fields were saved locally.', 'success');
  };

  const handlePasswordChange = (e: React.FormEvent) => {
    e.preventDefault();
    const state = getState();
    const u = state.users.find((item) => item.id === user.id);
    if (!u || u.password !== curPw) {
      showToast('Incorrect Password', 'Current password does not match.', 'error');
      return;
    }
    if (newPw !== confPw) {
      showToast('Mismatch', 'New passwords do not match.', 'error');
      return;
    }
    updateState((s) => {
      const target = s.users.find((item) => item.id === user.id);
      if (target) target.password = newPw;
    });
    setCurPw('');
    setNewPw('');
    setConfPw('');
    refreshState();
    showToast('Password Changed', 'Your account password has been updated locally.', 'success');
  };

  return (
    <CitizenLayout>
      <div style={{ maxWidth: 820 }}>
        <h1 style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>Account Profile</h1>
        <div className="tv-split-grid">
          <form onSubmit={handleProfileSave} className="tv-sheet-padded">
            <h2 style={{ fontSize: '1.08rem', marginBottom: '0.85rem' }}>Personal Information</h2>
            <div className="tv-field">
              <label className="tv-label" htmlFor="prof-email">
                Email
              </label>
              <input id="prof-email" type="email" className="tv-input" value={user.email} disabled />
            </div>
            <div className="tv-field">
              <label className="tv-label" htmlFor="prof-name">
                Full Name
              </label>
              <input
                id="prof-name"
                type="text"
                required
                minLength={2}
                className="tv-input"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
              />
            </div>
            <div className="tv-field">
              <label className="tv-label" htmlFor="prof-mobile">
                Mobile Number
              </label>
              <input
                id="prof-mobile"
                type="tel"
                required
                className="tv-input"
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
              />
            </div>
            <div className="tv-field">
              <label className="tv-label" htmlFor="prof-addr">
                Address
              </label>
              <input
                id="prof-addr"
                type="text"
                className="tv-input"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
              />
            </div>
            <button type="submit" className="tv-btn tv-btn-primary">
              Save Profile
            </button>
          </form>

          <form onSubmit={handlePasswordChange} className="tv-sheet-padded">
            <h2 style={{ fontSize: '1.08rem', marginBottom: '0.85rem' }}>Change Password</h2>
            <div className="tv-field">
              <label className="tv-label" htmlFor="pw-cur">
                Current Password
              </label>
              <input
                id="pw-cur"
                type="password"
                required
                className="tv-input"
                value={curPw}
                onChange={(e) => setCurPw(e.target.value)}
              />
            </div>
            <div className="tv-field">
              <label className="tv-label" htmlFor="pw-new">
                New Password
              </label>
              <input
                id="pw-new"
                type="password"
                required
                minLength={6}
                className="tv-input"
                value={newPw}
                onChange={(e) => setNewPw(e.target.value)}
              />
            </div>
            <div className="tv-field">
              <label className="tv-label" htmlFor="pw-conf">
                Confirm New Password
              </label>
              <input
                id="pw-conf"
                type="password"
                required
                minLength={6}
                className="tv-input"
                value={confPw}
                onChange={(e) => setConfPw(e.target.value)}
              />
            </div>
            <button type="submit" className="tv-btn tv-btn-secondary">
              Update Password
            </button>
          </form>
        </div>
      </div>
    </CitizenLayout>
  );
};
