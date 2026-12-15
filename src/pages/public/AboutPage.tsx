import React from 'react';
import { Link } from 'react-router-dom';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { PublicLayout } from '../../layouts/PublicLayout';

export const AboutPage: React.FC = () => {
  useDocumentTitle('About & System Scope — truVOX');

  return (
    <PublicLayout>
      <div className="tv-container" style={{ paddingTop: '2rem', paddingBottom: '2rem', maxWidth: 880 }}>
        <h1 style={{ fontSize: '1.85rem', marginBottom: '0.5rem' }}>About truVOX &amp; System Scope</h1>
        <p style={{ color: 'var(--secondary-text)', marginBottom: '1.5rem' }}>
          truVOX ("Every Voice Deserves Accountability.") is a university Software Engineering Lab frontend application demonstrating digital complaint tracking, case management, Web Crypto evidence hashing, and accountability workflows. It is not an official Bangladesh Police system.
        </p>

        <div className="tv-sheet-padded" style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
          <div>
            <h2 style={{ fontSize: '1.12rem' }}>1. GD Requests, Complaints, and FIRs Are Distinct</h2>
            <p style={{ fontSize: '0.92rem', margin: 0 }}>
              A citizen submission in truVOX creates a complaint or GD-related request reference (<span className="mono">TRV-YYYY-NNNNNN</span>). It never automatically creates an official GD or FIR. Separate General Diary entries (<span className="mono">TRV-GD-YYYY-NNNNNN</span>) and FIR reference records (<span className="mono">TRV-FIR-YYYY-NNNNNN</span>) can only be recorded by authorized police personnel following formal review.
            </p>
          </div>
          <hr className="tv-divider" style={{ margin: 0 }} />
          <div>
            <h2 style={{ fontSize: '1.12rem' }}>2. Administrative Workflow Simulation — Not a Legal Decision Engine</h2>
            <p style={{ fontSize: '0.92rem', margin: 0 }}>
              truVOX tracks administrative workflows, configurable SLA deadlines, and communication. It does not determine whether an offense occurred, determine guilt or innocence, or integrate with official Bangladesh Police servers.
            </p>
          </div>
          <hr className="tv-divider" style={{ margin: 0 }} />
          <div>
            <h2 style={{ fontSize: '1.12rem' }}>3. What SHA-256 Integrity Verification Proves (and Does Not)</h2>
            <p style={{ fontSize: '0.92rem', margin: 0 }}>
              When evidence is attached, the browser computes a SHA-256 digest from the selected file bytes via Web Crypto API and stores only metadata and the hash in localStorage. Re-verifying detects whether a compared file has identical bytes. Matching SHA-256 hashes do not independently prove pre-upload authenticity, and a frontend-only application cannot guarantee immutable server-side evidence storage.
            </p>
          </div>
          <hr className="tv-divider" style={{ margin: 0 }} />
          <div>
            <h2 style={{ fontSize: '1.12rem' }}>4. Simulated Visit Verification (GPS + Timestamp + OTP)</h2>
            <p style={{ fontSize: '0.92rem', margin: 0 }}>
              Browser geolocation may be spoofed, denied, or unavailable. GPS alone does not prove physical presence, and a client-side OTP without an SMS gateway is not real identity verification. All visit check-in and OTP steps are explicitly simulated in the frontend.
            </p>
          </div>
          <hr className="tv-divider" style={{ margin: 0 }} />
          <div>
            <h2 style={{ fontSize: '1.12rem' }}>5. Confidentiality Is Not Anonymity</h2>
            <p style={{ fontSize: '0.92rem', margin: 0 }}>
              Confidential reports restrict visibility away from regular officer queues and System Administrators, and every senior review access is logged. However, confidential reporting records the submitting citizen account and does not provide anonymous submission.
            </p>
          </div>
          <hr className="tv-divider" style={{ margin: 0 }} />
          <div>
            <h2 style={{ fontSize: '1.12rem' }}>6. Local Context: Vatara Police Station &amp; DMP Gulshan Division</h2>
            <p style={{ fontSize: '0.88rem', color: 'var(--secondary-text)', marginBottom: '0.75rem' }}>
              For local context around Notun Bazar, Pragati Sarani, Vatara, Bashundhara R/A, Badda, and Gulshan, station reference details reflect published Dhaka Metropolitan Police (DMP) contact directories (verified 12 Dec 2026). Citizen and supporting officer accounts remain fictional simulation profiles.
            </p>
            <div className="tv-table-wrap">
              <table className="tv-table">
                <thead>
                  <tr>
                    <th>Unit / Desk</th>
                    <th>Official Address / Scope</th>
                    <th>Published DMP Contact</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>
                      <strong>Vatara Police Station</strong>
                    </td>
                    <td>Progoti Soroni, Gulshan Notun Bazar, Vatara, Dhaka</td>
                    <td className="mono" style={{ fontSize: '0.8rem' }}>
                      OC: 01320-041584 · Inv: 01320-041585 · Ops: 01320-041586 · Duty: 01320-041591 · ocvatara@dmp.gov.bd
                    </td>
                  </tr>
                  <tr>
                    <td>
                      <strong>Badda &amp; Gulshan Stations</strong>
                    </td>
                    <td>Neighboring DMP Gulshan Division Thanas</td>
                    <td className="mono" style={{ fontSize: '0.8rem' }}>
                      Badda Duty: 01320-041507 (OC: 01320-041500) · Gulshan Duty: 01320-041479 (OC: 01320-041472)
                    </td>
                  </tr>
                  <tr>
                    <td>
                      <strong>DC, Gulshan Division (DMP)</strong>
                    </td>
                    <td>Division Supervisory Authority</td>
                    <td className="mono" style={{ fontSize: '0.8rem' }}>
                      Mobile: 01320-041420 · Office: 2222280072 · dcgulshan@dmp.gov.bd
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p style={{ fontSize: '0.78rem', color: 'var(--secondary-text)', margin: '0.65rem 0 0 0' }}>
              Primary DMP sources:{' '}
              <a href="https://dmp.gov.bd/contact-us/" target="_blank" rel="noopener noreferrer">
                dmp.gov.bd/contact-us
              </a>{' '}
              and{' '}
              <a href="https://dmp.gov.bd/find-your-local-police/" target="_blank" rel="noopener noreferrer">
                dmp.gov.bd/find-your-local-police
              </a>
              . Officer postings change periodically; always verify live official postings before contacting authorities.
            </p>
          </div>
        </div>

        <div style={{ marginTop: '1.25rem', display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          <Link to="/track" className="tv-btn tv-btn-secondary">
            Track a Complaint
          </Link>
          <Link to="/login" className="tv-btn tv-btn-primary">
            Sign In to Portal
          </Link>
        </div>
      </div>
    </PublicLayout>
  );
};
