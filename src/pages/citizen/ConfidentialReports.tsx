import React, { useState } from 'react';
import { ReferencePill, StatusStamp } from '../../components/common/StatusBadges';
import { useApp } from '../../context/AppContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { CitizenLayout } from '../../layouts/CitizenLayout';
import {
  computeFileSha256,
  formatDate,
  validateEvidenceFile
} from '../../services/featureService';
import {
  appendAudit,
  generateId,
  nextFormattedReference,
  pushNotification,
  updateState
} from '../../services/storage';
import type { ConfidentialAttachment, ConfidentialReport } from '../../types/truvox';

export const ConfidentialReports: React.FC = () => {
  const { user, state, refreshState, showToast } = useApp();
  useDocumentTitle('Confidential Reports — truVOX');

  const [formOpen, setFormOpen] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const [category, setCategory] = useState('Suspected Misconduct');
  const [relatedRef, setRelatedRef] = useState('');
  const [incidentDate, setIncidentDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [incidentLocation, setIncidentLocation] = useState('');
  const [description, setDescription] = useState('');
  const [fileObj, setFileObj] = useState<File | null>(null);
  const [acknowledged, setAcknowledged] = useState(false);

  if (!user) return null;

  const items = state.confidentialReports
    .filter((r) => r.reporterId === user.id)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  const detail = selectedId ? items.find((r) => r.id === selectedId) || null : null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    let attachment: ConfidentialAttachment | null = null;
    if (fileObj) {
      const check = validateEvidenceFile(fileObj);
      if (!check.ok) {
        showToast('Attachment Rejected', check.error || 'Invalid file', 'error');
        return;
      }
      const hash = await computeFileSha256(fileObj);
      attachment = {
        id: generateId('catt'),
        originalFilename: fileObj.name,
        mimeType: fileObj.type || 'application/octet-stream',
        fileSizeBytes: fileObj.size,
        sha256Hash: hash,
        createdAt: new Date().toISOString()
      };
    }

    const created = updateState((s) => {
      const referenceId = nextFormattedReference(
        'TRV-CONF',
        s.confidentialReports.map((r) => r.referenceId)
      );
      const now = new Date().toISOString();
      const report: ConfidentialReport = {
        id: generateId('conf'),
        referenceId,
        reporterId: user.id,
        category,
        relatedCaseReference: relatedRef.trim() || null,
        incidentDate: new Date(incidentDate).toISOString(),
        incidentLocation: incidentLocation.trim(),
        description: description.trim(),
        status: 'SUBMITTED',
        assignedReviewerId: null,
        isDemoData: false,
        createdAt: now,
        updatedAt: now,
        attachments: attachment ? [attachment] : [],
        reviews: []
      };
      s.confidentialReports.unshift(report);
      pushNotification(s, {
        recipientId: user.id,
        title: `Confidential Report Recorded (${report.referenceId})`,
        message: `Your confidential submission has been recorded under reference ${report.referenceId}.`,
        category: 'CONFIDENTIAL_REPORT',
        relatedType: 'CONFIDENTIAL_REPORT',
        relatedId: report.id,
        relatedReference: report.referenceId
      });
      appendAudit(s, {
        actor: user,
        action: 'CONFIDENTIAL_REPORT_SUBMITTED',
        entityType: 'ConfidentialComplaint',
        entityId: report.id,
        entityReference: report.referenceId
      });
      return report;
    });

    setRelatedRef('');
    setIncidentLocation('');
    setDescription('');
    setFileObj(null);
    setAcknowledged(false);
    setFormOpen(false);
    setSelectedId(created.id);
    showToast('Confidential Report Submitted', `Reference ${created.referenceId} recorded.`, 'success');
    refreshState();
  };

  return (
    <CitizenLayout>
      <div className="tv-page-header">
        <div>
          <h1 style={{ fontSize: '1.5rem', marginBottom: '0.2rem' }}>Confidential Accountability Reports</h1>
          <p style={{ margin: 0, color: 'var(--secondary-text)', fontSize: '0.88rem' }}>
            Report suspected misconduct, requests for unofficial payments, or unjustified delays. Restricted to authorized senior reviewers and audited.
          </p>
        </div>
        <button
          type="button"
          className="tv-btn tv-btn-primary"
          onClick={() => setFormOpen((prev) => !prev)}
        >
          {formOpen ? 'Close Form' : 'New Confidential Report'}
        </button>
      </div>

      <div className="tv-notice" style={{ marginBottom: '1rem' }}>
        <strong>Confidentiality Notice (Not Anonymous):</strong> Confidential does NOT mean anonymous. This workflow records your reporter account under strict role-based access control rather than claiming anonymity. Ordinary officers and System Administrators do not receive access to report contents.
      </div>

      {formOpen && (
        <form
          onSubmit={handleSubmit}
          className="tv-sheet-padded"
          style={{ marginBottom: '1.25rem', borderTop: '3px solid var(--ink-navy)' }}
        >
          <h2 style={{ fontSize: '1.1rem', marginBottom: '0.85rem' }}>Submit Confidential Report</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(220px,1fr))', gap: '0.85rem' }}>
            <div className="tv-field">
              <label className="tv-label" htmlFor="conf-cat">
                Concern Category <span className="tv-required">*</span>
              </label>
              <select
                id="conf-cat"
                className="tv-select"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                <option value="Suspected Misconduct">Suspected Misconduct</option>
                <option value="Request for Unofficial Payment">Request for Unofficial Payment</option>
                <option value="Unnecessary Delays">Unnecessary Delays</option>
                <option value="Improper Behavior">Improper Behavior</option>
                <option value="Other Accountability Concern">Other Accountability Concern</option>
              </select>
            </div>
            <div className="tv-field">
              <label className="tv-label" htmlFor="conf-ref">
                Related Case / Complaint Reference (Optional)
              </label>
              <input
                id="conf-ref"
                type="text"
                className="tv-input mono"
                placeholder="e.g. TRV-CASE-2026-000001"
                value={relatedRef}
                onChange={(e) => setRelatedRef(e.target.value)}
              />
            </div>
            <div className="tv-field">
              <label className="tv-label" htmlFor="conf-date">
                Incident Date <span className="tv-required">*</span>
              </label>
              <input
                id="conf-date"
                type="date"
                required
                className="tv-input"
                value={incidentDate}
                onChange={(e) => setIncidentDate(e.target.value)}
              />
            </div>
          </div>

          <div className="tv-field">
            <label className="tv-label" htmlFor="conf-loc">
              Location / Station Desk <span className="tv-required">*</span>
            </label>
            <input
              id="conf-loc"
              type="text"
              required
              className="tv-input"
              placeholder="Station desk or area"
              value={incidentLocation}
              onChange={(e) => setIncidentLocation(e.target.value)}
            />
          </div>

          <div className="tv-field">
            <label className="tv-label" htmlFor="conf-desc">
              Detailed Account <span className="tv-required">*</span>
            </label>
            <textarea
              id="conf-desc"
              required
              minLength={20}
              className="tv-textarea"
              placeholder="Minimum 20 characters"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div className="tv-field">
            <label className="tv-label" htmlFor="conf-file">
              Supporting File Metadata (Optional — hashed via Web Crypto)
            </label>
            <input
              id="conf-file"
              type="file"
              accept=".jpg,.jpeg,.png,.pdf,.mp3,.wav,.mp4"
              className="tv-input"
              onChange={(e) => setFileObj(e.target.files?.[0] || null)}
            />
          </div>

          <label style={{ display: 'flex', gap: '0.5rem', fontSize: '0.84rem', marginBottom: '1rem', cursor: 'pointer' }}>
            <input
              type="checkbox"
              required
              checked={acknowledged}
              onChange={(e) => setAcknowledged(e.target.checked)}
            />
            I understand that this report is confidentially restricted to authorized senior oversight reviewers (not anonymous).
          </label>

          <button type="submit" className="tv-btn tv-btn-primary">
            Submit Confidential Report
          </button>
        </form>
      )}

      {items.length === 0 ? (
        <div className="tv-sheet tv-empty-state">
          <h4 style={{ color: 'var(--ink-navy)' }}>No confidential reports submitted.</h4>
          <p style={{ margin: 0, fontSize: '0.9rem' }}>
            You can submit a restricted accountability report if you experience misconduct or unjustified delays.
          </p>
        </div>
      ) : (
        <div className="tv-split-grid">
          <div className="tv-table-wrap">
            <table className="tv-table">
              <thead>
                <tr>
                  <th>Reference</th>
                  <th>Category</th>
                  <th>Status</th>
                  <th>Submitted</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {items.map((r) => (
                  <tr key={r.id}>
                    <td>
                      <ReferencePill reference={r.referenceId} />
                    </td>
                    <td>{r.category}</td>
                    <td>
                      <StatusStamp status={r.status} />
                    </td>
                    <td className="mono" style={{ fontSize: '0.78rem' }}>
                      {formatDate(r.createdAt)}
                    </td>
                    <td>
                      <button
                        type="button"
                        className="tv-btn tv-btn-secondary tv-btn-sm"
                        onClick={() => setSelectedId(r.id)}
                      >
                        Status
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {detail && (
            <div className="tv-sheet-padded">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem', flexWrap: 'wrap', gap: '0.5rem' }}>
                <ReferencePill reference={detail.referenceId} copyable />
                <span className="tv-conf-badge">
                  <span style={{ display: 'inline-flex', alignItems: 'center', marginRight: 4, verticalAlign: 'middle' }}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                      <rect x="3" y="11" width="18" height="11" rx="2" />
                      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                    </svg>
                  </span>
                  Restricted Confidential Record
                </span>
              </div>
              <p style={{ fontSize: '0.88rem' }}>{detail.description}</p>
              <hr className="tv-divider" />
              <h3 style={{ fontSize: '0.96rem' }}>Permitted Status Actions</h3>
              <ul style={{ paddingLeft: '1.1rem', fontSize: '0.84rem', margin: 0 }}>
                {detail.reviews.length > 0 ? (
                  detail.reviews.map((rev) => (
                    <li key={rev.id}>
                      <strong>{rev.statusAfter}</strong> — {rev.actionType} ({formatDate(rev.createdAt)})
                    </li>
                  ))
                ) : (
                  <li style={{ listStyle: 'none', color: 'var(--secondary-text)' }}>
                    Awaiting initial review by authorized oversight personnel.
                  </li>
                )}
              </ul>
            </div>
          )}
        </div>
      )}
    </CitizenLayout>
  );
};
