/* ==========================================================================
   truVOX — Core Business Logic & Workflow Operations
   Complaints, Cases, GD/FIR Separation, Web Crypto SHA-256, Visits, SLA
   ========================================================================== */

import type {
  CasePriority,
  CaseRecord,
  CaseStatus,
  ComplaintRecord,
  ComplaintStatus,
  ComplaintType,
  EnrichedCase,
  EnrichedComplaint,
  EventVisibility,
  EvidenceRecord,
  FirRecord,
  GdRecord,
  InvestigationVisit,
  PoliceStation,
  RoleName,
  SessionUser,
  TimelineEvent
} from '../types/truvox';
import { canAccessCase, canAccessComplaint, hasRole } from './authService';
import {
  appendAudit,
  generateId,
  getState,
  getStationById,
  getUserById,
  nextFormattedReference,
  pushNotification,
  updateState
} from './storage';

/* --------------------------------------------------------------------------
   1. Date, Size & Status Helpers
   -------------------------------------------------------------------------- */

export function formatDate(iso: string | null | undefined): string {
  if (!iso) return '—';
  const d = new Date(iso);
  return Number.isNaN(d.getTime())
    ? String(iso)
    : d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
}

export function formatDateTime(iso: string | null | undefined): string {
  if (!iso) return '—';
  const d = new Date(iso);
  return Number.isNaN(d.getTime())
    ? String(iso)
    : d.toLocaleString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
      });
}

