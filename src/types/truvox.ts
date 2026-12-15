/* ==========================================================================
   truVOX — TypeScript Domain Models & Types
   Clear, student-readable definitions for all 5 roles and workflows.
   ========================================================================== */

export type RoleName =
  | 'CITIZEN'
  | 'POLICE_OFFICER'
  | 'OC'
  | 'SENIOR_AUTHORITY'
  | 'SYSTEM_ADMIN';

export type Language = 'en' | 'bn';

export type ComplaintType = 'GENERAL_COMPLAINT' | 'GD_REQUEST';

export type ComplaintStatus =
  | 'SUBMITTED'
  | 'UNDER_REVIEW'
  | 'ADDITIONAL_INFORMATION_REQUIRED'
  | 'ACCEPTED_FOR_PROCESSING'
  | 'ASSIGNED'
  | 'IN_PROGRESS'
  | 'REPORT_SUBMITTED'
  | 'CLOSED'
  | 'REJECTED';

export type CaseStatus =
  | 'OPEN'
  | 'ASSIGNED'
  | 'INVESTIGATING'
  | 'REPORT_SUBMITTED'
  | 'CLOSED';

export type CasePriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';

export type SlaEscalationStatus =
  | 'ON_TRACK'
  | 'APPROACHING_DEADLINE'
  | 'OVERDUE'
  | 'ESCALATED'
  | 'RESOLVED';

export type EventVisibility = 'CITIZEN_VISIBLE' | 'INTERNAL_ONLY';

export interface PermissionDef {
  id: string;
  key: string;
  module: string;
  description: string;
}

export interface RoleDef {
  id: string;
  name: RoleName;
  displayName: string;
  description: string;
  permissionKeys: string[];
}

export interface PoliceStation {
  id: string;
  code: string;
  name: string;
  division?: string;
  district: string;
  address: string;
  phone: string | null;
  ocPhone?: string | null;
  inspectorInvestigationPhone?: string | null;
  inspectorOperationsPhone?: string | null;
  dutyOfficerPhone?: string | null;
  email?: string | null;
  coverageAreas?: string[];
  isVerifiedOfficialDirectory?: boolean;
  isActive: boolean;
}

export interface UserAccount {
  id: string;
  fullName: string;
  email: string;
  mobile: string;
  password: string;
  address: string | null;
  badgeNumber: string | null;
  designation: string | null;
  division?: string | null;
  stationId: string | null;
  profileType?: string;
  officialDeskNote?: string;
  roles: RoleName[];
  primaryRole: RoleName;
  isActive: boolean;
  createdAt: string;
}

export interface SessionUser extends UserAccount {
  station: PoliceStation | null;
  permissions: string[];
}

export interface SlaConfig {
  id: string;
  name: string;
  caseCategory: string;
  workflowType: string;
  targetDurationDays: number;
  basis: 'CALENDAR_DAYS' | 'BUSINESS_DAYS';
  reminderThresholdPct: number;
  escalationThresholdDays: number;
  escalationLevel1Role: RoleName;
  escalationLevel2Role: RoleName;
  escalationLevel3Role: RoleName;
  isActive: boolean;
}

export interface CaseAssignment {
  id: string;
  officerId: string;
  assignedById: string;
  reason: string | null;
  isActive: boolean;
  assignedAt: string;
  unassignedAt?: string;
}

export interface CaseDeadline {
  id: string;
  slaConfigId: string;
  startDate: string;
  deadlineDate: string;
  reminderAt: string;
  reminderSentAt: string | null;
  escalationLevel: number;
  escalationStatus: SlaEscalationStatus;
}

export interface CaseRecord {
  id: string;
  caseReferenceId: string;
  title: string;
  category: string;
  summary: string | null;
  stationId: string;
  status: CaseStatus;
  priority: CasePriority;
  assignedOfficerId: string | null;
  supervisingOfficerId: string | null;
  createdById: string;
  closedReason: string | null;
  closedAt: string | null;
  isDemoData: boolean;
  createdAt: string;
  updatedAt: string;
  assignments: CaseAssignment[];
  deadline: CaseDeadline | null;
}

export interface GdRecord {
  id: string;
  gdNumber: string;
  complaintId: string;
  stationId: string | null;
  recordingOfficerId: string;
  registrationDate: string;
  notes: string;
  status: 'REGISTERED' | 'CLOSED';
  createdAt: string;
}

export interface InfoRequest {
  id: string;
  prompt: string;
  citizenReply: string | null;
  respondedAt: string | null;
  createdAt: string;
  requestedById: string;
}

export interface ComplaintRecord {
  id: string;
  referenceId: string;
  citizenId: string;
  stationId: string | null;
  caseId: string | null;
  gdReference?: string | null;
  complaintType: ComplaintType;
  category: string;
  subject: string;
  description: string;
  incidentDate: string;
  incidentTime: string | null;
  incidentDistrict: string;
  incidentLocation: string;
  isOngoing: boolean;
  witnessInfo: string | null;
  status: ComplaintStatus;
  statusReason: string | null;
  reviewedById: string | null;
  reviewedAt: string | null;
  assignedOfficerId: string | null;
  isDemoData: boolean;
  createdAt: string;
  updatedAt: string;
  infoRequests: InfoRequest[];
}

export interface FirRecord {
  id: string;
  firNumber: string;
  caseId: string;
  stationId: string;
  recordingOfficerId: string;
  registrationDate: string;
  officialReferenceDetails: string;
  status: 'DRAFT' | 'REGISTERED' | 'AMENDED' | 'CANCELLED';
  notes: string | null;
  createdAt: string;
}

