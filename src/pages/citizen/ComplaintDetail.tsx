import React, { useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { ReferencePill, StatusStamp } from '../../components/common/StatusBadges';
import { TimelineList } from '../../components/common/TimelineList';
import { VisitCards } from '../../components/common/VisitCards';
import { EvidenceTable } from '../../components/tables/EvidenceTable';
import { useApp } from '../../context/AppContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { CitizenLayout } from '../../layouts/CitizenLayout';
import {
  computeFileSha256,
  formatDate,
  getAuthorizedComplaintById,
  saveEvidenceMetadata,
  submitCitizenInfoReply,
  validateEvidenceFile
} from '../../services/featureService';

export const ComplaintDetail: React.FC = () => {
  const { user, state, refreshState, showToast } = useApp();
  const { id: paramId } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  useDocumentTitle('Complaint Details — truVOX');

  const [infoReply, setInfoReply] = useState('');

  if (!user) return null;

  const resolvedId =
    paramId || searchParams.get('id') || state.complaints.find((c) => c.citizenId === user.id)?.id || '';
  const { error, complaint } = resolvedId
    ? getAuthorizedComplaintById(user, resolvedId)
    : { error: 'NOT_FOUND' as const, complaint: null };

  const pendingInfo = complaint?.infoRequests.find((r) => !r.citizenReply) || null;
  const visits = complaint?.case ? state.visits.filter((v) => v.caseId === complaint.case?.id) : [];

  const handleInfoSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!complaint || !pendingInfo || infoReply.trim().length < 3) return;
    submitCitizenInfoReply({ user, complaintId: complaint.id, infoRequestId: pendingInfo.id, reply: infoReply });
    setInfoReply('');
    showToast('Response Submitted', 'Your response has been added.', 'success');
    refreshState();
  };

  const handleAddEvidence = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !complaint) return;
    const check = validateEvidenceFile(file);
    if (!check.ok) {
      showToast('File Rejected', check.error || 'Invalid file', 'error');
      return;
    }
    try {
      const hash = await computeFileSha256(file);
      saveEvidenceMetadata({
        user,
        file,
        sha256Hash: hash,
        description: 'Citizen supporting evidence',
        complaintId: complaint.id,
        caseId: complaint.caseId || null
      });
      showToast('Evidence Hash Saved', `SHA-256 computed for ${file.name}.`, 'success');
      refreshState();
    } catch (err) {
      showToast('Hashing Error', err instanceof Error ? err.message : 'Web Crypto error', 'error');
    }
  };

  return (
    <CitizenLayout>
      <Link to="/citizen/my-complaints" className="tv-btn tv-btn-ghost tv-btn-sm" style={{ marginBottom: '0.75rem' }}>
        ← Back to My Complaints
      </Link>

      {error || !complaint ? (
        <div className="tv-notice tv-notice-danger">
          {error === 'FORBIDDEN'
            ? 'Access Restricted: You cannot view another citizen complaint.'
            : 'Complaint record could not be loaded.'}
        </div>
      ) : (
        <>
          <div className="tv-sheet-padded" style={{ borderTop: '3px solid var(--ink-navy)', marginBottom: '1.15rem' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.55rem', marginBottom: '0.55rem' }}>
              <ReferencePill reference={complaint.referenceId} copyable />
              <StatusStamp status={complaint.status} />
            </div>
            <h1 style={{ fontSize: '1.45rem', marginBottom: '0.25rem' }}>{complaint.subject}</h1>
            <p style={{ margin: 0, color: 'var(--secondary-text)', fontSize: '0.9rem' }}>
              {complaint.complaintType === 'GD_REQUEST' ? 'GD-Related Request' : 'General Complaint'} ·{' '}
              {complaint.category} · {complaint.station?.name || complaint.incidentDistrict}
            </p>
          </div>

          {complaint.statusReason && (
            <div className="tv-notice" style={{ marginBottom: '1rem' }}>
              <strong>Status Explanation:</strong> {complaint.statusReason}
            </div>
          )}

          {pendingInfo && (
            <form
              onSubmit={handleInfoSubmit}
              className="tv-sheet-padded"
              style={{ borderLeft: '4px solid var(--amber)', marginBottom: '1.15rem' }}
            >
              <h3 style={{ fontSize: '1.02rem', color: '#946127' }}>Additional Information Requested</h3>
              <p style={{ fontSize: '0.9rem' }}>{pendingInfo.prompt}</p>
              <div className="tv-field">
                <label className="tv-label" htmlFor="info-reply">
                  Your Response
                </label>
                <textarea
                  id="info-reply"
                  required
                  minLength={3}
                  className="tv-textarea"
                  placeholder="Provide the requested clarification..."
                  value={infoReply}
                  onChange={(e) => setInfoReply(e.target.value)}
                />
              </div>
              <button type="submit" className="tv-btn tv-btn-primary tv-btn-sm">
                Submit Additional Information
              </button>
            </form>
          )}

          <div className="tv-split-grid">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
              <div className="tv-sheet-padded">
                <h2 style={{ fontSize: '1.08rem', marginBottom: '0.75rem' }}>Incident Record</h2>
                <p style={{ fontSize: '0.92rem', whiteSpace: 'pre-wrap' }}>{complaint.description}</p>
                <hr className="tv-divider" />
                <div className="tv-grid-2" style={{ fontSize: '0.84rem' }}>
                  <div>
                    <strong>Incident Date:</strong> {formatDate(complaint.incidentDate)}{' '}
                    {complaint.incidentTime || ''}
                  </div>
                  <div>
                    <strong>Location:</strong> {complaint.incidentLocation}, {complaint.incidentDistrict}
                  </div>
                  <div>
                    <strong>Official GD Ref:</strong>{' '}
                    <span className="mono">{complaint.gdReference || 'Not yet registered by police'}</span>
                  </div>
                  <div>
                    <strong>Linked Case:</strong>{' '}
                    <span className="mono">
                      {complaint.case ? complaint.case.caseReferenceId : 'Not yet converted to Case'}
                    </span>
                  </div>
                  <div>
                    <strong>Assigned Officer:</strong>{' '}
                    {complaint.case?.assignedOfficer?.fullName ||
                      complaint.assignedOfficer?.fullName ||
                      'Pending assignment'}
                  </div>
                </div>
              </div>

              <div className="tv-sheet-padded">
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: '0.75rem',
                    flexWrap: 'wrap',
                    gap: '0.5rem'
                  }}
                >
                  <h2 style={{ fontSize: '1.08rem', margin: 0 }}>Supporting Evidence (Web Crypto SHA-256)</h2>
                  <label className="tv-btn tv-btn-secondary tv-btn-sm" style={{ cursor: 'pointer' }}>
                    Add Evidence
                    <input
                      type="file"
                      accept=".jpg,.jpeg,.png,.pdf,.mp3,.wav,.mp4"
                      style={{ display: 'none' }}
                      onChange={handleAddEvidence}
                    />
                  </label>
                </div>
                <EvidenceTable items={complaint.evidence} canVerify />
                <div className="tv-notice" style={{ fontSize: '0.8rem', marginTop: '0.75rem' }}>
                  <strong>Evidence Integrity Scope:</strong> Matching SHA-256 hashes indicate identical file bytes. A hash does not independently prove original authenticity, and a frontend-only application does not provide immutable server-side storage.
                </div>
              </div>

              {visits.length > 0 && (
                <div className="tv-sheet-padded">
                  <h2 style={{ fontSize: '1.08rem', marginBottom: '0.75rem' }}>
                    Visit Verification (Simulated OTP Confirmation)
                  </h2>
                  <VisitCards visits={visits} mode="CITIZEN" />
                </div>
              )}
            </div>

            <div className="tv-sheet-padded">
              <h2 style={{ fontSize: '1.08rem', marginBottom: '0.85rem' }}>
                Authorized Investigation Timeline (Citizen-Visible Only)
              </h2>
              <TimelineList events={complaint.events} viewerRole="CITIZEN" />
            </div>
          </div>
        </>
      )}
    </CitizenLayout>
  );
};
