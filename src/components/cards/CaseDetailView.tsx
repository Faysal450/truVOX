import React, { useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { hasPermission, hasRole } from '../../services/authService';
import {
  addCaseEvent,
  addCaseInternalNote,
  assignCaseOfficer,
  computeFileSha256,
  createFirRecord,
  formatDate,
  formatDateTime,
  getAuthorizedCaseById,
  linkComplaintToCase,
  listAuthorizedCases,
  listAuthorizedComplaints,
  saveEvidenceMetadata,
  scheduleCaseVisit,
  updateCaseStatus,
  updateFirRecord,
  validateEvidenceFile
} from '../../services/featureService';
import { getUserById } from '../../services/storage';
import type { CaseStatus, EventVisibility, FirRecord } from '../../types/truvox';
import { ReferencePill, SlaBadge, StatusStamp } from '../common/StatusBadges';
import { TimelineList } from '../common/TimelineList';
import { VisitCards } from '../common/VisitCards';
import { Modal } from '../modals/Modal';
import { AuditTable } from '../tables/AuditTable';
import { EvidenceTable } from '../tables/EvidenceTable';

interface CaseDetailViewProps {
  basePath: '/police' | '/oc' | '/senior-authority';
  backLabel: string;
  timelineHeading?: string;
}

type CaseTab = 'overview' | 'timeline' | 'evidence' | 'visits' | 'fir' | 'notes' | 'activity';

export const CaseDetailView: React.FC<CaseDetailViewProps> = ({
  basePath,
  backLabel,
  timelineHeading = 'Record Investigation Update'
}) => {
  const { user, state, refreshState, showToast } = useApp();
  const { id: paramId } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();

  const resolvedId = paramId || searchParams.get('id') || (user ? listAuthorizedCases(user)[0]?.id : '') || '';

  const [activeTab, setActiveTab] = useState<CaseTab>('overview');

  // Modals
  const [statusModalOpen, setStatusModalOpen] = useState(false);
  const [msStatus, setMsStatus] = useState<CaseStatus>('INVESTIGATING');
  const [msVis, setMsVis] = useState<EventVisibility>('CITIZEN_VISIBLE');
  const [msDesc, setMsDesc] = useState('');
  const [msCloseReason, setMsCloseReason] = useState('');

  const [assignModalOpen, setAssignModalOpen] = useState(false);
  const [maOfficer, setMaOfficer] = useState('');
  const [maReason, setMaReason] = useState('');

  const [linkModalOpen, setLinkModalOpen] = useState(false);
  const [mlComp, setMlComp] = useState('');

  const [visitModalOpen, setVisitModalOpen] = useState(false);
  const [mvPurpose, setMvPurpose] = useState('');
  const [mvDt, setMvDt] = useState(() => new Date(Date.now() + 3600000).toISOString().slice(0, 16));
  const [mvNotes, setMvNotes] = useState('');

  const [firModalOpen, setFirModalOpen] = useState(false);
  const [mfNum, setMfNum] = useState('');
  const [mfDetails, setMfDetails] = useState('');
  const [mfNotes, setMfNotes] = useState('');

  const [editingFir, setEditingFir] = useState<FirRecord | null>(null);
  const [mefStatus, setMefStatus] = useState<FirRecord['status']>('REGISTERED');
  const [mefDetails, setMefDetails] = useState('');
  const [mefNotes, setMefNotes] = useState('');

  // Inline forms
  const [ceTitle, setCeTitle] = useState('');
  const [ceVis, setCeVis] = useState<EventVisibility>('CITIZEN_VISIBLE');
  const [ceStatus, setCeStatus] = useState<CaseStatus | ''>('');
  const [ceDesc, setCeDesc] = useState('');
  const [noteTxt, setNoteTxt] = useState('');

  if (!user) return null;

  const result = resolvedId ? getAuthorizedCaseById(user, resolvedId) : { error: 'NOT_FOUND' as const, caseRecord: null };
  const caseRecord = result.caseRecord;

  if (result.error || !caseRecord) {
    return (
      <>
        <Link to={`${basePath}/cases`} className="tv-btn tv-btn-ghost tv-btn-sm" style={{ marginBottom: '0.75rem' }}>
          {backLabel}
        </Link>
        <div className="tv-notice tv-notice-danger">
          Case file could not be loaded or is outside your authorized scope.
        </div>
      </>
    );
  }

  const officers = state.users.filter((u) => u.isActive && u.roles.includes('POLICE_OFFICER'));
  const unlinkedComplaints = listAuthorizedComplaints(user).filter(
    (c) => !c.caseId && c.status !== 'REJECTED' && c.status !== 'CLOSED'
  );
  const openAlert = caseRecord.deadline?.alerts.find((a) => a.status === 'OPEN');
  const auditLogs = state.auditLogs.filter(
    (l) => l.entityId === caseRecord.id || l.entityReference === caseRecord.caseReferenceId
  );

  const openStatusModal = () => {
    setMsStatus(caseRecord.status);
    setMsDesc('');
    setMsCloseReason('');
    setStatusModalOpen(true);
  };

  const handleStatusSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      updateCaseStatus({
        user,
        caseId: caseRecord.id,
        status: msStatus,
        visibility: msVis,
        description: msDesc,
        closedReason: msCloseReason
      });
      setStatusModalOpen(false);
      showToast('Case Status Updated', 'Status updated and audited.', 'success');
      refreshState();
    } catch (err) {
      showToast('Update Failed', err instanceof Error ? err.message : 'Error', 'error');
    }
  };

  const handleAssignSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      assignCaseOfficer({ user, caseId: caseRecord.id, officerId: maOfficer, reason: maReason });
      setAssignModalOpen(false);
      setMaReason('');
      showToast('Case Assigned', 'Investigating officer assignment recorded.', 'success');
      refreshState();
    } catch (err) {
      showToast('Assignment Failed', err instanceof Error ? err.message : 'Error', 'error');
    }
  };

  const handleLinkSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      linkComplaintToCase({ user, caseId: caseRecord.id, complaintId: mlComp });
      setLinkModalOpen(false);
      setMlComp('');
      showToast('Complaint Linked', 'Complaint linked to this case.', 'success');
      refreshState();
    } catch (err) {
      showToast('Link Failed', err instanceof Error ? err.message : 'Error', 'error');
    }
  };

  const handleAddEvent = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      addCaseEvent({
        user,
        caseId: caseRecord.id,
        title: ceTitle,
        visibility: ceVis,
        newCaseStatus: ceStatus,
        description: ceDesc
      });
      setCeTitle('');
      setCeStatus('');
      setCeDesc('');
      showToast('Timeline Updated', 'Investigation event recorded.', 'success');
      refreshState();
    } catch (err) {
      showToast('Update Failed', err instanceof Error ? err.message : 'Unable to record timeline event', 'error');
    }
  };

  const handleEvidenceUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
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
        description: 'Officer evidence record',
        caseId: caseRecord.id
      });
      showToast('Evidence Hash Saved', `SHA-256 computed for ${file.name}.`, 'success');
      refreshState();
    } catch (err) {
      showToast('Hashing Error', err instanceof Error ? err.message : 'Web Crypto error', 'error');
    }
  };

  const handleScheduleVisit = (e: React.FormEvent) => {
    e.preventDefault();
    scheduleCaseVisit({
      user,
      caseId: caseRecord.id,
      purpose: mvPurpose,
      scheduledAt: mvDt,
      notes: mvNotes
    });
    setVisitModalOpen(false);
    setMvPurpose('');
    setMvNotes('');
    showToast('Visit Scheduled', 'Field verification visit created.', 'success');
    refreshState();
  };

  const handleCreateFir = (e: React.FormEvent) => {
    e.preventDefault();
    createFirRecord({
      user,
      caseId: caseRecord.id,
      firNumber: mfNum,
      officialReferenceDetails: mfDetails,
      notes: mfNotes
    });
    setFirModalOpen(false);
    setMfNum('');
    setMfDetails('');
    setMfNotes('');
    showToast('FIR Reference Recorded', 'FIR reference entry added to case.', 'success');
    refreshState();
  };

  const handleEditFir = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingFir) return;
    updateFirRecord({
      user,
      firId: editingFir.id,
      status: mefStatus,
      officialReferenceDetails: mefDetails,
      notes: mefNotes
    });
    setEditingFir(null);
    showToast('FIR Updated', 'FIR record amended and audited.', 'success');
    refreshState();
  };

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteTxt.trim()) return;
    addCaseInternalNote({ user, caseId: caseRecord.id, content: noteTxt });
    setNoteTxt('');
    showToast('Internal Note Saved', 'Note recorded inside restricted case ledger.', 'success');
    refreshState();
  };

  return (
    <>
      <Link to={`${basePath}/cases`} className="tv-btn tv-btn-ghost tv-btn-sm" style={{ marginBottom: '0.75rem' }}>
        {backLabel}
      </Link>

      <div className="tv-sheet-padded" style={{ borderTop: '3px solid var(--ink-navy)', marginBottom: '1.15rem' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem' }}>
          <div>
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.55rem', marginBottom: '0.55rem' }}>
              <ReferencePill reference={caseRecord.caseReferenceId} copyable />
              <StatusStamp status={caseRecord.status} />
              {caseRecord.deadline && (
                <SlaBadge status={caseRecord.deadline.escalationStatus} deadlineDate={caseRecord.deadline.deadlineDate} />
              )}
            </div>
            <h1 style={{ fontSize: '1.45rem', marginBottom: '0.25rem' }}>{caseRecord.title}</h1>
            <p style={{ margin: 0, color: 'var(--secondary-text)', fontSize: '0.9rem' }}>
              {caseRecord.category} · {caseRecord.station?.name || ''} · Priority: {caseRecord.priority}
            </p>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
            {hasPermission(user, 'case:update') && (
              <button type="button" className="tv-btn tv-btn-secondary tv-btn-sm" onClick={openStatusModal}>
                Update / Close Case
              </button>
            )}
            {hasRole(user, 'OC', 'SENIOR_AUTHORITY') && (
              <button
                type="button"
                className="tv-btn tv-btn-primary tv-btn-sm"
                onClick={() => {
                  setMaOfficer(caseRecord.assignedOfficerId || '');
                  setAssignModalOpen(true);
                }}
              >
                {caseRecord.assignedOfficer ? 'Reassign Officer' : 'Assign Officer'}
              </button>
            )}
          </div>
        </div>
      </div>

      {openAlert && (
        <div className="tv-escalation-banner" role="alert">
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 700, fontSize: '0.88rem', color: 'var(--danger)' }}>
              Accountability Escalation — Level {openAlert.level}
            </div>
            <div style={{ fontSize: '0.86rem', color: 'var(--body-text)', marginTop: 2 }}>{openAlert.message}</div>
            {caseRecord.deadline?.deadlineDate && (
              <div className="mono" style={{ fontSize: '0.78rem', color: 'var(--secondary-text)', marginTop: 3 }}>
                Configured SLA Target: {formatDateTime(caseRecord.deadline.deadlineDate)}
              </div>
            )}
          </div>
        </div>
      )}

      {/* 7 Case Tabs */}
      <div className="tv-tabs" role="tablist">
        {(
          [
            ['overview', 'Case Overview'],
            ['timeline', `Timeline (${caseRecord.events.length})`],
            ['evidence', `Evidence (${caseRecord.evidence.length})`],
            ['visits', `Visits (${caseRecord.visits.length})`],
            ['fir', `FIR Records (${caseRecord.firRecords.length})`],
            ['notes', `Internal Notes (${caseRecord.notes.length})`],
            ['activity', 'SLA & Activity Ledger']
          ] as Array<[CaseTab, string]>
        ).map(([tabKey, label]) => (
          <button
            key={tabKey}
            type="button"
            role="tab"
            aria-selected={activeTab === tabKey}
            className={`tv-tab${activeTab === tabKey ? ' active' : ''}`}
            onClick={() => setActiveTab(tabKey)}
          >
            {label}
          </button>
        ))}
      </div>

      {/* TAB 1: Overview */}
      {activeTab === 'overview' && (
        <div className="tv-split-grid">
          <div className="tv-sheet-padded">
            <h2 style={{ fontSize: '1.08rem', marginBottom: '0.65rem' }}>Case Summary &amp; Assignment</h2>
            <p style={{ fontSize: '0.9rem' }}>{caseRecord.summary || 'No summary recorded.'}</p>
            <hr className="tv-divider" />
            <div className="tv-grid-2" style={{ fontSize: '0.84rem' }}>
              <div>
                <strong>Investigating Officer:</strong> {caseRecord.assignedOfficer?.fullName || 'Unassigned'}
              </div>
              <div>
                <strong>Supervising Officer:</strong> {caseRecord.supervisingOfficer?.fullName || '—'}
              </div>
              <div>
                <strong>Station:</strong> {caseRecord.station?.name || '—'}
              </div>
              <div>
                <strong>Configured SLA Target:</strong>{' '}
                {caseRecord.deadline ? formatDate(caseRecord.deadline.deadlineDate) : 'Not configured'}
              </div>
            </div>
            {hasPermission(user, 'case:create') && (
              <div style={{ marginTop: '0.85rem' }}>
                <button
                  type="button"
                  className="tv-btn tv-btn-secondary tv-btn-sm"
                  onClick={() => setLinkModalOpen(true)}
                >
                  + Link Existing Complaint
                </button>
              </div>
            )}
            <hr className="tv-divider" />
            <h3 style={{ fontSize: '0.98rem', marginBottom: '0.5rem' }}>Linked Citizen Complaints</h3>
            {caseRecord.complaints.length === 0 ? (
              <p style={{ margin: 0, color: 'var(--secondary-text)', fontSize: '0.84rem' }}>No linked complaints.</p>
            ) : (
              caseRecord.complaints.map((c) => (
                <div
                  key={c.id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '0.45rem 0',
                    borderBottom: '1px solid #ECEFEA',
                    gap: '0.5rem'
                  }}
                >
                  <div>
                    <ReferencePill reference={c.referenceId} />{' '}
                    <span style={{ fontSize: '0.85rem', marginLeft: 6 }}>{c.subject}</span>
                  </div>
                  <StatusStamp status={c.status} />
                </div>
              ))
            )}
          </div>

          <div className="tv-sheet-padded">
            <h2 style={{ fontSize: '1.08rem', marginBottom: '0.65rem' }}>Assignment History</h2>
            {caseRecord.assignments.length === 0 ? (
              <p style={{ margin: 0, color: 'var(--secondary-text)' }}>No assignment history yet.</p>
            ) : (
              caseRecord.assignments.map((a) => (
                <div key={a.id} style={{ borderBottom: '1px solid #ECEFEA', padding: '0.55rem 0', fontSize: '0.84rem' }}>
                  <div>
                    <strong>{getUserById(state, a.officerId)?.fullName || 'Officer'}</strong>{' '}
                    {a.isActive && (
                      <span className="mono" style={{ color: 'var(--success)', fontSize: '0.75rem' }}>
                        (ACTIVE)
                      </span>
                    )}
                  </div>
                  <div style={{ color: 'var(--secondary-text)', fontSize: '0.78rem' }}>
                    Assigned by {getUserById(state, a.assignedById)?.fullName || 'Supervisor'} on{' '}
                    {formatDateTime(a.assignedAt)}
                  </div>
                  {a.reason && <div style={{ fontSize: '0.8rem', marginTop: 2 }}>{a.reason}</div>}
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* TAB 2: Timeline */}
      {activeTab === 'timeline' && (
        <div className="tv-split-grid">
          <div className="tv-sheet-padded">
            <h2 style={{ fontSize: '1.08rem', marginBottom: '0.85rem' }}>Investigation Timeline</h2>
            <TimelineList events={caseRecord.events} viewerRole={user.primaryRole} showVisibilityBadge />
          </div>
          <form className="tv-sheet-padded" onSubmit={handleAddEvent}>
            <h2 style={{ fontSize: '1.08rem', marginBottom: '0.75rem' }}>{timelineHeading}</h2>
            <div className="tv-field">
              <label className="tv-label" htmlFor="ce-title">
                Update Title <span className="tv-required">*</span>
              </label>
              <input
                id="ce-title"
                required
                className="tv-input"
                placeholder="e.g. Witness statement recorded"
                value={ceTitle}
                onChange={(e) => setCeTitle(e.target.value)}
              />
            </div>
            <div className="tv-field">
              <label className="tv-label" htmlFor="ce-vis">
                Visibility Level
              </label>
              <select
                id="ce-vis"
                className="tv-select"
                value={ceVis}
                onChange={(e) => setCeVis(e.target.value as EventVisibility)}
              >
                <option value="CITIZEN_VISIBLE">CITIZEN_VISIBLE (Shown to complainant)</option>
                <option value="INTERNAL_ONLY">INTERNAL_ONLY (Hidden from citizen)</option>
              </select>
            </div>
            <div className="tv-field">
              <label className="tv-label" htmlFor="ce-status">
                Update Case Status (Optional)
              </label>
              <select
                id="ce-status"
                className="tv-select"
                value={ceStatus}
                onChange={(e) => setCeStatus(e.target.value as CaseStatus | '')}
              >
                <option value="">-- Keep current status --</option>
                <option value="INVESTIGATING">Investigating</option>
                <option value="REPORT_SUBMITTED">Report Submitted</option>
                <option value="CLOSED">Closed</option>
              </select>
            </div>
            <div className="tv-field">
              <label className="tv-label" htmlFor="ce-desc">
                Description <span className="tv-required">*</span>
              </label>
              <textarea
                id="ce-desc"
                required
                minLength={5}
                className="tv-textarea"
                value={ceDesc}
                onChange={(e) => setCeDesc(e.target.value)}
              />
            </div>
            <button type="submit" className="tv-btn tv-btn-primary">
              Add Timeline Event
            </button>
          </form>
        </div>
      )}

      {/* TAB 3: Evidence */}
      {activeTab === 'evidence' && (
        <div className="tv-sheet-padded">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.85rem', flexWrap: 'wrap', gap: '0.5rem' }}>
            <h2 style={{ fontSize: '1.08rem', margin: 0 }}>Case Evidence Vault (Web Crypto SHA-256)</h2>
            <label className="tv-btn tv-btn-primary tv-btn-sm" style={{ cursor: 'pointer' }}>
              Add Officer Evidence
              <input
                type="file"
                accept=".jpg,.jpeg,.png,.pdf,.mp3,.wav,.mp4"
                style={{ display: 'none' }}
                onChange={handleEvidenceUpload}
              />
            </label>
          </div>
          <EvidenceTable items={caseRecord.evidence} canVerify />
        </div>
      )}

      {/* TAB 4: Visits */}
      {activeTab === 'visits' && (
        <div className="tv-sheet-padded">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.85rem', flexWrap: 'wrap', gap: '0.5rem' }}>
            <h2 style={{ fontSize: '1.08rem', margin: 0 }}>
              Investigation Visits &amp; Simulated OTP Verification
            </h2>
            {hasRole(user, 'POLICE_OFFICER', 'OC') && (
              <button
                type="button"
                className="tv-btn tv-btn-primary tv-btn-sm"
                onClick={() => {
                  setMvDt(new Date(Date.now() + 3600000).toISOString().slice(0, 16));
                  setVisitModalOpen(true);
                }}
              >
                + Schedule Visit
              </button>
            )}
          </div>
          <VisitCards visits={caseRecord.visits} mode="OFFICER" />
        </div>
      )}

      {/* TAB 5: FIR Records */}
      {activeTab === 'fir' && (
        <div className="tv-sheet-padded">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.85rem', flexWrap: 'wrap', gap: '0.5rem' }}>
            <div>
              <h2 style={{ fontSize: '1.08rem', margin: 0 }}>Authorized FIR Reference Records</h2>
              <p style={{ fontSize: '0.82rem', color: 'var(--secondary-text)', margin: '0.2rem 0 0 0' }}>
                FIR records are separate from citizen complaints and can only be recorded by authorized police personnel after formal review.
              </p>
            </div>
            {hasPermission(user, 'fir:manage') && (
              <button type="button" className="tv-btn tv-btn-primary tv-btn-sm" onClick={() => setFirModalOpen(true)}>
                + Record FIR Entry
              </button>
            )}
          </div>
          <div className="tv-table-wrap">
            <table className="tv-table">
              <thead>
                <tr>
                  <th>FIR Number</th>
                  <th>Registration Date</th>
                  <th>Recording Officer</th>
                  <th>Status</th>
                  <th>Reference Details</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {caseRecord.firRecords.length === 0 ? (
                  <tr>
                    <td colSpan={6} style={{ textAlign: 'center', color: 'var(--secondary-text)' }}>
                      No FIR reference record has been attached to this case.
                    </td>
                  </tr>
                ) : (
                  caseRecord.firRecords.map((f) => (
                    <tr key={f.id}>
                      <td>
                        <ReferencePill reference={f.firNumber} />
                      </td>
                      <td className="mono" style={{ fontSize: '0.8rem' }}>
                        {formatDate(f.registrationDate)}
                      </td>
                      <td>{getUserById(state, f.recordingOfficerId)?.fullName || 'Officer'}</td>
                      <td>
                        <StatusStamp status={f.status} />
                      </td>
                      <td style={{ fontSize: '0.84rem' }}>{f.officialReferenceDetails}</td>
                      <td>
                        {hasPermission(user, 'fir:manage') && (
                          <button
                            type="button"
                            className="tv-btn tv-btn-secondary tv-btn-sm"
                            onClick={() => {
                              setEditingFir(f);
                              setMefStatus(f.status);
                              setMefDetails(f.officialReferenceDetails);
                              setMefNotes(f.notes || '');
                            }}
                          >
                            Amend
                          </button>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 6: Internal Notes */}
      {activeTab === 'notes' && (
        <div className="tv-sheet-padded" style={{ background: '#FAF9F6' }}>
          <h2 style={{ fontSize: '1.08rem', marginBottom: '0.3rem' }}>Restricted Internal Notes</h2>
          <p style={{ fontSize: '0.8rem', color: 'var(--secondary-text)', marginBottom: '0.85rem' }}>
            These notes are strictly internal and never exposed to citizens.
          </p>
          <form onSubmit={handleAddNote} style={{ marginBottom: '1rem' }}>
            <textarea
              className="tv-textarea"
              placeholder="Write an internal investigation note..."
              value={noteTxt}
              onChange={(e) => setNoteTxt(e.target.value)}
            />
            <button type="submit" className="tv-btn tv-btn-primary tv-btn-sm" style={{ marginTop: 6 }}>
              Save Internal Note
            </button>
          </form>
          <div>
            {caseRecord.notes.map((n) => (
              <div key={n.id} style={{ borderTop: 'var(--border-hairline)', paddingTop: '0.6rem', marginTop: '0.6rem' }}>
                <div style={{ fontSize: '0.9rem' }}>{n.content}</div>
                <div className="mono" style={{ fontSize: '0.75rem', color: 'var(--secondary-text)', marginTop: 2 }}>
                  {getUserById(state, n.authorId)?.fullName || 'Officer'} · {formatDateTime(n.createdAt)}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 7: SLA & Activity Ledger */}
      {activeTab === 'activity' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
          <div className="tv-sheet-padded">
            <h2 style={{ fontSize: '1.08rem', marginBottom: '0.7rem' }}>
              Configured SLA &amp; Escalation Policy
            </h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(190px,1fr))', gap: '0.75rem', fontSize: '0.85rem' }}>
              <div>
                <div style={{ color: 'var(--secondary-text)', fontSize: '0.76rem' }}>Policy</div>
                <strong>{caseRecord.deadline?.slaConfig?.name || 'Configured SLA'}</strong>
              </div>
              <div>
                <div style={{ color: 'var(--secondary-text)', fontSize: '0.76rem' }}>Status</div>
                {caseRecord.deadline ? (
                  <SlaBadge status={caseRecord.deadline.escalationStatus} deadlineDate={caseRecord.deadline.deadlineDate} />
                ) : (
                  '—'
                )}
              </div>
              <div>
                <div style={{ color: 'var(--secondary-text)', fontSize: '0.76rem' }}>Reminder Trigger</div>
                <span className="mono">
                  {caseRecord.deadline ? formatDateTime(caseRecord.deadline.reminderAt) : '—'}
                </span>
              </div>
              <div>
                <div style={{ color: 'var(--secondary-text)', fontSize: '0.76rem' }}>Escalation Level</div>
                <strong className="mono">
                  {caseRecord.deadline ? `Level ${caseRecord.deadline.escalationLevel}` : '—'}
                </strong>
              </div>
            </div>
          </div>

          <div className="tv-sheet-padded">
            <h2 style={{ fontSize: '1.08rem', marginBottom: '0.75rem' }}>Case Activity &amp; Audit Ledger</h2>
            <AuditTable logs={auditLogs} />
          </div>
        </div>
      )}

      {/* Modals */}
      <Modal open={statusModalOpen} title="Update Case Status" onClose={() => setStatusModalOpen(false)}>
        <form onSubmit={handleStatusSubmit}>
          <div className="tv-field">
            <label className="tv-label" htmlFor="ms-status">
              New Status <span className="tv-required">*</span>
            </label>
            <select
              id="ms-status"
              className="tv-select"
              value={msStatus}
              onChange={(e) => setMsStatus(e.target.value as CaseStatus)}
            >
              <option value="OPEN">Open</option>
              <option value="ASSIGNED">Assigned</option>
              <option value="INVESTIGATING">Investigating</option>
              <option value="REPORT_SUBMITTED">Report Submitted</option>
              <option value="CLOSED">Closed</option>
            </select>
          </div>
          <div className="tv-field">
            <label className="tv-label" htmlFor="ms-vis">
              Timeline Visibility
            </label>
            <select
              id="ms-vis"
              className="tv-select"
              value={msVis}
              onChange={(e) => setMsVis(e.target.value as EventVisibility)}
            >
              <option value="CITIZEN_VISIBLE">CITIZEN_VISIBLE</option>
              <option value="INTERNAL_ONLY">INTERNAL_ONLY</option>
            </select>
          </div>
          <div className="tv-field">
            <label className="tv-label" htmlFor="ms-desc">
              Status Summary <span className="tv-required">*</span>
            </label>
            <textarea
              id="ms-desc"
              required
              minLength={5}
              className="tv-textarea"
              value={msDesc}
              onChange={(e) => setMsDesc(e.target.value)}
            />
          </div>
          {msStatus === 'CLOSED' && (
            <div className="tv-field">
              <label className="tv-label" htmlFor="ms-close-reason">
                Official Closure Reason <span className="tv-required">*</span>
              </label>
              <textarea
                id="ms-close-reason"
                className="tv-textarea"
                placeholder="Required when closing a case record..."
                value={msCloseReason}
                onChange={(e) => setMsCloseReason(e.target.value)}
              />
            </div>
          )}
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
            <button type="button" className="tv-btn tv-btn-secondary" onClick={() => setStatusModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="tv-btn tv-btn-primary">
              Save Status
            </button>
          </div>
        </form>
      </Modal>

      <Modal open={assignModalOpen} title="Assign Investigating Officer" onClose={() => setAssignModalOpen(false)}>
        <form onSubmit={handleAssignSubmit}>
          <div className="tv-field">
            <label className="tv-label" htmlFor="ma-off">
              Officer <span className="tv-required">*</span>
            </label>
            <select
              id="ma-off"
              required
              className="tv-select"
              value={maOfficer}
              onChange={(e) => setMaOfficer(e.target.value)}
            >
              <option value="">-- Select Officer --</option>
              {officers.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.fullName} ({o.badgeNumber || 'IO'})
                </option>
              ))}
            </select>
          </div>
          <div className="tv-field">
            <label className="tv-label" htmlFor="ma-reason">
              Assignment Reason
            </label>
            <input
              id="ma-reason"
              className="tv-input"
              placeholder="Optional reassignment or workload note"
              value={maReason}
              onChange={(e) => setMaReason(e.target.value)}
            />
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
            <button type="button" className="tv-btn tv-btn-secondary" onClick={() => setAssignModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="tv-btn tv-btn-primary">
              Confirm Assignment
            </button>
          </div>
        </form>
      </Modal>

      <Modal open={linkModalOpen} title="Link Complaint to Case" onClose={() => setLinkModalOpen(false)}>
        <form onSubmit={handleLinkSubmit}>
          <div className="tv-field">
            <label className="tv-label" htmlFor="ml-comp">
              Unlinked Complaint <span className="tv-required">*</span>
            </label>
            <select
              id="ml-comp"
              required
              className="tv-select"
              value={mlComp}
              onChange={(e) => setMlComp(e.target.value)}
            >
              <option value="">-- Select Complaint --</option>
              {unlinkedComplaints.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.referenceId} — {c.subject}
                </option>
              ))}
            </select>
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
            <button type="button" className="tv-btn tv-btn-secondary" onClick={() => setLinkModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="tv-btn tv-btn-primary">
              Link Complaint
            </button>
          </div>
        </form>
      </Modal>

      <Modal open={visitModalOpen} title="Schedule Investigation Visit" onClose={() => setVisitModalOpen(false)}>
        <form onSubmit={handleScheduleVisit}>
          <div className="tv-field">
            <label className="tv-label" htmlFor="mv-purpose">
              Visit Purpose <span className="tv-required">*</span>
            </label>
            <input
              id="mv-purpose"
              required
              minLength={5}
              className="tv-input"
              placeholder="e.g. Site verification and witness interview"
              value={mvPurpose}
              onChange={(e) => setMvPurpose(e.target.value)}
            />
          </div>
          <div className="tv-field">
            <label className="tv-label" htmlFor="mv-dt">
              Planned Date &amp; Time <span className="tv-required">*</span>
            </label>
            <input
              id="mv-dt"
              type="datetime-local"
              required
              className="tv-input"
              value={mvDt}
              onChange={(e) => setMvDt(e.target.value)}
            />
          </div>
          <div className="tv-field">
            <label className="tv-label" htmlFor="mv-notes">
              Notes
            </label>
            <input id="mv-notes" className="tv-input" value={mvNotes} onChange={(e) => setMvNotes(e.target.value)} />
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
            <button type="button" className="tv-btn tv-btn-secondary" onClick={() => setVisitModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="tv-btn tv-btn-primary">
              Schedule Visit
            </button>
          </div>
        </form>
      </Modal>

      <Modal open={firModalOpen} title="Record Authorized FIR Reference" onClose={() => setFirModalOpen(false)}>
        <form onSubmit={handleCreateFir}>
          <div className="tv-field">
            <label className="tv-label" htmlFor="mf-num">
              FIR Reference Number (Blank to auto-generate)
            </label>
            <input
              id="mf-num"
              className="tv-input mono"
              placeholder="e.g. TRV-FIR-2026-000002"
              value={mfNum}
              onChange={(e) => setMfNum(e.target.value)}
            />
          </div>
          <div className="tv-field">
            <label className="tv-label" htmlFor="mf-details">
              Official Reference Details <span className="tv-required">*</span>
            </label>
            <textarea
              id="mf-details"
              required
              minLength={5}
              className="tv-textarea"
              value={mfDetails}
              onChange={(e) => setMfDetails(e.target.value)}
            />
          </div>
          <div className="tv-field">
            <label className="tv-label" htmlFor="mf-notes">
              Additional Notes
            </label>
            <input id="mf-notes" className="tv-input" value={mfNotes} onChange={(e) => setMfNotes(e.target.value)} />
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
            <button type="button" className="tv-btn tv-btn-secondary" onClick={() => setFirModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="tv-btn tv-btn-primary">
              Save FIR Record
            </button>
          </div>
        </form>
      </Modal>

      <Modal open={Boolean(editingFir)} title="Amend FIR Reference Record" onClose={() => setEditingFir(null)}>
        <form onSubmit={handleEditFir}>
          <div className="tv-field">
            <label className="tv-label" htmlFor="mef-status">
              Status
            </label>
            <select
              id="mef-status"
              className="tv-select"
              value={mefStatus}
              onChange={(e) => setMefStatus(e.target.value as FirRecord['status'])}
            >
              <option value="DRAFT">Draft</option>
              <option value="REGISTERED">Registered</option>
              <option value="AMENDED">Amended</option>
              <option value="CANCELLED">Cancelled</option>
            </select>
          </div>
          <div className="tv-field">
            <label className="tv-label" htmlFor="mef-details">
              Official Reference Details <span className="tv-required">*</span>
            </label>
            <textarea
              id="mef-details"
              required
              minLength={5}
              className="tv-textarea"
              value={mefDetails}
              onChange={(e) => setMefDetails(e.target.value)}
            />
          </div>
          <div className="tv-field">
            <label className="tv-label" htmlFor="mef-notes">
              Notes
            </label>
            <input id="mef-notes" className="tv-input" value={mefNotes} onChange={(e) => setMefNotes(e.target.value)} />
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
            <button type="button" className="tv-btn tv-btn-secondary" onClick={() => setEditingFir(null)}>
              Cancel
            </button>
            <button type="submit" className="tv-btn tv-btn-primary">
              Save FIR Update
            </button>
          </div>
        </form>
      </Modal>
    </>
  );
};
