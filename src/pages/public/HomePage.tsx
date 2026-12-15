import React from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { PublicLayout } from '../../layouts/PublicLayout';
import { getHomeRouteForRole, hasRole } from '../../services/authService';

export const HomePage: React.FC = () => {
  const { user, t } = useApp();
  useDocumentTitle('truVOX — Digital Police GD, FIR & Investigation Accountability System');

  const submitCtaTo = user
    ? hasRole(user, 'CITIZEN')
      ? '/citizen/submit-complaint'
      : getHomeRouteForRole(user.primaryRole)
    : '/register';

  return (
    <PublicLayout>
      {/* Hero Section */}
      <section style={{ background: 'var(--white)', borderBottom: 'var(--border-hairline)', padding: '3.5rem 0' }}>
        <div className="tv-container tv-hero-grid">
          <div>
            <div
              style={{
                display: 'inline-block',
                fontSize: '0.76rem',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.07em',
                color: 'var(--deep-teal)',
                background: 'var(--teal-bg)',
                padding: '0.28rem 0.65rem',
                borderRadius: 'var(--radius-xs)',
                marginBottom: '1rem'
              }}
            >
              truVOX · {t('brandTagline')}
            </div>
            <h1 style={{ fontSize: '2.35rem', marginBottom: '0.95rem', maxWidth: 640 }}>
              {t('heroHeadline')}
            </h1>
            <p style={{ fontSize: '1.04rem', color: 'var(--secondary-text)', maxWidth: 600, marginBottom: '1.5rem' }}>
              {t('heroSubtitle')}
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
              <Link to={submitCtaTo} className="tv-btn tv-btn-primary">
                <span>{t('submitComplaintCta')}</span> →
              </Link>
              <Link to="/track" className="tv-btn tv-btn-secondary">
                {t('trackComplaintCta')}
              </Link>
            </div>
            <p style={{ marginTop: '1.25rem', fontSize: '0.82rem', color: 'var(--secondary-text)', maxWidth: 580 }}>
              {t('gdNotice')}
            </p>
          </div>

          {/* Sample Record Architecture Card */}
          <div className="tv-sheet-padded" style={{ background: '#FAF9F6', borderTop: '3px solid var(--ink-navy)' }}>
            <div
              style={{
                fontSize: '0.75rem',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                color: 'var(--secondary-text)',
                marginBottom: '0.75rem'
              }}
            >
              Sample Record Architecture
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem', fontSize: '0.86rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: 'var(--border-hairline)', paddingBottom: '0.5rem' }}>
                <span style={{ color: 'var(--secondary-text)' }}>Complaint Reference</span>
                <span className="mono" style={{ fontWeight: 600 }}>TRV-2026-000001</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: 'var(--border-hairline)', paddingBottom: '0.5rem' }}>
                <span style={{ color: 'var(--secondary-text)' }}>Case Separation</span>
                <span className="mono" style={{ fontWeight: 600 }}>TRV-CASE-2026-000001</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: 'var(--border-hairline)', paddingBottom: '0.5rem' }}>
                <span style={{ color: 'var(--secondary-text)' }}>Evidence Fingerprint</span>
                <span className="mono" style={{ fontWeight: 600, color: 'var(--success)' }}>SHA-256 MATCH</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--secondary-text)' }}>Visit Confirmation</span>
                <span className="mono" style={{ fontWeight: 600 }}>GPS + Timestamp + OTP (Simulated)</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How truVOX Works (4-Step Workflow) */}
      <section className="tv-container" style={{ padding: '2.75rem 1.25rem' }}>
        <h2 style={{ fontSize: '1.5rem', marginBottom: '0.4rem' }}>How truVOX Works</h2>
        <p style={{ color: 'var(--secondary-text)', marginBottom: '1.5rem', maxWidth: 650 }}>
          A structured accountability workflow separating citizen submissions, officer case review, evidence integrity checks, and senior SLA oversight.
        </p>

        <div className="tv-sheet tv-workflow-grid">
          <div style={{ padding: '1.35rem', borderRight: 'var(--border-hairline)', borderBottom: 'var(--border-hairline)' }}>
            <div className="mono" style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--deep-teal)', marginBottom: '0.4rem' }}>
              STEP 01
            </div>
            <h3 style={{ fontSize: '1.04rem', marginBottom: '0.4rem' }}>Submit &amp; Hash Evidence</h3>
            <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--secondary-text)' }}>
              Citizens file general complaints or GD-related requests. Selected files are hashed locally in the browser using Web Crypto SHA-256.
            </p>
          </div>
          <div style={{ padding: '1.35rem', borderRight: 'var(--border-hairline)', borderBottom: 'var(--border-hairline)' }}>
            <div className="mono" style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--deep-teal)', marginBottom: '0.4rem' }}>
              STEP 02
            </div>
            <h3 style={{ fontSize: '1.04rem', marginBottom: '0.4rem' }}>Authorized Officer Review</h3>
            <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--secondary-text)' }}>
              Officers review complaints, request clarification when needed, and open formal cases, GD entries, or FIR records only through authorized workflows.
            </p>
          </div>
          <div style={{ padding: '1.35rem', borderRight: 'var(--border-hairline)', borderBottom: 'var(--border-hairline)' }}>
            <div className="mono" style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--deep-teal)', marginBottom: '0.4rem' }}>
              STEP 03
            </div>
            <h3 style={{ fontSize: '1.04rem', marginBottom: '0.4rem' }}>Tracked Timeline &amp; Visits</h3>
            <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--secondary-text)' }}>
              Citizen-visible milestones appear in a chronological ledger while internal notes remain protected. Field visits log simulated GPS, timestamps, and confirmation OTP.
            </p>
          </div>
          <div style={{ padding: '1.35rem', borderBottom: 'var(--border-hairline)' }}>
            <div className="mono" style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--deep-teal)', marginBottom: '0.4rem' }}>
              STEP 04
            </div>
            <h3 style={{ fontSize: '1.04rem', marginBottom: '0.4rem' }}>Configurable SLA Oversight</h3>
            <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--secondary-text)' }}>
              Configurable deadline checks trigger reminder and escalation alerts to supervising officers and senior authorities.
            </p>
          </div>
        </div>
      </section>

      {/* Capability Pillars */}
      <section className="tv-container" style={{ paddingBottom: '2rem' }}>
        <div className="tv-pillars-grid">
          <div className="tv-sheet-padded">
            <h3 style={{ fontSize: '1.05rem', color: 'var(--deep-teal)' }}>Evidence Integrity Verification</h3>
            <p style={{ fontSize: '0.88rem', color: 'var(--secondary-text)', margin: 0 }}>
              Selected evidence files are hashed with browser Web Crypto SHA-256 and compared against stored digests to detect file-byte modifications.
            </p>
          </div>
          <div className="tv-sheet-padded">
            <h3 style={{ fontSize: '1.05rem', color: 'var(--amber)' }}>Configurable SLA &amp; Escalations</h3>
            <p style={{ fontSize: '0.88rem', color: 'var(--secondary-text)', margin: 0 }}>
              Administrators configure category-specific target durations and multi-level escalation thresholds without claiming statutory deadlines.
            </p>
          </div>
          <div className="tv-sheet-padded">
            <h3 style={{ fontSize: '1.05rem', color: 'var(--ink-navy)' }}>Confidential Accountability Reporting</h3>
            <p style={{ fontSize: '0.88rem', color: 'var(--secondary-text)', margin: 0 }}>
              Citizens can report delays or misconduct through a restricted workflow accessible only to explicitly authorized senior reviewers, with every view audited.
            </p>
          </div>
          <div className="tv-sheet-padded">
            <h3 style={{ fontSize: '1.05rem', color: 'var(--success)' }}>Clear Legal Distinctions</h3>
            <p style={{ fontSize: '0.88rem', color: 'var(--secondary-text)', margin: 0 }}>
              truVOX does not decide guilt, replace investigating officers, or automatically convert citizen complaints into official GDs or FIRs.
            </p>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
};
