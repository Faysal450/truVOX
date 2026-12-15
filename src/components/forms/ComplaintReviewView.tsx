import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { hasPermission } from '../../services/authService';
import {
  addComplaintInternalNote,
  createCaseFromComplaint,
  formatDate,
  formatDateTime,
  getAuthorizedComplaintById,
  listAuthorizedComplaints,
  recordGdEntry,
  requestAdditionalInfo,
  reviewComplaint
} from '../../services/featureService';
import { getUserById } from '../../services/storage';
import type { CasePriority } from '../../types/truvox';
import { ReferencePill, StatusStamp } from '../common/StatusBadges';
import { TimelineList } from '../common/TimelineList';
import { Modal } from '../modals/Modal';
import { EvidenceTable } from '../tables/EvidenceTable';

interface ComplaintReviewViewProps {
  basePath: '/police' | '/oc';
  backLabel: string;
}

export const ComplaintReviewView: React.FC<ComplaintReviewViewProps> = ({ basePath, backLabel }) => {
  const { user, state, refreshState, showToast } = useApp();
  const { id: paramId } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const resolvedId = paramId || searchParams.get('id') || (user ? listAuthorizedComplaints(user)[0]?.id : '') || '';

  const [rejectOpen, setRejectOpen] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  const [gdOpen, setGdOpen] = useState(false);
  const [gdNumber, setGdNumber] = useState('');
  const [gdNotes, setGdNotes] = useState('');
  const [createCaseOpen, setCreateCaseOpen] = useState(false);
  const [mcTitle, setMcTitle] = useState('');
  const [mcStation, setMcStation] = useState('');
  const [mcPriority, setMcPriority] = useState<CasePriority>('MEDIUM');
  const [mcOfficer, setMcOfficer] = useState('');
  const [mcSummary, setMcSummary] = useState('');
  const [infoPrompt, setInfoPrompt] = useState('');
  const [noteText, setNoteText] = useState('');

  const result = user && resolvedId ? getAuthorizedComplaintById(user, resolvedId) : { error: 'NOT_FOUND' as const, complaint: null };
  const complaint = result.complaint;

  useEffect(() => {
    if (complaint) {
      setMcTitle(complaint.subject);
      setMcStation(complaint.stationId || state.stations.find((s) => s.isActive)?.id || '');
      setMcSummary(`Case opened from complaint ${complaint.referenceId}`);
    }
  }, [complaint?.id]);

  if (!user) return null;

  const officers = state.users.filter((u) => u.isActive && u.roles.includes('POLICE_OFFICER'));
  const stations = state.stations.filter((s) => s.isActive);

  if (result.error || !complaint) {
    return (
      <>
        <Link to={`${basePath}/complaints`} className="tv-btn tv-btn-ghost tv-btn-sm" style={{ marginBottom: '0.75rem' }}>
          {backLabel}
        </Link>
        <div className="tv-notice tv-notice-danger">
          Complaint record could not be loaded or is outside your authorized scope.
        </div>
      </>
    );
  }

  const canDecide = ['SUBMITTED', 'UNDER_REVIEW', 'ADDITIONAL_INFORMATION_REQUIRED'].includes(complaint.status);
  const isTerminal = complaint.status === 'REJECTED' || complaint.status === 'CLOSED';
  const locationDisplay =
    complaint.incidentDistrict &&
    !complaint.incidentLocation.toLowerCase().includes(complaint.incidentDistrict.toLowerCase())
      ? `${complaint.incidentLocation}, ${complaint.incidentDistrict}`
      : complaint.incidentLocation;

  const handleMarkUnderReview = () => {
    try {
      reviewComplaint({
        user,
        complaintId: complaint.id,
        status: 'UNDER_REVIEW',
        reason: 'Opened for initial officer review.'
      });
      showToast('Review Recorded', 'Status updated to Under Review.', 'success');
      refreshState();
    } catch (err) {
      showToast('Action Blocked', err instanceof Error ? err.message : 'Unable to update status', 'error');
    }
  };

  const handleAccept = () => {
    try {
      reviewComplaint({
        user,
        complaintId: complaint.id,
        status: 'ACCEPTED_FOR_PROCESSING',
        reason: 'Complaint accepted for processing.'
      });
      showToast('Accepted', 'Complaint accepted for processing.', 'success');
      refreshState();
    } catch (err) {
      showToast('Action Blocked', err instanceof Error ? err.message : 'Unable to accept complaint', 'error');
    }
  };

  const handleRejectConfirm = () => {
    if (rejectReason.trim().length < 5) {
      showToast('Reason Required', 'Enter at least 5 characters.', 'error');
      return;
    }
    try {
      reviewComplaint({ user, complaintId: complaint.id, status: 'REJECTED', reason: rejectReason });
      setRejectOpen(false);
      setRejectReason('');
      showToast('Complaint Rejected', 'Status updated and citizen notified.', 'info');
      refreshState();
    } catch (err) {
      showToast('Action Blocked', err instanceof Error ? err.message : 'Unable to reject complaint', 'error');
    }
  };

  const handleSaveGd = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const gd = recordGdEntry({ user, complaintId: complaint.id, gdNumber, notes: gdNotes });
      setGdOpen(false);
      setGdNumber('');
      setGdNotes('');
      showToast('GD Entry Recorded', `Logged separate GD reference ${gd.gdNumber}.`, 'success');
      refreshState();
    } catch (err) {
      showToast('Action Blocked', err instanceof Error ? err.message : 'Unable to record GD entry', 'error');
    }
  };

  const handleCreateCase = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const newCase = createCaseFromComplaint({
        user,
        complaintId: complaint.id,
        title: mcTitle,
        category: complaint.category,
        summary: mcSummary,
        stationId: mcStation,
        priority: mcPriority,
        assignedOfficerId: mcOfficer
      });
      setCreateCaseOpen(false);
      showToast('Case Created', `Created ${newCase.caseReferenceId}.`, 'success');
      refreshState();
      navigate(`${basePath}/case/${newCase.id}`);
    } catch (err) {
      showToast('Cannot Create Case', err instanceof Error ? err.message : 'Unable to create case', 'error');
    }
  };

  const handleSendInfoRequest = (e: React.FormEvent) => {
    e.preventDefault();
    if (infoPrompt.trim().length < 5) {
      showToast('Validation', 'Enter at least 5 characters.', 'error');
      return;
    }
    try {
      requestAdditionalInfo({ user, complaintId: complaint.id, prompt: infoPrompt });
      setInfoPrompt('');
      showToast('Information Requested', 'Citizen has been notified.', 'success');
      refreshState();
    } catch (err) {
      showToast('Action Blocked', err instanceof Error ? err.message : 'Unable to request info', 'error');
    }
  };

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteText.trim()) return;
    addComplaintInternalNote({ user, complaintId: complaint.id, content: noteText });
    setNoteText('');
    showToast('Internal Note Saved', 'Note is restricted to authorized police views.', 'success');
    refreshState();
  };

  return (
    <>
      <Link to={`${basePath}/complaints`} className="tv-btn tv-btn-ghost tv-btn-sm" style={{ marginBottom: '0.75rem' }}>
        {backLabel}
      </Link>

      <div className="tv-sheet-padded" style={{ borderTop: '3px solid var(--ink-navy)', marginBottom: '1.15rem' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem' }}>
          <div>
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.55rem', marginBottom: '0.55rem' }}>
              <ReferencePill reference={complaint.referenceId} copyable />
              <StatusStamp status={complaint.status} />
              {complaint.gdReference && (
                <span
                  className="tv-status-stamp"
                  style={{ color: '#276049', background: '#EDF5F1', border: '1px solid #B9DACB' }}
                >
                  GD: {complaint.gdReference}
                </span>
              )}
            </div>
            <h1 style={{ fontSize: '1.45rem', marginBottom: '0.25rem' }}>{complaint.subject}</h1>
            <p style={{ margin: 0, color: 'var(--secondary-text)', fontSize: '0.9rem' }}>
              {complaint.complaintType.replace(/_/g, ' ')} · {complaint.category} ·{' '}
              {complaint.station?.name || complaint.incidentDistrict}
            </p>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
            {complaint.status === 'SUBMITTED' && (
              <button type="button" className="tv-btn tv-btn-secondary tv-btn-sm" onClick={handleMarkUnderReview}>
                Mark Under Review
              </button>
            )}
            {canDecide && (
              <>
                <button type="button" className="tv-btn tv-btn-primary tv-btn-sm" onClick={handleAccept}>
                  Accept for Processing
                </button>
                <button type="button" className="tv-btn tv-btn-danger tv-btn-sm" onClick={() => setRejectOpen(true)}>
                  Reject
                </button>
              </>
            )}
            {!isTerminal && !complaint.gdReference && hasPermission(user, 'gd:manage') && (
              <button type="button" className="tv-btn tv-btn-secondary tv-btn-sm" onClick={() => setGdOpen(true)}>
                Record GD Entry
              </button>
            )}
            {complaint.case ? (
              <Link to={`${basePath}/case/${complaint.case.id}`} className="tv-btn tv-btn-primary tv-btn-sm">
                Open Case {complaint.case.caseReferenceId}
              </Link>
            ) : (
              !isTerminal &&
              hasPermission(user, 'case:create') && (
                <button
                  type="button"
                  className="tv-btn tv-btn-primary tv-btn-sm"
                  onClick={() => setCreateCaseOpen(true)}
                >
                  Create Case Record
                </button>
              )
            )}
          </div>
        </div>
      </div>

      <div className="tv-split-grid">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
          <div className="tv-sheet-padded">
            <h2 style={{ fontSize: '1.08rem', marginBottom: '0.7rem' }}>Complaint Statement &amp; Reporter</h2>
            <p style={{ whiteSpace: 'pre-wrap', fontSize: '0.92rem' }}>{complaint.description}</p>
            <hr className="tv-divider" />
            <div className="tv-grid-2" style={{ fontSize: '0.84rem' }}>
              <div>
                <strong>Citizen:</strong> {complaint.citizen?.fullName || '—'}
              </div>
              <div>
                <strong>Mobile:</strong> <span className="mono">{complaint.citizen?.mobile || '—'}</span>
              </div>
              <div>
                <strong>Incident Date:</strong> {formatDate(complaint.incidentDate)} {complaint.incidentTime || ''}
              </div>
              <div>
                <strong>Location:</strong> {locationDisplay}
              </div>
              <div>
                <strong>Witnesses:</strong> {complaint.witnessInfo || 'None listed'}
              </div>
              <div>
                <strong>Ongoing:</strong> {complaint.isOngoing ? 'Yes' : 'No'}
              </div>
            </div>
          </div>

          <div className="tv-sheet-padded">
            <h2 style={{ fontSize: '1.08rem', marginBottom: '0.75rem' }}>Submitted Evidence</h2>
            <EvidenceTable items={complaint.evidence} canVerify />
          </div>

          {!isTerminal && (
            <form className="tv-sheet-padded" onSubmit={handleSendInfoRequest}>
              <h2 style={{ fontSize: '1.05rem', marginBottom: '0.5rem' }}>
                Request Additional Information from Citizen
              </h2>
              <div className="tv-field">
                <textarea
                  className="tv-textarea"
                  placeholder="Specify documents, dates, or clarifications needed (min 5 chars)..."
                  value={infoPrompt}
                  onChange={(e) => setInfoPrompt(e.target.value)}
                />
              </div>
              <button type="submit" className="tv-btn tv-btn-secondary tv-btn-sm">
                Send Information Request
              </button>
              {complaint.infoRequests.length > 0 && (
                <div style={{ marginTop: '0.85rem', fontSize: '0.84rem' }}>
                  {complaint.infoRequests.map((ir) => (
                    <div key={ir.id} style={{ borderTop: 'var(--border-hairline)', paddingTop: 6, marginTop: 6 }}>
                      <div>
                        <strong>Prompt:</strong> {ir.prompt}
                      </div>
                      <div>
                        <strong>Citizen Reply:</strong> {ir.citizenReply || 'Awaiting response'}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </form>
          )}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
          <div className="tv-sheet-padded" style={{ background: '#FAF9F6' }}>
            <h2 style={{ fontSize: '1.05rem', marginBottom: '0.35rem' }}>
              Internal Investigation Notes (Officer Only)
            </h2>
            <p style={{ fontSize: '0.78rem', color: 'var(--secondary-text)', marginBottom: '0.75rem' }}>
              Hidden from citizen portal and public tracking views.
            </p>
            <form onSubmit={handleAddNote} style={{ marginBottom: '0.85rem' }}>
              <textarea
                className="tv-textarea"
                placeholder="Add confidential internal review note..."
                value={noteText}
                onChange={(e) => setNoteText(e.target.value)}
              />
              <button type="submit" className="tv-btn tv-btn-primary tv-btn-sm" style={{ marginTop: 6 }}>
                Save Internal Note
              </button>
            </form>
            <div>
              {complaint.notes.map((n) => (
                <div
                  key={n.id}
                  style={{ borderTop: 'var(--border-hairline)', paddingTop: '0.55rem', marginTop: '0.55rem', fontSize: '0.84rem' }}
                >
                  <div>{n.content}</div>
                  <div className="mono" style={{ fontSize: '0.73rem', color: 'var(--secondary-text)', marginTop: 2 }}>
                    {getUserById(state, n.authorId)?.fullName || 'Officer'} · {formatDateTime(n.createdAt)}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="tv-sheet-padded">
            <h2 style={{ fontSize: '1.05rem', marginBottom: '0.75rem' }}>Timeline</h2>
            <TimelineList events={complaint.events} viewerRole={user.primaryRole} showVisibilityBadge />
          </div>
        </div>
      </div>

      {/* Reject Modal */}
      <Modal
        open={rejectOpen}
        title="Reject Complaint (Reason Required)"
        onClose={() => setRejectOpen(false)}
        ariaLabel="Reject Complaint"
      >
        <div className="tv-field">
          <label className="tv-label" htmlFor="m-reject-reason">
            Rejection Reason <span className="tv-required">*</span>
          </label>
          <textarea
            id="m-reject-reason"
            className="tv-textarea"
            placeholder="Explain why this complaint is being rejected (min 5 chars)..."
            value={rejectReason}
            onChange={(e) => setRejectReason(e.target.value)}
          />
        </div>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
          <button type="button" className="tv-btn tv-btn-secondary" onClick={() => setRejectOpen(false)}>
            Cancel
          </button>
          <button type="button" className="tv-btn tv-btn-danger" onClick={handleRejectConfirm}>
            Confirm Rejection
          </button>
        </div>
      </Modal>

      {/* Create Case Modal */}
      <Modal
        open={createCaseOpen}
        title="Create Investigation Case Record"
        onClose={() => setCreateCaseOpen(false)}
        ariaLabel="Create Case Record"
      >
        <form onSubmit={handleCreateCase}>
          <div className="tv-field">
            <label className="tv-label" htmlFor="mc-title">
              Case Title <span className="tv-required">*</span>
            </label>
            <input
              id="mc-title"
              required
              className="tv-input"
              value={mcTitle}
              onChange={(e) => setMcTitle(e.target.value)}
            />
          </div>
          <div className="tv-grid-2">
            <div className="tv-field">
              <label className="tv-label" htmlFor="mc-station">
                Station <span className="tv-required">*</span>
              </label>
              <select
                id="mc-station"
                required
                className="tv-select"
                value={mcStation}
                onChange={(e) => setMcStation(e.target.value)}
              >
                {stations.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="tv-field">
              <label className="tv-label" htmlFor="mc-priority">
                Priority
              </label>
              <select
                id="mc-priority"
                className="tv-select"
                value={mcPriority}
                onChange={(e) => setMcPriority(e.target.value as CasePriority)}
              >
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
                <option value="URGENT">Urgent</option>
              </select>
            </div>
          </div>
          <div className="tv-field">
            <label className="tv-label" htmlFor="mc-officer">
              Initial Assigned Officer (Optional)
            </label>
            <select
              id="mc-officer"
              className="tv-select"
              value={mcOfficer}
              onChange={(e) => setMcOfficer(e.target.value)}
            >
              <option value="">-- Leave unassigned for OC assignment --</option>
              {officers.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.fullName} ({o.badgeNumber || 'IO'})
                </option>
              ))}
            </select>
          </div>
          <div className="tv-field">
            <label className="tv-label" htmlFor="mc-summary">
              Case Summary
            </label>
            <textarea
              id="mc-summary"
              className="tv-textarea"
              value={mcSummary}
              onChange={(e) => setMcSummary(e.target.value)}
            />
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
            <button type="button" className="tv-btn tv-btn-secondary" onClick={() => setCreateCaseOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="tv-btn tv-btn-primary">
              Create Case
            </button>
          </div>
        </form>
      </Modal>

      {/* Record Official GD Entry Modal */}
      <Modal
        open={gdOpen}
        title="Record Separate General Diary (GD) Entry"
        onClose={() => setGdOpen(false)}
        ariaLabel="Record Official GD Entry"
      >
        <form onSubmit={handleSaveGd}>
          <div className="tv-field">
            <label className="tv-label" htmlFor="mgd-num">
              GD Reference Number (Leave blank to auto-generate)
            </label>
            <input
              id="mgd-num"
              className="tv-input mono"
              placeholder="e.g. TRV-GD-2026-000002"
              value={gdNumber}
              onChange={(e) => setGdNumber(e.target.value)}
            />
          </div>
          <div className="tv-field">
            <label className="tv-label" htmlFor="mgd-notes">
              Duty Desk GD Notes
            </label>
            <textarea
              id="mgd-notes"
              className="tv-textarea"
              placeholder="Station General Diary entry details (does not automatically open a criminal FIR)..."
              value={gdNotes}
              onChange={(e) => setGdNotes(e.target.value)}
            />
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
            <button type="button" className="tv-btn tv-btn-secondary" onClick={() => setGdOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="tv-btn tv-btn-primary">
              Save GD Entry
            </button>
          </div>
        </form>
      </Modal>
    </>
  );
};
