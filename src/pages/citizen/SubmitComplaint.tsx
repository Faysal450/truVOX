import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ReferencePill } from '../../components/common/StatusBadges';
import { useApp } from '../../context/AppContext';
import { COMPLAINT_CATEGORIES } from '../../data/seedData';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { CitizenLayout } from '../../layouts/CitizenLayout';
import { createCitizenComplaint, validateEvidenceFile } from '../../services/featureService';
import type { ComplaintRecord, ComplaintType, EvidenceRecord } from '../../types/truvox';

export const SubmitComplaint: React.FC = () => {
  const { user, state, refreshState, showToast, t } = useApp();
  useDocumentTitle('Submit Complaint — truVOX');

  const [step, setStep] = useState<1 | 2 | 3 | 4 | 5>(1);
  const [complaintType, setComplaintType] = useState<ComplaintType>('GENERAL_COMPLAINT');
  const [category, setCategory] = useState(COMPLAINT_CATEGORIES[0]);
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [incidentDate, setIncidentDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [incidentTime, setIncidentTime] = useState('');
  const [incidentDistrict, setIncidentDistrict] = useState('Dhaka');
  const [stationId, setStationId] = useState('');
  const [incidentLocation, setIncidentLocation] = useState('');
  const [witnessInfo, setWitnessInfo] = useState('');
  const [isOngoing, setIsOngoing] = useState(false);
  const [step2Error, setStep2Error] = useState('');
  const [queuedFiles, setQueuedFiles] = useState<Array<{ file: File; description: string }>>([]);
  const [accurateConfirmed, setAccurateConfirmed] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [createdResult, setCreatedResult] = useState<{
    complaint: ComplaintRecord;
    evidence: EvidenceRecord[];
  } | null>(null);

  if (!user) return null;

  const activeStations = state.stations.filter((s) => s.isActive);
  const selectedStation = activeStations.find((s) => s.id === stationId);

  const handleStep2Next = () => {
    setStep2Error('');
    if (subject.trim().length < 5) {
      const msg = 'Enter a complaint subject of at least 5 characters.';
      setStep2Error(msg);
      showToast('Validation Required', msg, 'error');
      return;
    }
    if (description.trim().length < 20) {
      const msg = 'Provide at least 20 characters describing what occurred.';
      setStep2Error(msg);
      showToast('Validation Required', msg, 'error');
      return;
    }
    if (!incidentDate) {
      const msg = 'Select the incident date.';
      setStep2Error(msg);
      showToast('Validation Required', msg, 'error');
      return;
    }
    if (!incidentDistrict.trim() || incidentLocation.trim().length < 3) {
      const msg = 'Enter both district and incident location (at least 3 characters).';
      setStep2Error(msg);
      showToast('Validation Required', msg, 'error');
      return;
    }
    setStep(3);
  };

  const handleFilesSelected = (e: React.ChangeEvent<HTMLInputElement>) => {
    const picked = Array.from(e.target.files || []);
    e.target.value = '';
    const next = [...queuedFiles];
    for (const f of picked) {
      const check = validateEvidenceFile(f);
      if (!check.ok) {
        showToast('File Rejected', check.error || 'Invalid file', 'error');
        continue;
      }
      if (next.length >= 5) {
        showToast('Limit Reached', 'Maximum 5 evidence files per submission.', 'info');
        break;
      }
      next.push({ file: f, description: '' });
    }
    setQueuedFiles(next);
  };

  const handleSubmit = async () => {
    if (!accurateConfirmed || submitting) return;
    setSubmitting(true);
    try {
      const res = await createCitizenComplaint({
        user,
        payload: {
          complaintType,
          category,
          subject,
          description,
          incidentDate,
          incidentTime,
          incidentDistrict,
          incidentLocation,
          stationId,
          isOngoing,
          witnessInfo
        },
        queuedFiles
      });
      setCreatedResult(res);
      showToast('Complaint Recorded', `Reference ${res.complaint.referenceId} generated.`, 'success');
      refreshState();
      setStep(5);
    } catch (err) {
      showToast('Submission Failed', err instanceof Error ? err.message : 'Unable to save complaint', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <CitizenLayout>
      <div style={{ maxWidth: 820 }}>
        <h1 style={{ fontSize: '1.55rem', marginBottom: '0.25rem' }}>{t('submitComplaint')}</h1>
        <p style={{ color: 'var(--secondary-text)', fontSize: '0.9rem', marginBottom: '1rem' }}>
          {t('gdNotice')}
        </p>

        {step !== 5 && (
          <div className="tv-sheet tv-stepper-4" style={{ marginBottom: '1.25rem', overflow: 'hidden' }}>
            {[
              [1, '1. Category'],
              [2, '2. Incident'],
              [3, '3. Evidence'],
              [4, '4. Review']
            ].map(([idx, label]) => {
              const n = idx as number;
              return (
                <div
                  key={n}
                  className={`tv-step-cell${step === n ? ' active' : ''}${n < step ? ' done' : ''}`}
                >
                  {label}
                </div>
              );
            })}
          </div>
        )}

        {/* STEP 1 */}
        {step === 1 && (
          <div className="tv-sheet-padded">
            <h2 style={{ fontSize: '1.15rem', marginBottom: '0.85rem' }}>Step 1: Submission Type &amp; Category</h2>
            <div className="tv-field">
              <label className="tv-label">
                Submission Type <span className="tv-required">*</span>
              </label>
              <div className="tv-grid-2">
                <button
                  type="button"
                  className={`tv-type-card${complaintType === 'GENERAL_COMPLAINT' ? ' selected' : ''}`}
                  onClick={() => setComplaintType('GENERAL_COMPLAINT')}
                >
                  <strong style={{ display: 'block', color: 'var(--ink-navy)', marginBottom: 3 }}>
                    General Complaint
                  </strong>
                  <span style={{ fontSize: '0.8rem', color: 'var(--secondary-text)' }}>
                    Report an incident or dispute for authorized station review.
                  </span>
                </button>
                <button
                  type="button"
                  className={`tv-type-card${complaintType === 'GD_REQUEST' ? ' selected' : ''}`}
                  onClick={() => setComplaintType('GD_REQUEST')}
                >
                  <strong style={{ display: 'block', color: 'var(--ink-navy)', marginBottom: 3 }}>
                    GD-Related Request
                  </strong>
                  <span style={{ fontSize: '0.8rem', color: 'var(--secondary-text)' }}>
                    Request a General Diary entry (e.g., lost items or preventive record).
                  </span>
                </button>
              </div>
            </div>

            <div className="tv-field">
              <label className="tv-label" htmlFor="comp-category">
                Category <span className="tv-required">*</span>
              </label>
              <select
                id="comp-category"
                className="tv-select"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                {COMPLAINT_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <span className="tv-field-hint">
                Categories organize administrative intake; they are not legal classifications.
              </span>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1rem' }}>
              <button type="button" className="tv-btn tv-btn-primary" onClick={() => setStep(2)}>
                Continue →
              </button>
            </div>
          </div>
        )}

        {/* STEP 2 */}
        {step === 2 && (
          <div className="tv-sheet-padded">
            <h2 style={{ fontSize: '1.15rem', marginBottom: '0.85rem' }}>Step 2: Incident Information</h2>
            {step2Error && (
              <div className="tv-notice tv-notice-danger" style={{ marginBottom: '0.9rem' }}>
                {step2Error}
              </div>
            )}

            <div className="tv-field">
              <label className="tv-label" htmlFor="comp-subject">
                Complaint Subject <span className="tv-required">*</span>
              </label>
              <input
                id="comp-subject"
                type="text"
                className="tv-input"
                placeholder="Brief summary of the incident (min 5 chars)"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
              />
            </div>

            <div className="tv-field">
              <label className="tv-label" htmlFor="comp-desc">
                Detailed Description <span className="tv-required">*</span>
              </label>
              <textarea
                id="comp-desc"
                className="tv-textarea"
                style={{ minHeight: 130 }}
                placeholder="Describe what occurred, sequence of events, and relevant context (minimum 20 characters)"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>

            <div className="tv-grid-2">
              <div className="tv-field">
                <label className="tv-label" htmlFor="comp-date">
                  Incident Date <span className="tv-required">*</span>
                </label>
                <input
                  id="comp-date"
                  type="date"
                  className="tv-input"
                  value={incidentDate}
                  onChange={(e) => setIncidentDate(e.target.value)}
                />
              </div>
              <div className="tv-field">
                <label className="tv-label" htmlFor="comp-time">
                  Approximate Time (Optional)
                </label>
                <input
                  id="comp-time"
                  type="text"
                  className="tv-input"
                  placeholder="e.g. 14:30"
                  value={incidentTime}
                  onChange={(e) => setIncidentTime(e.target.value)}
                />
              </div>
            </div>

            <div className="tv-grid-2">
              <div className="tv-field">
                <label className="tv-label" htmlFor="comp-district">
                  District <span className="tv-required">*</span>
                </label>
                <input
                  id="comp-district"
                  type="text"
                  className="tv-input"
                  value={incidentDistrict}
                  onChange={(e) => setIncidentDistrict(e.target.value)}
                />
              </div>
              <div className="tv-field">
                <label className="tv-label" htmlFor="comp-station">
                  Police Station Jurisdiction{' '}
                  <span style={{ fontWeight: 400, color: 'var(--secondary-text)' }}>(Verify before submitting)</span>
                </label>
                <select
                  id="comp-station"
                  className="tv-select"
                  value={stationId}
                  onChange={(e) => setStationId(e.target.value)}
                >
                  <option value="">-- Let intake duty desk route --</option>
                  {activeStations.map((s) => {
                    const areas = s.coverageAreas?.length ? ` · ${s.coverageAreas.slice(0, 2).join(', ')}` : '';
                    return (
                      <option key={s.id} value={s.id}>
                        {s.name} ({s.code}
                        {areas})
                      </option>
                    );
                  })}
                </select>
                <div style={{ fontSize: '0.74rem', color: 'var(--secondary-text)', marginTop: 4 }}>
                  Nearby areas (Notun Bazar, Vatara, Bashundhara R/A, Pragati Sarani, Badda, Gulshan) fall under neighboring DMP Gulshan Division stations. Verify your local station boundary before selecting.
                </div>
              </div>
            </div>

            <div className="tv-field">
              <label className="tv-label" htmlFor="comp-location">
                Area or Address <span className="tv-required">*</span>
              </label>
              <input
                id="comp-location"
                type="text"
                className="tv-input"
                placeholder="Street, landmark, or area description"
                value={incidentLocation}
                onChange={(e) => setIncidentLocation(e.target.value)}
              />
            </div>

            <div className="tv-field">
              <label className="tv-label" htmlFor="comp-witness">
                Witness Information (Optional)
              </label>
              <input
                id="comp-witness"
                type="text"
                className="tv-input"
                placeholder="Names or brief notes if applicable"
                value={witnessInfo}
                onChange={(e) => setWitnessInfo(e.target.value)}
              />
            </div>

            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.88rem', cursor: 'pointer' }}>
              <input type="checkbox" checked={isOngoing} onChange={(e) => setIsOngoing(e.target.checked)} />
              This incident or situation is currently ongoing
            </label>

            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '1.25rem' }}>
              <button type="button" className="tv-btn tv-btn-secondary" onClick={() => setStep(1)}>
                ← Back
              </button>
              <button type="button" className="tv-btn tv-btn-primary" onClick={handleStep2Next}>
                Continue →
              </button>
            </div>
          </div>
        )}

        {/* STEP 3 */}
        {step === 3 && (
          <div className="tv-sheet-padded">
            <h2 style={{ fontSize: '1.15rem', marginBottom: '0.4rem' }}>Step 3: Supporting Evidence (Optional)</h2>
            <p style={{ fontSize: '0.86rem', color: 'var(--secondary-text)', marginBottom: '1rem' }}>
              Supported formats: JPEG, PNG, PDF, MP3, WAV, MP4 (up to 20 MB per file, max 5 files). Selected files stay on your device; only metadata and browser Web Crypto SHA-256 digests are saved in localStorage.
            </p>

            <label className="tv-btn tv-btn-secondary" style={{ cursor: 'pointer', marginBottom: '1rem' }}>
              Select Evidence Files
              <input
                type="file"
                multiple
                accept=".jpg,.jpeg,.png,.pdf,.mp3,.wav,.mp4"
                style={{ display: 'none' }}
                onChange={handleFilesSelected}
              />
            </label>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem', marginBottom: '1rem' }}>
              {queuedFiles.map((q, idx) => (
                <div
                  key={`${q.file.name}-${idx}`}
                  style={{
                    border: 'var(--border-hairline)',
                    borderRadius: 'var(--radius-sm)',
                    padding: '0.7rem',
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: '0.65rem',
                    alignItems: 'center'
                  }}
                >
                  <div style={{ flex: 1, minWidth: 200 }}>
                    <div style={{ fontWeight: 600, fontSize: '0.86rem' }}>{q.file.name}</div>
                    <div className="mono" style={{ fontSize: '0.75rem', color: 'var(--secondary-text)' }}>
                      {q.file.size} bytes · {q.file.type || 'unknown'}
                    </div>
                  </div>
                  <input
                    type="text"
                    className="tv-input"
                    style={{ flex: 1.4, minWidth: 200 }}
                    placeholder="Brief evidence description (optional)"
                    value={q.description}
                    onChange={(e) =>
                      setQueuedFiles((prev) =>
                        prev.map((item, i) => (i === idx ? { ...item, description: e.target.value } : item))
                      )
                    }
                  />
                  <button
                    type="button"
                    className="tv-btn tv-btn-ghost tv-btn-sm"
                    style={{ color: 'var(--danger)' }}
                    onClick={() => setQueuedFiles((prev) => prev.filter((_, i) => i !== idx))}
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '1.25rem' }}>
              <button type="button" className="tv-btn tv-btn-secondary" onClick={() => setStep(2)}>
                ← Back
              </button>
              <button type="button" className="tv-btn tv-btn-primary" onClick={() => setStep(4)}>
                Review Submission →
              </button>
            </div>
          </div>
        )}

        {/* STEP 4 */}
        {step === 4 && (
          <div className="tv-sheet-padded">
            <h2 style={{ fontSize: '1.15rem', marginBottom: '0.85rem' }}>Step 4: Review &amp; Confirm Details</h2>
            <div
              style={{
                background: '#FAF9F6',
                border: 'var(--border-hairline)',
                borderRadius: 'var(--radius-sm)',
                padding: '1rem',
                fontSize: '0.88rem',
                marginBottom: '1rem',
                display: 'grid',
                gap: '0.55rem'
              }}
            >
              <div>
                <strong>Type:</strong> {complaintType === 'GD_REQUEST' ? 'GD-Related Request' : 'General Complaint'}
              </div>
              <div>
                <strong>Category:</strong> {category}
              </div>
              <div>
                <strong>Subject:</strong> {subject}
              </div>
              <div>
                <strong>Date &amp; Time:</strong> {incidentDate} {incidentTime}
              </div>
              <div>
                <strong>Location:</strong> {incidentLocation}, {incidentDistrict}
              </div>
              <div>
                <strong>Preferred Station:</strong> {selectedStation ? selectedStation.name : 'Auto-route'}
              </div>
              <div>
                <strong>Description:</strong> {description}
              </div>
              <div>
                <strong>Attached Evidence Files:</strong> {queuedFiles.length}
              </div>
            </div>

            <label style={{ display: 'flex', alignItems: 'flex-start', gap: '0.55rem', fontSize: '0.86rem', marginBottom: '1.15rem', cursor: 'pointer' }}>
              <input
                type="checkbox"
                style={{ marginTop: 3 }}
                checked={accurateConfirmed}
                onChange={(e) => setAccurateConfirmed(e.target.checked)}
              />
              <span>
                I confirm that the information provided above is accurate to the best of my knowledge, and I understand that this submission does NOT automatically create an official GD or register an FIR.
              </span>
            </label>

            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <button type="button" className="tv-btn tv-btn-secondary" onClick={() => setStep(3)}>
                ← Back
              </button>
              <button
                type="button"
                className="tv-btn tv-btn-primary"
                disabled={!accurateConfirmed || submitting}
                onClick={handleSubmit}
              >
                {submitting ? 'Hashing & Saving...' : 'Submit Complaint'}
              </button>
            </div>
          </div>
        )}

        {/* STEP 5 */}
        {step === 5 && createdResult && (
          <div className="tv-sheet-padded" style={{ borderTop: '3px solid var(--success)' }}>
            <h2
              style={{
                margin: '0 0 0.75rem 0',
                fontSize: '1.3rem',
                color: 'var(--success)',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8
              }}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true">
                <polyline points="20 6 9 17 4 12" />
              </svg>
              Complaint Recorded
            </h2>
            <p style={{ fontSize: '0.92rem' }}>Your submission has been saved locally with reference ID:</p>
            <div style={{ marginBottom: '1rem' }}>
              <ReferencePill reference={createdResult.complaint.referenceId} copyable size="md" />
            </div>

            <div className="tv-notice" style={{ marginBottom: '1rem', fontSize: '0.84rem' }}>
              Note: Submitting a complaint or GD-related request does NOT automatically register an official GD or FIR. Authorized police personnel record GD and FIR entries separately after formal review.
            </div>

            {createdResult.evidence.length > 0 && (
              <div style={{ marginBottom: '1.1rem' }}>
                <strong style={{ fontSize: '0.88rem' }}>
                  Web Crypto SHA-256 Fingerprints Saved (Metadata Only):
                </strong>
                <ul className="mono" style={{ fontSize: '0.78rem', paddingLeft: '1.1rem', marginTop: '0.4rem' }}>
                  {createdResult.evidence.map((ev) => (
                    <li key={ev.id} style={{ wordBreak: 'break-all', marginBottom: 4 }}>
                      {ev.evidenceReferenceId} ({ev.originalFilename}): {ev.sha256Hash}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
              <Link to={`/citizen/complaint/${createdResult.complaint.id}`} className="tv-btn tv-btn-primary">
                View Complaint File
              </Link>
              <Link to="/citizen/dashboard" className="tv-btn tv-btn-secondary">
                Return to Dashboard
              </Link>
            </div>
          </div>
        )}
      </div>
    </CitizenLayout>
  );
};
