import React, { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { Modal } from '../../components/modals/Modal';
import { useApp } from '../../context/AppContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { PublicLayout } from '../../layouts/PublicLayout';
import { getHomeRouteForRole } from '../../services/authService';
import { appendAudit, getState, updateState } from '../../services/storage';

const ROLE_PROFILES = [
  { label: 'Citizen', email: 'citizen@truvox.demo' },
  { label: 'Police Officer (IO)', email: 'officer@truvox.demo' },
  { label: 'Officer in Charge (OC)', email: 'oc@truvox.demo' },
  { label: 'Senior Authority (DC Gulshan)', email: 'sp@truvox.demo' },
  { label: 'System Admin', email: 'admin@truvox.demo' }
];

export const LoginPage: React.FC = () => {
  const { user, login, refreshState, showToast, t } = useApp();
  const navigate = useNavigate();
  useDocumentTitle('Sign In — truVOX');

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Simulated Password Reset Modal
  const [resetOpen, setResetOpen] = useState(false);
  const [resetStep, setResetStep] = useState<1 | 2>(1);
  const [resetEmail, setResetEmail] = useState('');
  const [generatedOtp, setGeneratedOtp] = useState('');
  const [otpInput, setOtpInput] = useState('');
  const [newPw, setNewPw] = useState('');
  const [confirmPw, setConfirmPw] = useState('');

  if (user) {
    return <Navigate to={getHomeRouteForRole(user.primaryRole)} replace />;
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    try {
      const signedIn = login(email, password);
      showToast('Signed in', `Welcome back, ${signedIn.fullName}`, 'success');
      navigate(getHomeRouteForRole(signedIn.primaryRole));
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to sign in');
    }
  };

  const handleRequestOtp = () => {
    const clean = resetEmail.trim().toLowerCase();
    const state = getState();
    const found = state.users.find((u) => u.email.toLowerCase() === clean);
    if (!found) {
      showToast('Not Found', 'No account matches that email.', 'error');
      return;
    }
    const otp = String(Math.floor(100000 + Math.random() * 900000));
    setGeneratedOtp(otp);
    setResetStep(2);
  };

  const handleResetSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (otpInput.trim() !== generatedOtp) {
      showToast('Invalid OTP', 'Simulated OTP does not match.', 'error');
      return;
    }
    if (newPw !== confirmPw) {
      showToast('Mismatch', 'Passwords do not match.', 'error');
      return;
    }
    const clean = resetEmail.trim().toLowerCase();
    updateState((s) => {
      const u = s.users.find((item) => item.email.toLowerCase() === clean);
      if (u) {
        u.password = newPw;
        appendAudit(s, {
          actor: u,
          action: 'PASSWORD_RESET_SIMULATED',
          entityType: 'User',
          entityId: u.id,
          entityReference: u.email
        });
      }
    });
    refreshState();
    setResetOpen(false);
    setOtpInput('');
    setNewPw('');
    setConfirmPw('');
    showToast('Password Reset', 'Password updated locally. You can now sign in.', 'success');
  };

  return (
    <PublicLayout>
      <div className="tv-container" style={{ paddingTop: '2.25rem', paddingBottom: '2.5rem', maxWidth: 540 }}>
        <div className="tv-sheet-padded" style={{ borderTop: '3px solid var(--ink-navy)' }}>
          <h1 style={{ fontSize: '1.45rem', marginBottom: '0.25rem' }}>{t('signInTitle')}</h1>
          <p style={{ fontSize: '0.88rem', color: 'var(--secondary-text)', margin: '0 0 1rem 0' }}>
            {t('signInSub')}
          </p>

          {errorMsg && (
            <div className="tv-notice tv-notice-danger" role="alert" style={{ marginBottom: '1rem' }}>
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="tv-field">
              <label className="tv-label" htmlFor="login-email">
                {t('emailLabel')} <span className="tv-required">*</span>
              </label>
              <input
                id="login-email"
                type="email"
                required
                className="tv-input"
                placeholder="name@truvox.demo"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div className="tv-field">
              <label className="tv-label" htmlFor="login-password">
                {t('passwordLabel')} <span className="tv-required">*</span>
              </label>
              <input
                id="login-password"
                type="password"
                required
                className="tv-input"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <button
                type="button"
                className="tv-btn tv-btn-ghost tv-btn-sm"
                style={{ paddingLeft: 0 }}
                onClick={() => {
                  setResetStep(1);
                  setResetOpen(true);
                }}
              >
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                    <path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4" />
                  </svg>{' '}
                  Forgot password?
                </span>
              </button>
              <Link to="/register" style={{ fontSize: '0.85rem', fontWeight: 600 }}>
                New citizen? Register
              </Link>
            </div>

            <button type="submit" className="tv-btn tv-btn-primary" style={{ width: '100%' }}>
              {t('login')}
            </button>
          </form>

          <hr className="tv-divider" />
          <div style={{ fontSize: '0.82rem', color: 'var(--secondary-text)' }}>
            <strong style={{ color: 'var(--ink-navy)', display: 'block', marginBottom: '0.45rem' }}>
              {t('quickDemoHeading')}
            </strong>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(210px,1fr))', gap: '0.45rem' }}>
              {ROLE_PROFILES.map((profile) => (
                <button
                  key={profile.email}
                  type="button"
                  className="tv-btn tv-btn-secondary tv-btn-sm"
                  style={{ justifyContent: 'flex-start', textAlign: 'left', padding: '0.45rem 0.65rem' }}
                  onClick={() => {
                    setEmail(profile.email);
                    setPassword('Demo@123');
                    setErrorMsg('');
                  }}
                >
                  <span>
                    <strong style={{ display: 'block', color: 'var(--ink-navy)' }}>{profile.label}</strong>
                    <span className="mono" style={{ fontSize: '0.72rem', color: 'var(--secondary-text)' }}>
                      {profile.email}
                    </span>
                  </span>
                </button>
              ))}
            </div>
            <p style={{ margin: '0.65rem 0 0 0', fontSize: '0.75rem' }}>
              Selecting a role profile fills the local credential fields (<span className="mono">Demo@123</span>). Authentication runs locally in the browser and is not connected to official police servers.
            </p>
          </div>
        </div>
      </div>

      <Modal
        open={resetOpen}
        title="Reset Password (Simulated Local OTP)"
        onClose={() => setResetOpen(false)}
        ariaLabel="Reset Password"
      >
        {resetStep === 1 ? (
          <div>
            <p style={{ fontSize: '0.86rem', color: 'var(--secondary-text)' }}>
              Enter your registered email to generate a simulated reset OTP. A frontend-only OTP does not verify real identity or send SMS/email.
            </p>
            <div className="tv-field">
              <label className="tv-label" htmlFor="reset-email">
                Email
              </label>
              <input
                id="reset-email"
                type="email"
                className="tv-input"
                placeholder="citizen@truvox.demo"
                value={resetEmail}
                onChange={(e) => setResetEmail(e.target.value)}
              />
            </div>
            <button type="button" className="tv-btn tv-btn-primary" onClick={handleRequestOtp}>
              Generate Simulated OTP
            </button>
          </div>
        ) : (
          <form onSubmit={handleResetSubmit}>
            <div className="tv-notice tv-notice-amber" style={{ marginBottom: '0.9rem' }}>
              Simulated OTP: <strong className="mono">{generatedOtp}</strong>
            </div>
            <div className="tv-field">
              <label className="tv-label" htmlFor="reset-otp">
                6-Digit Simulated OTP
              </label>
              <input
                id="reset-otp"
                type="text"
                maxLength={6}
                required
                className="tv-input mono"
                value={otpInput}
                onChange={(e) => setOtpInput(e.target.value)}
              />
            </div>
            <div className="tv-field">
              <label className="tv-label" htmlFor="reset-new-pw">
                New Password
              </label>
              <input
                id="reset-new-pw"
                type="password"
                required
                minLength={6}
                className="tv-input"
                value={newPw}
                onChange={(e) => setNewPw(e.target.value)}
              />
            </div>
            <div className="tv-field">
              <label className="tv-label" htmlFor="reset-confirm-pw">
                Confirm New Password
              </label>
              <input
                id="reset-confirm-pw"
                type="password"
                required
                minLength={6}
                className="tv-input"
                value={confirmPw}
                onChange={(e) => setConfirmPw(e.target.value)}
              />
            </div>
            <button type="submit" className="tv-btn tv-btn-primary">
              Update Password
            </button>
          </form>
        )}
      </Modal>
    </PublicLayout>
  );
};
