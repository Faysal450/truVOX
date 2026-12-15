import React, { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { PublicLayout } from '../../layouts/PublicLayout';
import { getHomeRouteForRole } from '../../services/authService';

export const RegisterPage: React.FC = () => {
  const { user, registerCitizen, showToast } = useApp();
  const navigate = useNavigate();
  useDocumentTitle('Citizen Registration — truVOX');

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [mobile, setMobile] = useState('');
  const [address, setAddress] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [consent, setConsent] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  if (user) {
    return <Navigate to={getHomeRouteForRole(user.primaryRole)} replace />;
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (fullName.trim().length < 2) {
      setErrorMsg('Full name must be at least 2 characters.');
      return;
    }
    if (!/^\+?[0-9-]{8,16}$/.test(mobile.trim())) {
      setErrorMsg('Enter a valid mobile number (8-15 digits).');
      return;
    }
    if (password.length < 8 || !/[A-Z]/.test(password) || !/[a-z]/.test(password) || !/[0-9]/.test(password)) {
      setErrorMsg('Password must be at least 8 characters and include uppercase, lowercase, and a number.');
      return;
    }
    if (password !== confirmPassword) {
      setErrorMsg('Passwords do not match.');
      return;
    }
    if (!consent) {
      setErrorMsg('Please accept the privacy and scope notice to register.');
      return;
    }

    try {
      registerCitizen({ fullName, email, mobile, address, password });
      showToast('Account Created', 'Welcome to the truVOX citizen portal.', 'success');
      navigate('/citizen/dashboard');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Registration failed');
    }
  };

  return (
    <PublicLayout>
      <div className="tv-container" style={{ paddingTop: '2rem', paddingBottom: '2.5rem', maxWidth: 540 }}>
        <div className="tv-sheet-padded" style={{ borderTop: '3px solid var(--deep-teal)' }}>
          <h1 style={{ fontSize: '1.45rem', marginBottom: '0.25rem' }}>Citizen Registration</h1>
          <p style={{ fontSize: '0.88rem', color: 'var(--secondary-text)', marginBottom: '1.15rem' }}>
            Create a truVOX citizen account to submit complaints, compute SHA-256 evidence hashes, and track authorized updates.
          </p>

          {errorMsg && (
            <div className="tv-notice tv-notice-danger" role="alert" style={{ marginBottom: '1rem' }}>
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="tv-field">
              <label className="tv-label" htmlFor="reg-name">
                Full Name <span className="tv-required">*</span>
              </label>
              <input
                id="reg-name"
                type="text"
                required
                className="tv-input"
                placeholder="e.g. Nadia Rahman"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
              />
            </div>

            <div className="tv-grid-2">
              <div className="tv-field">
                <label className="tv-label" htmlFor="reg-email">
                  Email <span className="tv-required">*</span>
                </label>
                <input
                  id="reg-email"
                  type="email"
                  required
                  className="tv-input"
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <div className="tv-field">
                <label className="tv-label" htmlFor="reg-mobile">
                  Mobile Number <span className="tv-required">*</span>
                </label>
                <input
                  id="reg-mobile"
                  type="tel"
                  required
                  className="tv-input"
                  placeholder="017XXXXXXXX"
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                />
              </div>
            </div>

            <div className="tv-field">
              <label className="tv-label" htmlFor="reg-address">
                Address (Optional)
              </label>
              <input
                id="reg-address"
                type="text"
                className="tv-input"
                placeholder="e.g. House 18, Bashundhara R/A, Vatara, Dhaka"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
              />
            </div>

            <div className="tv-grid-2">
              <div className="tv-field">
                <label className="tv-label" htmlFor="reg-password">
                  Password <span className="tv-required">*</span>
                </label>
                <input
                  id="reg-password"
                  type="password"
                  required
                  className="tv-input"
                  placeholder="Min 8 chars, upper, lower, number"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
              <div className="tv-field">
                <label className="tv-label" htmlFor="reg-confirm">
                  Confirm Password <span className="tv-required">*</span>
                </label>
                <input
                  id="reg-confirm"
                  type="password"
                  required
                  className="tv-input"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                />
              </div>
            </div>

            <label style={{ display: 'flex', alignItems: 'flex-start', gap: '0.55rem', fontSize: '0.84rem', marginBottom: '1.15rem', cursor: 'pointer' }}>
              <input
                type="checkbox"
                style={{ marginTop: 3 }}
                checked={consent}
                onChange={(e) => setConsent(e.target.checked)}
              />
              <span>
                I acknowledge that truVOX is a university software engineering application, that submitting a complaint does not automatically register an official GD or FIR, and that records persist locally in browser storage.
              </span>
            </label>

            <button type="submit" className="tv-btn tv-btn-primary" style={{ width: '100%' }}>
              Create Citizen Account
            </button>
          </form>

          <p style={{ marginTop: '1rem', fontSize: '0.85rem', textAlign: 'center', marginBottom: 0 }}>
            Already registered? <Link to="/login">Sign in</Link>
          </p>
        </div>
      </div>
    </PublicLayout>
  );
};