export interface EvidenceVerificationLog {
  id: string;
  verifiedById: string;
  recordedHash: string;
  computedHash: string;
  comparedFilename?: string;
  result: 'MATCH' | 'MISMATCH';
  verifiedAt: string;
}

export interface EvidenceRecord {
  id: string;
  evidenceReferenceId: string;
  complaintId: string | null;
  caseId: string | null;
  uploaderId: string;
  originalFilename: string;
  mimeType: string;
  fileExtension: string;
  fileSizeBytes: number;
  sha256Hash: string;
  description: string | null;
  status: 'ACTIVE' | 'VERIFIED' | 'INTEGRITY_MISMATCH';
  accessLevel?: string;
  lastVerifiedAt: string | null;
  lastVerifiedById: string | null;
  lastVerificationResult: 'MATCH' | 'MISMATCH' | null;
  createdAt: string;
  verificationLogs: EvidenceVerificationLog[];
}

export interface TimelineEvent {
  id: string;
  caseId: string | null;
  complaintId: string | null;
  actorId: string;
  eventType: string;
  title: string;
  description: string;
  visibility: EventVisibility;
  occurredAt: string;
}

export interface InternalNote {
  id: string;
  caseId: string | null;
  complaintId: string | null;
  authorId: string;
  content: string;
  createdAt: string;
}

export interface InvestigationVisit {
  id: string;
  visitReferenceId: string;
  caseId: string;
  officerId: string;
  citizenId: string | null;
  purpose: string;
  scheduledAt: string;
  checkInAt: string | null;
  latitude: number | null;
  longitude: number | null;
  locationAccuracy: number | null;
  locationStatus: 'NOT_ATTEMPTED' | 'CAPTURED' | 'PERMISSION_DENIED' | 'UNAVAILABLE';
  verificationMethod: string;
  status: 'SCHEDULED' | 'OTP_PENDING' | 'VERIFIED' | 'FAILED';
  notes: string | null;
  demoOtp: string | null;
}

export interface EscalationAlert {
  id: string;
  caseId: string;
  caseDeadlineId: string;
  level: number;
  targetRole: RoleName;
  targetUserId: string | null;
  alertType: 'REMINDER' | 'OVERDUE' | 'ESCALATION';
  message: string;
  status: 'OPEN' | 'ACKNOWLEDGED' | 'RESOLVED';
  acknowledgedById: string | null;
  acknowledgedAt: string | null;
  uniqueKey: string;
  createdAt: string;
}

export interface ConfidentialAttachment {
  id: string;
  originalFilename: string;
  mimeType: string;
  fileSizeBytes: number;
  sha256Hash: string;
  createdAt: string;
}

export interface ConfidentialReview {
  id: string;
  reviewerId: string;
  actionType: string;
  internalNotes: string;
  statusAfter: string;
  createdAt: string;
}

export interface ConfidentialReport {
  id: string;
  referenceId: string;
  reporterId: string;
  category: string;
  relatedCaseReference: string | null;
  incidentDate: string;
  incidentLocation: string;
  description: string;
  status: 'SUBMITTED' | 'UNDER_REVIEW' | 'ACTION_INITIATED' | 'CLOSED';
  assignedReviewerId: string | null;
  isDemoData: boolean;
  createdAt: string;
  updatedAt: string;
  attachments: ConfidentialAttachment[];
  reviews: ConfidentialReview[];
}

export interface NotificationItem {
  id: string;
  recipientId: string;
  title: string;
  message: string;
  category: string;
  relatedType: string | null;
  relatedId: string | null;
  relatedReference: string | null;
  isRead: boolean;
  readAt: string | null;
  createdAt: string;
}

export interface AuditLog {
  id: string;
  actorId: string | null;
  actorRole: string;
  action: string;
  entityType: string;
  entityId: string;
  entityReference: string | null;
  metadata: Record<string, unknown> | null;
  createdAt: string;
}

export interface SystemSetting {
  id: string;
  key: string;
  value: unknown;
  description: string;
  updatedAt: string;
}

export interface TruvoxState {
  version: number;
  permissions: PermissionDef[];
  roles: RoleDef[];
  stations: PoliceStation[];
  users: UserAccount[];
  slaConfigs: SlaConfig[];
  cases: CaseRecord[];
  complaints: ComplaintRecord[];
  gdRecords: GdRecord[];
  firRecords: FirRecord[];
  evidence: EvidenceRecord[];
  events: TimelineEvent[];
  internalNotes: InternalNote[];
  visits: InvestigationVisit[];
  escalationAlerts: EscalationAlert[];
  confidentialReports: ConfidentialReport[];
  notifications: NotificationItem[];
  auditLogs: AuditLog[];
  systemSettings: SystemSetting[];
}

export interface EnrichedComplaint extends ComplaintRecord {
  station: PoliceStation | null;
  citizen: UserAccount | null;
  assignedOfficer: UserAccount | null;
  case: (CaseRecord & { assignedOfficer: UserAccount | null }) | null;
  evidence: EvidenceRecord[];
  events: TimelineEvent[];
  notes: InternalNote[];
}

export interface EnrichedCase extends CaseRecord {
  station: PoliceStation | null;
  assignedOfficer: UserAccount | null;
  supervisingOfficer: UserAccount | null;
  complaints: ComplaintRecord[];
  firRecords: FirRecord[];
  evidence: EvidenceRecord[];
  visits: InvestigationVisit[];
  events: TimelineEvent[];
  notes: InternalNote[];
  deadline: (CaseDeadline & { slaConfig: SlaConfig | null; alerts: EscalationAlert[] }) | null;
}