export function formatBytes(bytes: number): string {
  const n = Number(bytes) || 0;
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / (1024 * 1024)).toFixed(2)} MB`;
}

/* --------------------------------------------------------------------------
   2. Evidence SHA-256 Hashing & Verification (Browser Web Crypto API)
   -------------------------------------------------------------------------- */

export function getUploadConfig() {
  const state = getState();
  const maxSetting = state.systemSettings.find((s) => s.key === 'max_evidence_size_mb');
  const typesSetting = state.systemSettings.find((s) => s.key === 'allowed_evidence_types');
  const maxMb = Number(maxSetting?.value) || 20;
  const types = Array.isArray(typesSetting?.value)
    ? (typesSetting.value as string[])
    : ['JPEG', 'PNG', 'PDF', 'MP3', 'WAV', 'MP4'];
  const exts: string[] = [];
  for (const t of types) {
    const up = String(t).toUpperCase();
    if (up === 'JPEG' || up === 'JPG') exts.push('.jpg', '.jpeg');
    else exts.push(`.${up.toLowerCase()}`);
  }
  return { maxBytes: maxMb * 1024 * 1024, maxMb, allowedExtensions: exts };
}

export function validateEvidenceFile(file: File): { ok: boolean; error?: string } {
  const cfg = getUploadConfig();
  const lower = file.name.toLowerCase();
  const validExt = cfg.allowedExtensions.some((ext) => lower.endsWith(ext));
  if (!validExt) {
    return { ok: false, error: `${file.name} is not an allowed format (${cfg.allowedExtensions.join(', ')}).` };
  }
  if (file.size > cfg.maxBytes) {
    return { ok: false, error: `${file.name} exceeds the configured ${cfg.maxMb} MB limit.` };
  }
  return { ok: true };
}

export async function computeFileSha256(file: File): Promise<string> {
  if (!window.crypto || !window.crypto.subtle || typeof window.crypto.subtle.digest !== 'function') {
    throw new Error('Web Crypto API (crypto.subtle.digest) is unavailable in this browser context.');
  }
  const buffer = await file.arrayBuffer();
  const hashBuffer = await window.crypto.subtle.digest('SHA-256', buffer);
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export function saveEvidenceMetadata({
  user,
  file,
  sha256Hash,
  description = '',
  complaintId = null,
  caseId = null
}: {
  user: SessionUser;
  file: File;
  sha256Hash: string;
  description?: string;
  complaintId?: string | null;
  caseId?: string | null;
}): EvidenceRecord {
  return updateState((state) => {
    const evidenceReferenceId = nextFormattedReference(
      'TRV-EVD',
      state.evidence.map((e) => e.evidenceReferenceId)
    );
    const idx = file.name.lastIndexOf('.');
    const ext = idx >= 0 ? file.name.slice(idx).toLowerCase() : '.bin';
    const record: EvidenceRecord = {
      id: generateId('evd'),
      evidenceReferenceId,
      complaintId,
      caseId,
      uploaderId: user.id,
      originalFilename: file.name,
      mimeType: file.type || 'application/octet-stream',
      fileExtension: ext,
      fileSizeBytes: file.size,
      sha256Hash,
      description: description.trim() || null,
      status: 'ACTIVE',
      lastVerifiedAt: null,
      lastVerifiedById: null,
      lastVerificationResult: null,
      createdAt: new Date().toISOString(),
      verificationLogs: []
    };
    state.evidence.unshift(record);
    appendAudit(state, {
      actor: user,
      action: 'EVIDENCE_METADATA_RECORDED',
      entityType: 'Evidence',
      entityId: record.id,
      entityReference: record.evidenceReferenceId,
      metadata: { filename: record.originalFilename, sha256Hash }
    });
    return record;
  });
}

export interface EvidenceVerifyResult {
  evidenceReferenceId: string;
  originalFilename: string;
  comparedFilename: string;
  recordedHash: string;
  computedHash: string;
  result: 'MATCH' | 'MISMATCH';
  verifiedAt: string;
}

export function verifyEvidenceHashAgainstFile({
  user,
  evidenceId,
  computedHash,
  comparedFilename
}: {
  user: SessionUser;
  evidenceId: string;
  computedHash: string;
  comparedFilename: string;
}): EvidenceVerifyResult {
  return updateState((state) => {
    const ev = state.evidence.find((e) => e.id === evidenceId);
    if (!ev) throw new Error('Evidence record not found.');
    const result: 'MATCH' | 'MISMATCH' = computedHash === ev.sha256Hash ? 'MATCH' : 'MISMATCH';
    const now = new Date().toISOString();
    ev.lastVerifiedAt = now;
    ev.lastVerifiedById = user.id;
    ev.lastVerificationResult = result;
    ev.status = result === 'MATCH' ? 'VERIFIED' : 'INTEGRITY_MISMATCH';
    ev.verificationLogs = ev.verificationLogs || [];
    ev.verificationLogs.unshift({
      id: generateId('evlog'),
      verifiedById: user.id,
      recordedHash: ev.sha256Hash,
      computedHash,
      comparedFilename,
      result,
      verifiedAt: now
    });
    appendAudit(state, {
      actor: user,
      action: 'EVIDENCE_INTEGRITY_VERIFIED',
      entityType: 'Evidence',
      entityId: ev.id,
      entityReference: ev.evidenceReferenceId,
      metadata: { result, computedHash, comparedFilename }
    });
    return {
      evidenceReferenceId: ev.evidenceReferenceId,
      originalFilename: ev.originalFilename,
      comparedFilename,
      recordedHash: ev.sha256Hash,
      computedHash,
      result,
      verifiedAt: now
    };
  });
}

/* --------------------------------------------------------------------------
   3. Timeline Filtering & SLA Monitoring
   -------------------------------------------------------------------------- */

export function filterEventsForViewer(
  events: TimelineEvent[],
  viewerRole: RoleName | 'PUBLIC' | 'CITIZEN'
): TimelineEvent[] {
  if (!Array.isArray(events)) return [];
  const sorted = [...events].sort((a, b) => new Date(a.occurredAt).getTime() - new Date(b.occurredAt).getTime());
  if (!viewerRole || viewerRole === 'CITIZEN' || viewerRole === 'PUBLIC') {
    return sorted.filter((ev) => ev.visibility === 'CITIZEN_VISIBLE');
  }
  return sorted;
}

export function addDuration(startDate: Date, days: number, basis: 'CALENDAR_DAYS' | 'BUSINESS_DAYS'): Date {
  const result = new Date(startDate.getTime());
  if (basis === 'CALENDAR_DAYS') {
    result.setDate(result.getDate() + days);
    return result;
  }
  let added = 0;
  while (added < days) {
    result.setDate(result.getDate() + 1);
    const day = result.getDay();
    if (day !== 0 && day !== 6) added += 1;
  }
  return result;
}

export function computeReminderDate(startDate: Date, deadlineDate: Date, reminderPct: number): Date {
  const totalMs = Math.max(deadlineDate.getTime() - startDate.getTime(), 60000);
  return new Date(startDate.getTime() + Math.floor((totalMs * reminderPct) / 100));
}

export function runSlaMonitoringCycle(actor: SessionUser | null = null) {
  return updateState((state) => {
    const now = new Date();
    let checked = 0;
    let remindersCreated = 0;
    let overdueCreated = 0;
    let escalationsCreated = 0;

    for (const c of state.cases) {
      if (c.status === 'CLOSED' || !c.deadline) continue;
      checked += 1;
      const dl = c.deadline;
      const cfg = state.slaConfigs.find((s) => s.id === dl.slaConfigId) || state.slaConfigs[0];
      if (!cfg) continue;

      const deadlineDate = new Date(dl.deadlineDate);
      const reminderAt = new Date(dl.reminderAt);
      const escDays = Number(cfg.escalationThresholdDays) || 2;
      const escalationTriggerAt = new Date(deadlineDate.getTime() + escDays * 86400000);
      const level3TriggerAt = new Date(deadlineDate.getTime() + Math.max(escDays * 2, escDays + 2) * 86400000);

      const ensureAlert = (
        uniqueKey: string,
        {
          level,
          targetRole,
          alertType,
          message
        }: { level: number; targetRole: RoleName; alertType: 'REMINDER' | 'OVERDUE' | 'ESCALATION'; message: string }
      ) => {
        if (state.escalationAlerts.some((a) => a.uniqueKey === uniqueKey)) return false;
        const recipient =
          targetRole === 'POLICE_OFFICER' && c.assignedOfficerId
            ? state.users.find((u) => u.id === c.assignedOfficerId && u.isActive)
            : targetRole === 'OC'
              ? state.users.find(
                  (u) => u.isActive && u.roles.includes('OC') && (!u.stationId || u.stationId === c.stationId)
                )
              : state.users.find((u) => u.isActive && u.roles.includes(targetRole));

        state.escalationAlerts.unshift({
          id: generateId('esc'),
          caseId: c.id,
          caseDeadlineId: dl.id,
          level,
          targetRole,
          targetUserId: recipient?.id || null,
          alertType,
          message,
          status: 'OPEN',
          acknowledgedById: null,
          acknowledgedAt: null,
          uniqueKey,
          createdAt: now.toISOString()
        });
        if (recipient) {
          pushNotification(state, {
            recipientId: recipient.id,
            title: `SLA ${alertType}: ${c.caseReferenceId}`,
            message,
            category: 'SLA_ACCOUNTABILITY',
            relatedType: 'CASE',
            relatedId: c.id,
            relatedReference: c.caseReferenceId
          });
        }
        appendAudit(state, {
          actor,
          action: `SLA_${alertType}_GENERATED`,
          entityType: 'Case',
          entityId: c.id,
          entityReference: c.caseReferenceId,
          metadata: { level, targetRole, uniqueKey }
        });
        return true;
      };

      if (now >= reminderAt && now < deadlineDate && !dl.reminderSentAt) {
        if (
          ensureAlert(`${dl.id}:REMINDER`, {
            level: 1,
            targetRole: cfg.escalationLevel1Role || 'POLICE_OFFICER',
            alertType: 'REMINDER',
            message: `Case ${c.caseReferenceId} is approaching its configured SLA target (${dl.deadlineDate.slice(0, 10)}).`
          })
        ) {
          remindersCreated += 1;
        }
        dl.reminderSentAt = now.toISOString();
        if (dl.escalationStatus === 'ON_TRACK') {
          dl.escalationStatus = 'APPROACHING_DEADLINE';
          dl.escalationLevel = Math.max(dl.escalationLevel || 0, 1);
        }
      }
      if (now >= deadlineDate) {
        if (
          ensureAlert(`${dl.id}:OVERDUE`, {
            level: 2,
            targetRole: cfg.escalationLevel2Role || 'OC',
            alertType: 'OVERDUE',
            message: `Case ${c.caseReferenceId} has exceeded its configured SLA deadline (${dl.deadlineDate.slice(0, 10)}).`
          })
        ) {
          overdueCreated += 1;
        }
        if (dl.escalationStatus === 'ON_TRACK' || dl.escalationStatus === 'APPROACHING_DEADLINE') {
          dl.escalationStatus = 'OVERDUE';
          dl.escalationLevel = Math.max(dl.escalationLevel || 0, 2);
        }
      }
      if (now >= escalationTriggerAt) {
        if (
          ensureAlert(`${dl.id}:ESCALATION:L2`, {
            level: 2,
            targetRole: cfg.escalationLevel2Role || 'OC',
            alertType: 'ESCALATION',
            message: `Case ${c.caseReferenceId} escalated to Level 2 (${cfg.escalationLevel2Role || 'OC'}) after passing threshold.`
          })
        ) {
          escalationsCreated += 1;
        }
        dl.escalationStatus = 'ESCALATED';
        dl.escalationLevel = Math.max(dl.escalationLevel || 0, 2);
      }
      if (now >= level3TriggerAt) {
        if (
          ensureAlert(`${dl.id}:ESCALATION:L3`, {
            level: 3,
            targetRole: cfg.escalationLevel3Role || 'SENIOR_AUTHORITY',
            alertType: 'ESCALATION',
            message: `Case ${c.caseReferenceId} escalated to Level 3 (${cfg.escalationLevel3Role || 'SENIOR_AUTHORITY'}) due to prolonged SLA overdue status.`
          })
        ) {
          escalationsCreated += 1;
        }
        dl.escalationStatus = 'ESCALATED';
        dl.escalationLevel = 3;
      }
    }

    return { checked, remindersCreated, overdueCreated, escalationsCreated };
  });
}

/* --------------------------------------------------------------------------
   4. Complaints Business Operations
   -------------------------------------------------------------------------- */

export function enrichComplaint(c: ComplaintRecord, state: ReturnType<typeof getState>, viewer: SessionUser | null = null): EnrichedComplaint {
  const station = getStationById(state, c.stationId);
  const citizen = getUserById(state, c.citizenId);
  const assignedOfficer = getUserById(state, c.assignedOfficerId);
  const linkedCase = c.caseId ? state.cases.find((cs) => cs.id === c.caseId) || null : null;
  const evidence = state.evidence.filter((e) => e.complaintId === c.id || (linkedCase && e.caseId === linkedCase.id));
  const isCitizenViewer = !viewer || (hasRole(viewer, 'CITIZEN') && !hasRole(viewer, 'POLICE_OFFICER', 'OC', 'SENIOR_AUTHORITY'));
  const rawEvents = state.events.filter((ev) => ev.complaintId === c.id || (linkedCase && ev.caseId === linkedCase.id));
  const events = isCitizenViewer ? rawEvents.filter((ev) => ev.visibility === 'CITIZEN_VISIBLE') : rawEvents;
  const notes = isCitizenViewer
    ? []
    : state.internalNotes
        .filter((n) => n.complaintId === c.id || (linkedCase && n.caseId === linkedCase.id))
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  return {
    ...c,
    station,
    citizen,
    assignedOfficer,
    case: linkedCase ? { ...linkedCase, assignedOfficer: getUserById(state, linkedCase.assignedOfficerId) } : null,
    evidence,
    events,
    notes
  };
}

export function listAuthorizedComplaints(
  user: SessionUser,
  { search = '', status = '', category = '', stationId = '', sortOrder = 'desc' }: {
    search?: string;
    status?: string;
    category?: string;
    stationId?: string;
    sortOrder?: 'asc' | 'desc';
  } = {}
): EnrichedComplaint[] {
  const state = getState();
  let items = state.complaints.filter((c) => canAccessComplaint(user, c, state));
  if (search.trim()) {
    const q = search.trim().toLowerCase();
    items = items.filter(
      (c) =>
        c.referenceId.toLowerCase().includes(q) ||
        c.subject.toLowerCase().includes(q) ||
        c.incidentDistrict.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q)
    );
  }
  if (status) items = items.filter((c) => c.status === status);
  if (category) items = items.filter((c) => c.category === category);
  if (stationId) items = items.filter((c) => c.stationId === stationId);
  items.sort((a, b) =>
    sortOrder === 'asc'
      ? new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
      : new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
  return items.map((c) => enrichComplaint(c, state, user));
}

export function getAuthorizedComplaintById(
  user: SessionUser,
  complaintId: string
): { error: 'NOT_FOUND' | 'FORBIDDEN' | null; complaint: EnrichedComplaint | null } {
  const state = getState();
  const c = state.complaints.find((item) => item.id === complaintId);
  if (!c) return { error: 'NOT_FOUND', complaint: null };
  if (!canAccessComplaint(user, c, state)) return { error: 'FORBIDDEN', complaint: null };
  return { error: null, complaint: enrichComplaint(c, state, user) };
}

export interface PublicTrackResult {
  referenceId: string;
  gdReference: string | null;
  complaintType: ComplaintType;
  category: string;
  status: ComplaintStatus;
  statusReason: string | null;
  incidentDistrict: string;
  station: PoliceStation | null;
  linkedCaseReference: string | null;
  updatedAt: string;
  timeline: TimelineEvent[];
}

export function trackPublicComplaintByReference(referenceId: string): PublicTrackResult | null {
  const state = getState();
  const clean = (referenceId || '').trim().toUpperCase();
  const c = state.complaints.find((item) => item.referenceId.toUpperCase() === clean);
  if (!c) return null;
  const station = getStationById(state, c.stationId);
  const linkedCase = c.caseId ? state.cases.find((cs) => cs.id === c.caseId) : null;
  const timeline = state.events
    .filter((ev) => (ev.complaintId === c.id || (linkedCase && ev.caseId === linkedCase.id)) && ev.visibility === 'CITIZEN_VISIBLE')
    .sort((a, b) => new Date(a.occurredAt).getTime() - new Date(b.occurredAt).getTime());
  return {
    referenceId: c.referenceId,
    gdReference: c.gdReference || null,
    complaintType: c.complaintType,
    category: c.category,
    status: c.status,
    statusReason: c.statusReason,
    incidentDistrict: c.incidentDistrict,
    station,
    linkedCaseReference: linkedCase?.caseReferenceId || null,
    updatedAt: c.updatedAt,
    timeline
  };
}

export async function createCitizenComplaint({
  user,
  payload,
  queuedFiles = []
}: {
  user: SessionUser;
  payload: {
    complaintType: ComplaintType;
    category: string;
    subject: string;
    description: string;
    incidentDate: string;
    incidentTime?: string;
    incidentDistrict: string;
    incidentLocation: string;
    stationId?: string;
    isOngoing?: boolean;
    witnessInfo?: string;
  };
  queuedFiles?: Array<{ file: File; description: string }>;
}) {
  const created = updateState((state) => {
    const referenceId = nextFormattedReference(
      'TRV',
      state.complaints.map((c) => c.referenceId)
    );
    const now = new Date().toISOString();
    const record: ComplaintRecord = {
      id: generateId('comp'),
      referenceId,
      citizenId: user.id,
      stationId: payload.stationId || null,
      caseId: null,
      gdReference: null,
      complaintType: payload.complaintType,
      category: payload.category,
      subject: payload.subject.trim(),
      description: payload.description.trim(),
      incidentDate: new Date(payload.incidentDate).toISOString(),
      incidentTime: payload.incidentTime?.trim() || null,
      incidentDistrict: payload.incidentDistrict.trim(),
      incidentLocation: payload.incidentLocation.trim(),
      isOngoing: Boolean(payload.isOngoing),
      witnessInfo: payload.witnessInfo?.trim() || null,
      status: 'SUBMITTED',
      statusReason: null,
      reviewedById: null,
      reviewedAt: null,
      assignedOfficerId: null,
      isDemoData: false,
      createdAt: now,
      updatedAt: now,
      infoRequests: []
    };
    state.complaints.unshift(record);
    state.events.push({
      id: generateId('evt'),
      caseId: null,
      complaintId: record.id,
      actorId: user.id,
      eventType: 'COMPLAINT_SUBMITTED',
      title: record.complaintType === 'GD_REQUEST' ? 'GD-Related Request Submitted' : 'Complaint Submitted',
      description: `Reference ${record.referenceId} submitted (${record.category}). Pending authorized officer review.`,
      visibility: 'CITIZEN_VISIBLE',
      occurredAt: now
    });
    pushNotification(state, {
      recipientId: user.id,
      title: `Submission Recorded (${record.referenceId})`,
      message: `Your ${record.complaintType === 'GD_REQUEST' ? 'GD-related request' : 'complaint'} has been recorded for intake review.`,
      category: 'COMPLAINT_INTAKE',
      relatedType: 'COMPLAINT',
      relatedId: record.id,
      relatedReference: record.referenceId
    });
    state.users
      .filter((u) => u.isActive && (u.roles.includes('OC') || u.roles.includes('POLICE_OFFICER')) && (!record.stationId || u.stationId === record.stationId))
      .forEach((staff) => {
        pushNotification(state, {
          recipientId: staff.id,
          title: `New Submission (${record.referenceId})`,
          message: `${record.subject} — awaiting initial station review.`,
          category: 'COMPLAINT_INTAKE',
          relatedType: 'COMPLAINT',
          relatedId: record.id,
          relatedReference: record.referenceId
        });
      });
    appendAudit(state, {
      actor: user,
      action: 'COMPLAINT_SUBMITTED',
      entityType: 'Complaint',
      entityId: record.id,
      entityReference: record.referenceId
    });
    return record;
  });

  const savedEvidence: EvidenceRecord[] = [];
  for (const q of queuedFiles) {
    const hash = await computeFileSha256(q.file);
    savedEvidence.push(
      saveEvidenceMetadata({
        user,
        file: q.file,
        sha256Hash: hash,
        description: q.description || '',
        complaintId: created.id
      })
    );
  }
  return { complaint: created, evidence: savedEvidence };
}

const ALLOWED_COMPLAINT_TRANSITIONS: Record<ComplaintStatus, ComplaintStatus[]> = {
  SUBMITTED: ['UNDER_REVIEW', 'ADDITIONAL_INFORMATION_REQUIRED', 'ACCEPTED_FOR_PROCESSING', 'REJECTED'],
  UNDER_REVIEW: ['ADDITIONAL_INFORMATION_REQUIRED', 'ACCEPTED_FOR_PROCESSING', 'ASSIGNED', 'REJECTED'],
  ADDITIONAL_INFORMATION_REQUIRED: ['UNDER_REVIEW', 'ACCEPTED_FOR_PROCESSING', 'REJECTED'],
  ACCEPTED_FOR_PROCESSING: ['ASSIGNED', 'IN_PROGRESS', 'CLOSED'],
  ASSIGNED: ['IN_PROGRESS', 'CLOSED'],
  IN_PROGRESS: ['CLOSED'],
  REPORT_SUBMITTED: ['CLOSED'],
  CLOSED: [],
  REJECTED: []
};

const ALLOWED_CASE_TRANSITIONS: Record<CaseStatus, CaseStatus[]> = {
  OPEN: ['ASSIGNED', 'INVESTIGATING', 'CLOSED'],
  ASSIGNED: ['INVESTIGATING', 'REPORT_SUBMITTED', 'CLOSED'],
  INVESTIGATING: ['REPORT_SUBMITTED', 'CLOSED'],
  REPORT_SUBMITTED: ['INVESTIGATING', 'CLOSED'],
  CLOSED: []
};

export function reviewComplaint({
  user,
  complaintId,
  status,
  reason = ''
}: {
  user: SessionUser;
  complaintId: string;
  status: ComplaintStatus;
  reason?: string;
}) {
  return updateState((state) => {
    const c = state.complaints.find((item) => item.id === complaintId);
    if (!c) throw new Error('Complaint not found.');
    const allowed = ALLOWED_COMPLAINT_TRANSITIONS[c.status] || [];
    if (!allowed.includes(status)) {
      throw new Error(`Invalid transition: ${c.status.replace(/_/g, ' ')} cannot move to ${status.replace(/_/g, ' ')}.`);
    }
    if (status === 'REJECTED' && reason.trim().length < 5) {
      throw new Error('Rejection reason of at least 5 characters is required.');
    }
    const now = new Date().toISOString();
    c.status = status;
    c.statusReason = reason.trim() || c.statusReason;
    c.reviewedById = user.id;
    c.reviewedAt = now;
    c.updatedAt = now;
    state.events.push({
      id: generateId('evt'),
      caseId: c.caseId,
      complaintId: c.id,
      actorId: user.id,
      eventType: 'COMPLAINT_REVIEWED',
      title: `Status Updated: ${status.replace(/_/g, ' ')}`,
      description: reason.trim() || `Complaint status updated by ${user.fullName}.`,
      visibility: 'CITIZEN_VISIBLE',
      occurredAt: now
    });
    pushNotification(state, {
      recipientId: c.citizenId,
      title: `Complaint ${c.referenceId}: ${status.replace(/_/g, ' ')}`,
      message: reason.trim() || `Your complaint status was updated to ${status.replace(/_/g, ' ')}.`,
      category: 'COMPLAINT_STATUS',
      relatedType: 'COMPLAINT',
      relatedId: c.id,
      relatedReference: c.referenceId
    });
    appendAudit(state, {
      actor: user,
      action: `COMPLAINT_STATUS_${status}`,
      entityType: 'Complaint',
      entityId: c.id,
      entityReference: c.referenceId,
      metadata: { reason }
    });
    return c;
  });
}

export function requestAdditionalInfo({
  user,
  complaintId,
  prompt
}: {
  user: SessionUser;
  complaintId: string;
  prompt: string;
}) {
  return updateState((state) => {
    const c = state.complaints.find((item) => item.id === complaintId);
    if (!c) throw new Error('Complaint not found.');
    if (c.status === 'REJECTED' || c.status === 'CLOSED') {
      throw new Error('Cannot request additional information on a closed or rejected complaint.');
    }
    const now = new Date().toISOString();
    c.status = 'ADDITIONAL_INFORMATION_REQUIRED';
    c.statusReason = 'Officer requested additional clarification from citizen.';
    c.updatedAt = now;
    c.infoRequests = c.infoRequests || [];
    c.infoRequests.unshift({
      id: generateId('req'),
      prompt: prompt.trim(),
      citizenReply: null,
      respondedAt: null,
      createdAt: now,
      requestedById: user.id
    });
    state.events.push({
      id: generateId('evt'),
      caseId: c.caseId,
      complaintId: c.id,
      actorId: user.id,
      eventType: 'INFO_REQUESTED',
      title: 'Additional Information Requested',
      description: prompt.trim(),
      visibility: 'CITIZEN_VISIBLE',
      occurredAt: now
    });
    pushNotification(state, {
      recipientId: c.citizenId,
      title: `Clarification Requested (${c.referenceId})`,
      message: prompt.trim(),
      category: 'COMPLAINT_STATUS',
      relatedType: 'COMPLAINT',
      relatedId: c.id,
      relatedReference: c.referenceId
    });
    appendAudit(state, {
      actor: user,
      action: 'COMPLAINT_INFO_REQUESTED',
      entityType: 'Complaint',
      entityId: c.id,
      entityReference: c.referenceId
    });
  });
}

export function submitCitizenInfoReply({
  user,
  complaintId,
  infoRequestId,
  reply
}: {
  user: SessionUser;
  complaintId: string;
  infoRequestId: string;
  reply: string;
}) {
  return updateState((state) => {
    const c = state.complaints.find((item) => item.id === complaintId && item.citizenId === user.id);
    if (!c) throw new Error('Complaint not found or unauthorized.');
    const req = (c.infoRequests || []).find((r) => r.id === infoRequestId);
    if (!req) throw new Error('Information request not found.');
    const now = new Date().toISOString();
    req.citizenReply = reply.trim();
    req.respondedAt = now;
    c.status = 'UNDER_REVIEW';
    c.statusReason = 'Citizen submitted requested clarification.';
    c.updatedAt = now;
    state.events.push({
      id: generateId('evt'),
      caseId: c.caseId,
      complaintId: c.id,
      actorId: user.id,
      eventType: 'CITIZEN_INFO_RESPONDED',
      title: 'Citizen Provided Additional Information',
      description: reply.trim(),
      visibility: 'CITIZEN_VISIBLE',
      occurredAt: now
    });
    if (c.assignedOfficerId) {
      pushNotification(state, {
        recipientId: c.assignedOfficerId,
        title: `Citizen Replied (${c.referenceId})`,
        message: 'Additional clarification has been submitted.',
        category: 'COMPLAINT_STATUS',
        relatedType: 'COMPLAINT',
        relatedId: c.id,
        relatedReference: c.referenceId
      });
    }
  });
}

export function recordGdEntry({
  user,
  complaintId,
  gdNumber = '',
  notes = ''
}: {
  user: SessionUser;
  complaintId: string;
  gdNumber?: string;
  notes?: string;
}): GdRecord {
  return updateState((state) => {
    const c = state.complaints.find((item) => item.id === complaintId);
    if (!c) throw new Error('Complaint not found.');
    if (c.status === 'REJECTED' || c.status === 'CLOSED') {
      throw new Error('Cannot register a GD entry on a rejected or closed complaint.');
    }
    if (c.gdReference) {
      throw new Error(`GD reference ${c.gdReference} is already recorded for this submission.`);
    }
    const now = new Date().toISOString();
    const resolvedGd =
      gdNumber.trim() || nextFormattedReference('TRV-GD', (state.gdRecords || []).map((g) => g.gdNumber));
    state.gdRecords = state.gdRecords || [];
    const gd: GdRecord = {
      id: generateId('gd'),
      gdNumber: resolvedGd,
      complaintId: c.id,
      stationId: c.stationId || user.stationId || null,
      recordingOfficerId: user.id,
      registrationDate: now,
      notes: notes.trim() || 'Authorized station General Diary entry recorded after review.',
      status: 'REGISTERED',
      createdAt: now
    };
    state.gdRecords.unshift(gd);
    c.gdReference = resolvedGd;
    if (c.status === 'SUBMITTED' || c.status === 'UNDER_REVIEW') {
      c.status = 'ACCEPTED_FOR_PROCESSING';
      c.statusReason = `Official GD entry ${resolvedGd} recorded by authorized personnel.`;
    }
    c.updatedAt = now;
    state.events.push({
      id: generateId('evt'),
      caseId: c.caseId,
      complaintId: c.id,
      actorId: user.id,
      eventType: 'GD_RECORDED',
      title: `GD Reference Recorded (${resolvedGd})`,
      description: 'Separate General Diary entry recorded by authorized station staff.',
      visibility: 'CITIZEN_VISIBLE',
      occurredAt: now
    });
    pushNotification(state, {
      recipientId: c.citizenId,
      title: `GD Entry Recorded (${resolvedGd})`,
      message: `Your submission ${c.referenceId} has been logged under separate station GD reference ${resolvedGd}.`,
      category: 'COMPLAINT_STATUS',
      relatedType: 'COMPLAINT',
      relatedId: c.id,
      relatedReference: c.referenceId
    });
    appendAudit(state, {
      actor: user,
      action: 'GD_ENTRY_RECORDED',
      entityType: 'GDRecord',
      entityId: gd.id,
      entityReference: resolvedGd,
      metadata: { complaintReference: c.referenceId }
    });
    return gd;
  });
}

export function addComplaintInternalNote({
  user,
  complaintId,
  content
}: {
  user: SessionUser;
  complaintId: string;
  content: string;
}) {
  return updateState((state) => {
    const c = state.complaints.find((item) => item.id === complaintId);
    if (!c) throw new Error('Complaint not found.');
    state.internalNotes.unshift({
      id: generateId('note'),
      complaintId: c.id,
      caseId: c.caseId || null,
      authorId: user.id,
      content: content.trim(),
      createdAt: new Date().toISOString()
    });
    appendAudit(state, {
      actor: user,
      action: 'INTERNAL_NOTE_ADDED',
      entityType: 'Complaint',
      entityId: c.id,
      entityReference: c.referenceId
    });
  });
}

/* --------------------------------------------------------------------------
   5. Cases Business Operations
   -------------------------------------------------------------------------- */

export function enrichCase(c: CaseRecord, state: ReturnType<typeof getState>, viewer: SessionUser | null = null): EnrichedCase {
  const station = getStationById(state, c.stationId);
  const assignedOfficer = getUserById(state, c.assignedOfficerId);
  const supervisingOfficer = getUserById(state, c.supervisingOfficerId);
  const complaints = state.complaints.filter((comp) => comp.caseId === c.id);
  const firRecords = state.firRecords.filter((f) => f.caseId === c.id);
  const evidence = state.evidence.filter((e) => e.caseId === c.id || complaints.some((comp) => comp.id === e.complaintId));
  const visits = state.visits.filter((v) => v.caseId === c.id);
  const alerts = state.escalationAlerts.filter((a) => a.caseId === c.id);
  const slaConfig = c.deadline ? state.slaConfigs.find((s) => s.id === c.deadline?.slaConfigId) || null : null;
  const isCitizenViewer = !viewer || (hasRole(viewer, 'CITIZEN') && !hasRole(viewer, 'POLICE_OFFICER', 'OC', 'SENIOR_AUTHORITY'));
  const rawEvents = state.events.filter((ev) => ev.caseId === c.id || complaints.some((comp) => comp.id === ev.complaintId));
  const events = isCitizenViewer ? rawEvents.filter((ev) => ev.visibility === 'CITIZEN_VISIBLE') : rawEvents;
  const notes = isCitizenViewer
    ? []
    : state.internalNotes
        .filter((n) => n.caseId === c.id || complaints.some((comp) => comp.id === n.complaintId))
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  return {
    ...c,
    station,
    assignedOfficer,
    supervisingOfficer,
    complaints,
    firRecords,
    evidence,
    visits,
    events,
    notes,
    deadline: c.deadline ? { ...c.deadline, slaConfig, alerts } : null
  };
}

export function listAuthorizedCases(
  user: SessionUser,
  { search = '', status = '', escalationStatus = '' }: {
    search?: string;
    status?: string;
    escalationStatus?: string;
  } = {}
): EnrichedCase[] {
  const state = getState();
  let items = state.cases.filter((c) => canAccessCase(user, c, state));
  if (search.trim()) {
    const q = search.trim().toLowerCase();
    items = items.filter(
      (c) =>
        c.caseReferenceId.toLowerCase().includes(q) ||
        c.title.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q)
    );
  }
  if (status) items = items.filter((c) => c.status === status);
  if (escalationStatus) items = items.filter((c) => c.deadline?.escalationStatus === escalationStatus);
  items.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  return items.map((c) => enrichCase(c, state, user));
}

export function getAuthorizedCaseById(
  user: SessionUser,
  caseId: string
): { error: 'NOT_FOUND' | 'FORBIDDEN' | null; caseRecord: EnrichedCase | null } {
  const state = getState();
  const c = state.cases.find((item) => item.id === caseId);
  if (!c) return { error: 'NOT_FOUND', caseRecord: null };
  if (!canAccessCase(user, c, state)) return { error: 'FORBIDDEN', caseRecord: null };
  return { error: null, caseRecord: enrichCase(c, state, user) };
}

export function createCaseFromComplaint({
  user,
  complaintId,
  title,
  category,
  summary,
  stationId,
  priority,
  assignedOfficerId
}: {
  user: SessionUser;
  complaintId: string;
  title: string;
  category: string;
  summary: string;
  stationId: string;
  priority: CasePriority;
  assignedOfficerId?: string;
}): CaseRecord {
  return updateState((state) => {
    const comp = state.complaints.find((c) => c.id === complaintId);
    if (!comp) throw new Error('Source complaint not found.');
    if (comp.status === 'REJECTED' || comp.status === 'CLOSED') {
      throw new Error('Cannot open an investigation case from a rejected or closed complaint.');
    }
    if (comp.caseId) throw new Error('Complaint is already linked to a case.');
    const now = new Date();
    const caseReferenceId = nextFormattedReference(
      'TRV-CASE',
      state.cases.map((c) => c.caseReferenceId)
    );
    const slaCfg =
      state.slaConfigs.find((s) => s.isActive && s.caseCategory.toLowerCase() === category.toLowerCase()) ||
      state.slaConfigs.find((s) => s.isActive && s.caseCategory === 'DEFAULT') ||
      state.slaConfigs[0];

    let deadline = null;
    if (slaCfg) {
      const deadlineDate = addDuration(now, slaCfg.targetDurationDays, slaCfg.basis);
      const reminderAt = computeReminderDate(now, deadlineDate, slaCfg.reminderThresholdPct);
      deadline = {
        id: generateId('dl'),
        slaConfigId: slaCfg.id,
        startDate: now.toISOString(),
        deadlineDate: deadlineDate.toISOString(),
        reminderAt: reminderAt.toISOString(),
        reminderSentAt: null,
        escalationLevel: 0,
        escalationStatus: 'ON_TRACK' as const
      };
    }

    const newCase: CaseRecord = {
      id: generateId('case'),
      caseReferenceId,
      title: title.trim(),
      category,
      summary: summary.trim() || null,
      stationId,
      status: assignedOfficerId ? 'ASSIGNED' : 'OPEN',
      priority: priority || 'MEDIUM',
      assignedOfficerId: assignedOfficerId || null,
      supervisingOfficerId: user.roles.includes('OC') ? user.id : null,
      createdById: user.id,
      closedReason: null,
      closedAt: null,
      isDemoData: false,
      createdAt: now.toISOString(),
      updatedAt: now.toISOString(),
      assignments: assignedOfficerId
        ? [
            {
              id: generateId('assign'),
              officerId: assignedOfficerId,
              assignedById: user.id,
              reason: 'Initial case assignment',
              isActive: true,
              assignedAt: now.toISOString()
            }
          ]
        : [],
      deadline
    };
    state.cases.unshift(newCase);
    comp.caseId = newCase.id;
    comp.stationId = stationId;
    comp.status = assignedOfficerId ? 'ASSIGNED' : 'ACCEPTED_FOR_PROCESSING';
    comp.assignedOfficerId = assignedOfficerId || comp.assignedOfficerId;
    comp.updatedAt = now.toISOString();

    state.events.push({
      id: generateId('evt'),
      caseId: newCase.id,
      complaintId: comp.id,
      actorId: user.id,
      eventType: 'CASE_CREATED',
      title: `Investigation Case Opened (${newCase.caseReferenceId})`,
      description: `Formal case opened from complaint ${comp.referenceId}.`,
      visibility: 'CITIZEN_VISIBLE',
      occurredAt: now.toISOString()
    });
    pushNotification(state, {
      recipientId: comp.citizenId,
      title: `Case Opened (${newCase.caseReferenceId})`,
      message: `Your complaint ${comp.referenceId} has been linked to investigation case ${newCase.caseReferenceId}.`,
      category: 'CASE_UPDATE',
      relatedType: 'CASE',
      relatedId: newCase.id,
      relatedReference: newCase.caseReferenceId
    });
    if (assignedOfficerId) {
      pushNotification(state, {
        recipientId: assignedOfficerId,
        title: `Case Assigned (${newCase.caseReferenceId})`,
        message: `You have been assigned to investigate ${newCase.title}.`,
        category: 'CASE_ASSIGNMENT',
        relatedType: 'CASE',
        relatedId: newCase.id,
        relatedReference: newCase.caseReferenceId
      });
    }
    appendAudit(state, {
      actor: user,
      action: 'CASE_CREATED',
      entityType: 'Case',
      entityId: newCase.id,
      entityReference: newCase.caseReferenceId,
      metadata: { sourceComplaint: comp.referenceId }
    });
    return newCase;
  });
}

export function assignCaseOfficer({
  user,
  caseId,
  officerId,
  reason = ''
}: {
  user: SessionUser;
  caseId: string;
  officerId: string;
  reason?: string;
}) {
  return updateState((state) => {
    const c = state.cases.find((item) => item.id === caseId);
    if (!c) throw new Error('Case not found.');
    const officer = getUserById(state, officerId);
    if (!officer) throw new Error('Selected officer not found.');
    const now = new Date().toISOString();
    c.assignments = c.assignments || [];
    c.assignments.forEach((a) => {
      if (a.isActive) {
        a.isActive = false;
        a.unassignedAt = now;
      }
    });
    c.assignments.unshift({
      id: generateId('assign'),
      officerId,
      assignedById: user.id,
      reason: reason.trim() || null,
      isActive: true,
      assignedAt: now
    });
    c.assignedOfficerId = officerId;
    if (c.status === 'OPEN') c.status = 'ASSIGNED';
    c.updatedAt = now;

    state.complaints
      .filter((comp) => comp.caseId === c.id)
      .forEach((comp) => {
        comp.assignedOfficerId = officerId;
        if (comp.status === 'ACCEPTED_FOR_PROCESSING' || comp.status === 'SUBMITTED') comp.status = 'ASSIGNED';
        pushNotification(state, {
          recipientId: comp.citizenId,
          title: `Officer Assigned (${c.caseReferenceId})`,
          message: `Case ${c.caseReferenceId} is now assigned to ${officer.fullName}.`,
          category: 'CASE_ASSIGNMENT',
          relatedType: 'CASE',
          relatedId: c.id,
          relatedReference: c.caseReferenceId
        });
      });
    state.events.push({
      id: generateId('evt'),
      caseId: c.id,
      complaintId: null,
      actorId: user.id,
      eventType: 'OFFICER_ASSIGNED',
      title: 'Investigating Officer Assigned',
      description: `Assigned to ${officer.fullName}${officer.badgeNumber ? ` (${officer.badgeNumber})` : ''}.${reason.trim() ? ` Directive: ${reason.trim()}` : ''}`,
      visibility: 'CITIZEN_VISIBLE',
      occurredAt: now
    });
    pushNotification(state, {
      recipientId: officerId,
      title: `Case Assigned (${c.caseReferenceId})`,
      message: `${c.title}${reason.trim() ? ` — ${reason.trim()}` : ''}`,
      category: 'CASE_ASSIGNMENT',
      relatedType: 'CASE',
      relatedId: c.id,
      relatedReference: c.caseReferenceId
    });
    appendAudit(state, {
      actor: user,
      action: 'CASE_OFFICER_ASSIGNED',
      entityType: 'Case',
      entityId: c.id,
      entityReference: c.caseReferenceId,
      metadata: { officerId, reason }
    });
  });
}

export function addCaseEvent({
  user,
  caseId,
  title,
  description,
  visibility = 'CITIZEN_VISIBLE',
  newCaseStatus = ''
}: {
  user: SessionUser;
  caseId: string;
  title: string;
  description: string;
  visibility?: EventVisibility;
  newCaseStatus?: CaseStatus | '';
}) {
  return updateState((state) => {
    const c = state.cases.find((item) => item.id === caseId);
    if (!c) throw new Error('Case not found.');
    const now = new Date().toISOString();
    if (newCaseStatus && newCaseStatus !== c.status) {
      const allowed = ALLOWED_CASE_TRANSITIONS[c.status] || [];
      if (!allowed.includes(newCaseStatus)) {
        throw new Error(`Invalid case status transition from ${c.status.replace(/_/g, ' ')} to ${newCaseStatus.replace(/_/g, ' ')}.`);
      }
      c.status = newCaseStatus;
      if (newCaseStatus === 'CLOSED') {
        if (c.deadline) c.deadline.escalationStatus = 'RESOLVED';
        c.closedAt = now;
        state.escalationAlerts.forEach((a) => {
          if (a.caseId === c.id) a.status = 'RESOLVED';
        });
      }
      state.complaints
        .filter((comp) => comp.caseId === c.id)
        .forEach((comp) => {
          comp.status =
            newCaseStatus === 'INVESTIGATING'
              ? 'IN_PROGRESS'
              : newCaseStatus === 'OPEN'
                ? 'ACCEPTED_FOR_PROCESSING'
                : newCaseStatus;
          comp.updatedAt = now;
        });
    }
    state.events.push({
      id: generateId('evt'),
      caseId: c.id,
      complaintId: null,
      actorId: user.id,
      eventType: 'INVESTIGATION_UPDATE',
      title: title.trim(),
      description: description.trim(),
      visibility,
      occurredAt: now
    });
    c.updatedAt = now;
    if (visibility === 'CITIZEN_VISIBLE') {
      state.complaints
        .filter((comp) => comp.caseId === c.id)
        .forEach((comp) => {
          pushNotification(state, {
            recipientId: comp.citizenId,
            title: `Investigation Update (${c.caseReferenceId})`,
            message: title.trim(),
            category: 'CASE_UPDATE',
            relatedType: 'CASE',
            relatedId: c.id,
            relatedReference: c.caseReferenceId
          });
        });
    }
    appendAudit(state, {
      actor: user,
      action: 'CASE_TIMELINE_EVENT_ADDED',
      entityType: 'Case',
      entityId: c.id,
      entityReference: c.caseReferenceId,
      metadata: { visibility, newCaseStatus }
    });
  });
}

export function updateCaseStatus({
  user,
  caseId,
  status,
  description,
  visibility = 'CITIZEN_VISIBLE',
  closedReason = ''
}: {
  user: SessionUser;
  caseId: string;
  status: CaseStatus;
  description: string;
  visibility?: EventVisibility;
  closedReason?: string;
}) {
  return updateState((state) => {
    const c = state.cases.find((item) => item.id === caseId);
    if (!c) throw new Error('Case not found.');
    const allowed = ALLOWED_CASE_TRANSITIONS[c.status] || [];
    if (status !== c.status && !allowed.includes(status)) {
      throw new Error(`Invalid case status transition from ${c.status.replace(/_/g, ' ')} to ${status.replace(/_/g, ' ')}.`);
    }
    if (status === 'CLOSED' && closedReason.trim().length < 5) {
      throw new Error('Official closure reason (min 5 characters) is required when closing a case.');
    }
    const now = new Date().toISOString();
    c.status = status;
    c.updatedAt = now;
    if (status === 'CLOSED') {
      c.closedReason = closedReason.trim();
      c.closedAt = now;
      if (c.deadline) c.deadline.escalationStatus = 'RESOLVED';
      state.escalationAlerts.forEach((a) => {
        if (a.caseId === c.id) a.status = 'RESOLVED';
      });
    }
    state.complaints
      .filter((comp) => comp.caseId === c.id)
      .forEach((comp) => {
        comp.status =
          status === 'INVESTIGATING'
            ? 'IN_PROGRESS'
            : status === 'OPEN'
              ? 'ACCEPTED_FOR_PROCESSING'
              : status;
        comp.updatedAt = now;
        if (visibility === 'CITIZEN_VISIBLE') {
          pushNotification(state, {
            recipientId: comp.citizenId,
            title: `Case ${c.caseReferenceId}: ${status.replace(/_/g, ' ')}`,
            message: description.trim(),
            category: 'CASE_UPDATE',
            relatedType: 'CASE',
            relatedId: c.id,
            relatedReference: c.caseReferenceId
          });
        }
      });
    state.events.push({
      id: generateId('evt'),
      caseId: c.id,
      complaintId: null,
      actorId: user.id,
      eventType: 'CASE_STATUS_UPDATED',
      title: `Case Status: ${status.replace(/_/g, ' ')}`,
      description: `${description.trim()}${status === 'CLOSED' ? ` (Closure reason: ${closedReason.trim()})` : ''}`,
      visibility,
      occurredAt: now
    });
    appendAudit(state, {
      actor: user,
      action: `CASE_STATUS_${status}`,
      entityType: 'Case',
      entityId: c.id,
      entityReference: c.caseReferenceId,
      metadata: { visibility }
    });
  });
}

export function addCaseInternalNote({ user, caseId, content }: { user: SessionUser; caseId: string; content: string }) {
  return updateState((state) => {
    const c = state.cases.find((item) => item.id === caseId);
    if (!c) throw new Error('Case not found.');
    state.internalNotes.unshift({
      id: generateId('note'),
      caseId: c.id,
      complaintId: null,
      authorId: user.id,
      content: content.trim(),
      createdAt: new Date().toISOString()
    });
    appendAudit(state, {
      actor: user,
      action: 'CASE_INTERNAL_NOTE_ADDED',
      entityType: 'Case',
      entityId: c.id,
      entityReference: c.caseReferenceId
    });
  });
}

export function createFirRecord({
  user,
  caseId,
  firNumber = '',
  officialReferenceDetails,
  notes = ''
}: {
  user: SessionUser;
  caseId: string;
  firNumber?: string;
  officialReferenceDetails: string;
  notes?: string;
}): FirRecord {
  return updateState((state) => {
    const c = state.cases.find((item) => item.id === caseId);
    if (!c) throw new Error('Case not found.');
    const resolvedNumber =
      firNumber.trim() || nextFormattedReference('TRV-FIR', state.firRecords.map((f) => f.firNumber));
    const now = new Date().toISOString();
    const fir: FirRecord = {
      id: generateId('fir'),
      firNumber: resolvedNumber,
      caseId: c.id,
      stationId: c.stationId,
      recordingOfficerId: user.id,
      registrationDate: now,
      officialReferenceDetails: officialReferenceDetails.trim(),
      status: 'REGISTERED',
      notes: notes.trim() || null,
      createdAt: now
    };
    state.firRecords.unshift(fir);
    state.events.push({
      id: generateId('evt'),
      caseId: c.id,
      complaintId: null,
      actorId: user.id,
      eventType: 'FIR_RECORDED',
      title: `Authorized FIR Reference Recorded (${fir.firNumber})`,
      description: 'Official FIR reference entry recorded separately by authorized police personnel.',
      visibility: 'CITIZEN_VISIBLE',
      occurredAt: now
    });
    appendAudit(state, {
      actor: user,
      action: 'FIR_RECORD_CREATED',
      entityType: 'FIRRecord',
      entityId: fir.id,
      entityReference: fir.firNumber,
      metadata: { caseReference: c.caseReferenceId }
    });
    return fir;
  });
}

export function updateFirRecord({
  user,
  firId,
  status,
  officialReferenceDetails,
  notes = ''
}: {
  user: SessionUser;
  firId: string;
  status: FirRecord['status'];
  officialReferenceDetails: string;
  notes?: string;
}) {
  return updateState((state) => {
    const fir = state.firRecords.find((f) => f.id === firId);
    if (!fir) throw new Error('FIR record not found.');
    fir.status = status;
    fir.officialReferenceDetails = officialReferenceDetails.trim();
    fir.notes = notes.trim() || null;
    appendAudit(state, {
      actor: user,
      action: 'FIR_RECORD_AMENDED',
      entityType: 'FIRRecord',
      entityId: fir.id,
      entityReference: fir.firNumber,
      metadata: { status }
    });
  });
}

export function scheduleCaseVisit({
  user,
  caseId,
  purpose,
  scheduledAt,
  notes = ''
}: {
  user: SessionUser;
  caseId: string;
  purpose: string;
  scheduledAt: string;
  notes?: string;
}): InvestigationVisit {
  return updateState((state) => {
    const c = state.cases.find((item) => item.id === caseId);
    if (!c) throw new Error('Case not found.');
    const linkedComp = state.complaints.find((comp) => comp.caseId === c.id);
    const visitReferenceId = nextFormattedReference(
      'TRV-VST',
      state.visits.map((v) => v.visitReferenceId)
    );
    const visit: InvestigationVisit = {
      id: generateId('vst'),
      visitReferenceId,
      caseId: c.id,
      officerId: user.id,
      citizenId: linkedComp?.citizenId || null,
      purpose: purpose.trim(),
      scheduledAt: new Date(scheduledAt).toISOString(),
      checkInAt: null,
      latitude: null,
      longitude: null,
      locationAccuracy: null,
      locationStatus: 'NOT_ATTEMPTED',
      verificationMethod: 'GPS_TIMESTAMP_OTP',
      status: 'SCHEDULED',
      notes: notes.trim() || null,
      demoOtp: null
    };
    state.visits.unshift(visit);
    state.events.push({
      id: generateId('evt'),
      caseId: c.id,
      complaintId: linkedComp?.id || null,
      actorId: user.id,
      eventType: 'VISIT_SCHEDULED',
      title: `Investigation Visit Scheduled (${visit.visitReferenceId})`,
      description: `Scheduled for ${new Date(scheduledAt).toLocaleString()} — ${purpose.trim()}`,
      visibility: 'CITIZEN_VISIBLE',
      occurredAt: new Date().toISOString()
    });
    if (linkedComp?.citizenId) {
      pushNotification(state, {
        recipientId: linkedComp.citizenId,
        title: `Investigation Visit Scheduled (${visit.visitReferenceId})`,
        message: `An officer scheduled a verification visit for case ${c.caseReferenceId}.`,
        category: 'VISIT',
        relatedType: 'CASE',
        relatedId: c.id,
        relatedReference: c.caseReferenceId
      });
    }
    appendAudit(state, {
      actor: user,
      action: 'VISIT_SCHEDULED',
      entityType: 'Visit',
      entityId: visit.id,
      entityReference: visit.visitReferenceId
    });
    return visit;
  });
}

export function performVisitCheckIn({
  user,
  visitId,
  latitude,
  longitude,
  locationAccuracy,
  locationStatus
}: {
  user: SessionUser;
  visitId: string;
  latitude: number | null;
  longitude: number | null;
  locationAccuracy: number | null;
  locationStatus: InvestigationVisit['locationStatus'];
}): string {
  const otp = String(Math.floor(100000 + Math.random() * 900000));
  updateState((s) => {
    const v = s.visits.find((item) => item.id === visitId);
    if (!v) throw new Error('Visit not found.');
    v.checkInAt = new Date().toISOString();
    v.latitude = latitude;
    v.longitude = longitude;
    v.locationAccuracy = locationAccuracy;
    v.locationStatus = locationStatus;
    v.status = 'OTP_PENDING';
    v.demoOtp = otp;
    appendAudit(s, {
      actor: user,
      action: 'VISIT_CHECKIN_SIMULATED',
      entityType: 'Visit',
      entityId: v.id,
      entityReference: v.visitReferenceId,
      metadata: { locationStatus }
    });
  });
  return otp;
}

export function verifyVisitOtp({
  user,
  visitId,
  code
}: {
  user: SessionUser;
  visitId: string;
  code: string;
}) {
  if (!/^\d{6}$/.test(code.trim())) {
    throw new Error('Enter the 6-digit simulated confirmation OTP.');
  }
  const curState = getState();
  const visit = curState.visits.find((v) => v.id === visitId);
  if (!visit || visit.demoOtp !== code.trim()) {
    throw new Error('The entered code does not match the simulated visit OTP.');
  }
  updateState((s) => {
    const v = s.visits.find((item) => item.id === visitId);
    if (!v) return;
    v.status = 'VERIFIED';
    v.demoOtp = null;
    s.events.push({
      id: generateId('evt'),
      caseId: v.caseId,
      complaintId: null,
      actorId: user.id,
      eventType: 'VISIT_VERIFIED',
      title: `Visit Verified (${v.visitReferenceId})`,
      description: `Field visit confirmed via simulated OTP & timestamp (${v.locationStatus}).`,
      visibility: 'CITIZEN_VISIBLE',
      occurredAt: new Date().toISOString()
    });
    appendAudit(s, {
      actor: user,
      action: 'VISIT_OTP_VERIFIED_SIMULATED',
      entityType: 'Visit',
      entityId: v.id,
      entityReference: v.visitReferenceId
    });
  });
}

export function linkComplaintToCase({
  user,
  caseId,
  complaintId
}: {
  user: SessionUser;
  caseId: string;
  complaintId: string;
}) {
  return updateState((state) => {
    const c = state.cases.find((item) => item.id === caseId);
    const comp = state.complaints.find((item) => item.id === complaintId);
    if (!c || !comp) throw new Error('Case or complaint not found.');
    comp.caseId = c.id;
    comp.stationId = c.stationId;
    comp.assignedOfficerId = c.assignedOfficerId || comp.assignedOfficerId;
    comp.status = c.assignedOfficerId ? 'ASSIGNED' : 'ACCEPTED_FOR_PROCESSING';
    comp.updatedAt = new Date().toISOString();
    state.events.push({
      id: generateId('evt'),
      caseId: c.id,
      complaintId: comp.id,
      actorId: user.id,
      eventType: 'COMPLAINT_LINKED',
      title: `Complaint ${comp.referenceId} Linked`,
      description: `Linked complaint ${comp.referenceId} to investigation case ${c.caseReferenceId}.`,
      visibility: 'CITIZEN_VISIBLE',
      occurredAt: new Date().toISOString()
    });
    appendAudit(state, {
      actor: user,
      action: 'COMPLAINT_LINKED_TO_CASE',
      entityType: 'Case',
      entityId: c.id,
      entityReference: c.caseReferenceId,
      metadata: { complaintReference: comp.referenceId }
    });
  });
}
