/* ==========================================================================
   truVOX — Initial Application Dataset (Vatara & DMP Gulshan Division)
   ========================================================================== */

import type { RoleName, TruvoxState } from '../types/truvox';

export const COMPLAINT_CATEGORIES = [
  'General Complaint',
  'Missing Property',
  'Theft-related Complaint',
  'Harassment-related Complaint',
  'Fraud-related Complaint',
  'Other'
];

export const ALL_ROLES: RoleName[] = [
  'CITIZEN',
  'POLICE_OFFICER',
  'OC',
  'SENIOR_AUTHORITY',
  'SYSTEM_ADMIN'
];

export const VERIFIED_DMP_SOURCES = {
  verifiedDate: '2026-12-12',
  directoryUrls: [
    'https://dmp.gov.bd/contact-us/',
    'https://dmp.gov.bd/find-your-local-police/'
  ],
  divisionUnit: {
    divisionName: 'Gulshan Division, Dhaka Metropolitan Police (DMP)',
    designation: 'Deputy Commissioner of Police (DC), Gulshan Division',
    reportedCurrentOfficer: 'Mohammad Ruhul Kabir Khan (appointed September 2026)',
    officialMobile: '01320-041420',
    officePhone: '2222280072',
    officialEmail: 'dcgulshan@dmp.gov.bd',
    subUnits: [
      { label: 'ADC (Gulshan Zone)', mobile: '01320-041421', email: 'adcgulshan@dmp.gov.bd' },
      { label: 'ADC (Badda Zone)', mobile: '01320-041423', email: 'adcbadda@dmp.gov.bd' }
    ]
  },
  vataraOcAppointmentNote:
    'Reported DMP office order dated 24 March 2026 appointed Inspector Mohammad Mazharul Islam as OC, Vatara Police Station. Postings change periodically; confirm via official DMP channels.'
};

export function buildInitialDemoState(): TruvoxState {
  const now = Date.now();
  const daysAgo = (d: number) => new Date(now - d * 24 * 60 * 60 * 1000).toISOString();
  const daysAhead = (d: number) => new Date(now + d * 24 * 60 * 60 * 1000).toISOString();

  const sampleHash = '7c3a9f1d2e8b4c5a0e9d7f6a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c';

  return {
    version: 2,
    permissions: [
      { id: 'perm-1', key: 'complaint:submit', module: 'Complaints', description: 'Submit complaints and GD requests' },
      { id: 'perm-2', key: 'complaint:read_own', module: 'Complaints', description: 'View own submitted complaints' },
      { id: 'perm-3', key: 'complaint:review', module: 'Complaints', description: 'Review complaints and request info' },
      { id: 'perm-4', key: 'case:create', module: 'Cases', description: 'Create and link investigation cases' },
      { id: 'perm-5', key: 'case:update', module: 'Cases', description: 'Update investigation timeline and status' },
      { id: 'perm-6', key: 'case:assign', module: 'Cases', description: 'Assign or reassign investigating officers' },
      { id: 'perm-7', key: 'gd:manage', module: 'GD', description: 'Record official General Diary (GD) entries after review' },
      { id: 'perm-8', key: 'fir:manage', module: 'FIR', description: 'Create and amend official FIR reference records' },
      { id: 'perm-9', key: 'evidence:upload', module: 'Evidence', description: 'Upload supporting digital evidence' },
      { id: 'perm-10', key: 'evidence:verify', module: 'Evidence', description: 'Verify evidence SHA-256 integrity' },
      { id: 'perm-11', key: 'visit:manage', module: 'Visits', description: 'Schedule and check in investigation visits' },
      { id: 'perm-12', key: 'confidential:submit', module: 'Confidential', description: 'Submit confidential accountability reports' },
      { id: 'perm-13', key: 'confidential:review', module: 'Confidential', description: 'Review restricted confidential reports' },
      { id: 'perm-14', key: 'sla:configure', module: 'Accountability', description: 'Configure SLA policies and deadlines' },
      { id: 'perm-15', key: 'audit:read', module: 'Audit', description: 'View chronological audit logs' },
      { id: 'perm-16', key: 'admin:manage_users', module: 'Admin', description: 'Manage user accounts and status' },
      { id: 'perm-17', key: 'admin:manage_roles', module: 'Admin', description: 'Manage role permission mappings' },
      { id: 'perm-18', key: 'admin:manage_stations', module: 'Admin', description: 'Manage police station records' },
      { id: 'perm-19', key: 'admin:manage_settings', module: 'Admin', description: 'Manage system settings' }
    ],
    roles: [
      {
        id: 'role-citizen',
        name: 'CITIZEN',
        displayName: 'Citizen',
        description: 'Submit complaints or GD requests, attach SHA-256 evidence digests, track citizen-visible updates, and verify visits.',
        permissionKeys: ['complaint:submit', 'complaint:read_own', 'evidence:upload', 'confidential:submit']
      },
      {
        id: 'role-police',
        name: 'POLICE_OFFICER',
        displayName: 'Police Officer / Investigating Officer',
        description: 'Review station intake complaints, record GD/FIR entries, investigate assigned cases, verify evidence, and log field visits.',
        permissionKeys: ['complaint:review', 'case:create', 'case:update', 'gd:manage', 'fir:manage', 'evidence:upload', 'evidence:verify', 'visit:manage']
      },
      {
        id: 'role-oc',
        name: 'OC',
        displayName: 'Officer in Charge (OC)',
        description: 'Supervise station operations, assign officers, approve actions, monitor overdue matters, and escalate issues.',
        permissionKeys: ['complaint:review', 'case:create', 'case:update', 'case:assign', 'gd:manage', 'fir:manage', 'evidence:upload', 'evidence:verify', 'visit:manage', 'audit:read']
      },
      {
        id: 'role-senior',
        name: 'SENIOR_AUTHORITY',
        displayName: 'Senior Authority — DC, Gulshan Division (DMP)',
        description: 'Oversee DMP Gulshan Division stations, monitor SLA compliance, review escalations, and review restricted confidential reports.',
        permissionKeys: ['complaint:review', 'case:update', 'case:assign', 'evidence:verify', 'confidential:review', 'audit:read']
      },
      {
        id: 'role-admin',
        name: 'SYSTEM_ADMIN',
        displayName: 'System Administrator',
        description: 'Configure user accounts, roles, station directories, SLA policies, and technical settings (no confidential operational access).',
        permissionKeys: ['sla:configure', 'audit:read', 'admin:manage_users', 'admin:manage_roles', 'admin:manage_stations', 'admin:manage_settings']
      }
    ],
    stations: [
      {
        id: 'stn-1',
        code: 'DMP-VAT',
        name: 'Vatara Police Station',
        division: 'Gulshan Division, DMP',
        district: 'Dhaka',
        address: 'Progoti Soroni, Gulshan Notun Bazar, Vatara, Dhaka',
        phone: '+88-02-9897438',
        ocPhone: '01320-041584',
        inspectorInvestigationPhone: '01320-041585',
        inspectorOperationsPhone: '01320-041586',
        dutyOfficerPhone: '01320-041591',
        email: 'ocvatara@dmp.gov.bd',
        coverageAreas: ['Notun Bazar', 'Vatara', 'Bashundhara R/A', 'Pragati Sarani (Vatara section)'],
        isVerifiedOfficialDirectory: true,
        isActive: true
      },
      {
        id: 'stn-2',
        code: 'DMP-BDD',
        name: 'Badda Police Station',
        division: 'Gulshan Division, DMP',
        district: 'Dhaka',
        address: 'Badda, Pragati Sarani, Dhaka',
        phone: '01320-041507',
        ocPhone: '01320-041500',
        inspectorInvestigationPhone: '01320-041501',
        inspectorOperationsPhone: '01320-041502',
        dutyOfficerPhone: '01320-041507',
        email: null,
        coverageAreas: ['Middle Badda', 'Merul Badda', 'North Badda', 'Badda Link Road'],
        isVerifiedOfficialDirectory: true,
        isActive: true
      },
      {
        id: 'stn-3',
        code: 'DMP-GUL',
        name: 'Gulshan Police Station',
        division: 'Gulshan Division, DMP',
        district: 'Dhaka',
        address: 'Gulshan, Dhaka',
        phone: '01320-041479',
        ocPhone: '01320-041472',
        inspectorInvestigationPhone: '01320-041473',
        inspectorOperationsPhone: '01320-041474',
        dutyOfficerPhone: '01320-041479',
        email: 'ocgulshan@dmp.gov.bd',
        coverageAreas: ['Gulshan-1', 'Gulshan-2', 'Niketan'],
        isVerifiedOfficialDirectory: true,
        isActive: true
      }
    ],
    users: [
      {
        id: 'usr-citizen-1',
        fullName: 'Nadia Rahman',
        email: 'citizen@truvox.demo',
        mobile: '01711-000104',
        password: 'Demo@123',
        address: 'House 18, Road 4, Block B, Bashundhara R/A, Vatara, Dhaka',
        badgeNumber: null,
        designation: 'Citizen Complainant',
        division: null,
        stationId: null,
        profileType: 'FICTIONAL_DEMO',
        roles: ['CITIZEN'],
        primaryRole: 'CITIZEN',
        isActive: true,
        createdAt: daysAgo(20)
      },
      {
        id: 'usr-citizen-2',
        fullName: 'Rafiqul Islam',
        email: 'citizen2@truvox.demo',
        mobile: '01711-000209',
        password: 'Demo@123',
        address: 'Ka-42, Notun Bazar, Pragati Sarani, Vatara, Dhaka',
        badgeNumber: null,
        designation: 'Citizen Complainant',
        division: null,
        stationId: null,
        profileType: 'FICTIONAL_DEMO',
        roles: ['CITIZEN'],
        primaryRole: 'CITIZEN',
        isActive: true,
        createdAt: daysAgo(18)
      },
      {
        id: 'usr-officer-1',
        fullName: 'SI Tanvir Ahmed',
        email: 'officer@truvox.demo',
        mobile: '01320-041585',
        password: 'Demo@123',
        address: null,
        badgeNumber: 'DMP-VAT-SI-214',
        designation: 'Sub-Inspector (Investigating Officer)',
        division: 'Gulshan Division, DMP',
        stationId: 'stn-1',
        profileType: 'FICTIONAL_SUPPORTING_STAFF',
        officialDeskNote: 'Assigned under Inspector (Investigation) Desk, Vatara PS (01320-041585)',
        roles: ['POLICE_OFFICER'],
        primaryRole: 'POLICE_OFFICER',
        isActive: true,
        createdAt: daysAgo(30)
      },
      {
        id: 'usr-officer-2',
        fullName: 'SI Farhana Karim',
        email: 'officer2@truvox.demo',
        mobile: '01320-041501',
        password: 'Demo@123',
        address: null,
        badgeNumber: 'DMP-BDD-SI-187',
        designation: 'Sub-Inspector (Investigating Officer)',
        division: 'Gulshan Division, DMP',
        stationId: 'stn-2',
        profileType: 'FICTIONAL_SUPPORTING_STAFF',
        officialDeskNote: 'Assigned under Inspector (Investigation) Desk, Badda PS (01320-041501)',
        roles: ['POLICE_OFFICER'],
        primaryRole: 'POLICE_OFFICER',
        isActive: true,
        createdAt: daysAgo(28)
      },
      {
        id: 'usr-oc-1',
        fullName: 'Inspector Mohammad Mazharul Islam',
        email: 'oc@truvox.demo',
        mobile: '01320-041584',
        password: 'Demo@123',
        address: null,
        badgeNumber: 'DMP-VAT-OC',
        designation: 'Officer in Charge (OC), Vatara Police Station',
        division: 'Gulshan Division, DMP',
        stationId: 'stn-1',
        profileType: 'VERIFIED_PUBLIC_APPOINTMENT',
        officialDeskNote: 'Official DMP Contact: 01320-041584 | ocvatara@dmp.gov.bd (Appointment order 24 Mar 2026)',
        roles: ['OC'],
        primaryRole: 'OC',
        isActive: true,
        createdAt: daysAgo(45)
      },
      {
        id: 'usr-senior-1',
        fullName: 'Mohammad Ruhul Kabir Khan',
        email: 'sp@truvox.demo',
        mobile: '01320-041420',
        password: 'Demo@123',
        address: null,
        badgeNumber: 'DMP-GLS-DC',
        designation: 'Deputy Commissioner (DC), Gulshan Division',
        division: 'Gulshan Division, DMP',
        stationId: null,
        profileType: 'VERIFIED_PUBLIC_APPOINTMENT',
        officialDeskNote: 'Official DMP Contact: 01320-041420 | dcgulshan@dmp.gov.bd (Appointed Sep 2026)',
        roles: ['SENIOR_AUTHORITY'],
        primaryRole: 'SENIOR_AUTHORITY',
        isActive: true,
        createdAt: daysAgo(60)
      },
      {
        id: 'usr-admin-1',
        fullName: 'Mahbub Alam',
        email: 'admin@truvox.demo',
        mobile: '01711-000401',
        password: 'Demo@123',
        address: null,
        badgeNumber: null,
        designation: 'System Administrator',
        division: null,
        stationId: null,
        profileType: 'FICTIONAL_DEMO',
        roles: ['SYSTEM_ADMIN'],
        primaryRole: 'SYSTEM_ADMIN',
        isActive: true,
        createdAt: daysAgo(60)
      }
    ],
    slaConfigs: [
      {
        id: 'sla-default',
        name: 'General Inquiry Target (Configurable Parameter)',
        caseCategory: 'DEFAULT',
        workflowType: 'INVESTIGATION',
        targetDurationDays: 7,
        basis: 'CALENDAR_DAYS',
        reminderThresholdPct: 75,
        escalationThresholdDays: 2,
        escalationLevel1Role: 'POLICE_OFFICER',
        escalationLevel2Role: 'OC',
        escalationLevel3Role: 'SENIOR_AUTHORITY',
        isActive: true
      },
      {
        id: 'sla-theft',
        name: 'Property & Theft Review Target (Configurable Parameter)',
        caseCategory: 'Theft-related Complaint',
        workflowType: 'INVESTIGATION',
        targetDurationDays: 10,
        basis: 'CALENDAR_DAYS',
        reminderThresholdPct: 75,
        escalationThresholdDays: 2,
        escalationLevel1Role: 'POLICE_OFFICER',
        escalationLevel2Role: 'OC',
        escalationLevel3Role: 'SENIOR_AUTHORITY',
        isActive: true
      },
      {
        id: 'sla-harassment',
        name: 'Harassment Urgent Review Target (Configurable Parameter)',
        caseCategory: 'Harassment-related Complaint',
        workflowType: 'INVESTIGATION',
        targetDurationDays: 5,
        basis: 'BUSINESS_DAYS',
        reminderThresholdPct: 70,
        escalationThresholdDays: 1,
        escalationLevel1Role: 'POLICE_OFFICER',
        escalationLevel2Role: 'OC',
        escalationLevel3Role: 'SENIOR_AUTHORITY',
        isActive: true
      },
      {
        id: 'sla-fraud',
        name: 'Financial Fraud Inquiry Target (Configurable Parameter)',
        caseCategory: 'Fraud-related Complaint',
        workflowType: 'INVESTIGATION',
        targetDurationDays: 14,
        basis: 'CALENDAR_DAYS',
        reminderThresholdPct: 80,
        escalationThresholdDays: 3,
        escalationLevel1Role: 'POLICE_OFFICER',
        escalationLevel2Role: 'OC',
        escalationLevel3Role: 'SENIOR_AUTHORITY',
        isActive: true
      }
    ],
    cases: [
      {
        id: 'case-1',
        caseReferenceId: 'TRV-CASE-2026-000001',
        title: 'Commercial Showroom Break-in Along Pragati Sarani (Notun Bazar)',
        category: 'Theft-related Complaint',
        summary: 'Night-shutter tampering and stolen POS laptops reported near Notun Bazar intersection. Active field inspection and CCTV verification in progress.',
        stationId: 'stn-1',
        status: 'INVESTIGATING',
        priority: 'HIGH',
        assignedOfficerId: 'usr-officer-1',
        supervisingOfficerId: 'usr-oc-1',
        createdById: 'usr-oc-1',
        closedReason: null,
        closedAt: null,
        isDemoData: true,
        createdAt: daysAgo(5),
        updatedAt: daysAgo(2),
        assignments: [
          {
            id: 'assign-1',
            officerId: 'usr-officer-1',
            assignedById: 'usr-oc-1',
            reason: 'Assigned to Vatara PS investigating officer for spot inspection and CCTV review',
            isActive: true,
            assignedAt: daysAgo(5)
          }
        ],
        deadline: {
          id: 'dl-1',
          slaConfigId: 'sla-default',
          startDate: daysAgo(5),
          deadlineDate: daysAhead(2),
          reminderAt: daysAgo(1),
          reminderSentAt: daysAgo(1),
          escalationLevel: 1,
          escalationStatus: 'APPROACHING_DEADLINE'
        }
      },
      {
        id: 'case-2',
        caseReferenceId: 'TRV-CASE-2026-000002',
        title: 'Online Escrow Payment Fraud Report — Bashundhara R/A Block D',
        category: 'Fraud-related Complaint',
        summary: 'Complaint regarding advance mobile-wallet transfer for undelivered computer hardware. Flagged overdue under configurable review target.',
        stationId: 'stn-1',
        status: 'ASSIGNED',
        priority: 'URGENT',
        assignedOfficerId: 'usr-officer-1',
        supervisingOfficerId: 'usr-oc-1',
        createdById: 'usr-oc-1',
        closedReason: null,
        closedAt: null,
        isDemoData: true,
        createdAt: daysAgo(12),
        updatedAt: daysAgo(4),
        assignments: [
          {
            id: 'assign-2',
            officerId: 'usr-officer-1',
            assignedById: 'usr-oc-1',
            reason: 'Assigned for payment channel verification and complainant follow-up',
            isActive: true,
            assignedAt: daysAgo(12)
          }
        ],
        deadline: {
          id: 'dl-2',
          slaConfigId: 'sla-default',
          startDate: daysAgo(12),
          deadlineDate: daysAgo(5),
          reminderAt: daysAgo(7),
          reminderSentAt: daysAgo(7),
          escalationLevel: 3,
          escalationStatus: 'ESCALATED'
        }
      }
    ],
    gdRecords: [
      {
        id: 'gd-1',
        gdNumber: 'TRV-GD-2026-000001',
        complaintId: 'comp-1',
        stationId: 'stn-1',
        recordingOfficerId: 'usr-oc-1',
        registrationDate: daysAgo(5),
        notes: 'Initial GD entry logged prior to formal case registration.',
        status: 'REGISTERED',
        createdAt: daysAgo(5)
      }
    ],
    complaints: [
      {
        id: 'comp-1',
        referenceId: 'TRV-2026-000001',
        citizenId: 'usr-citizen-1',
        stationId: 'stn-1',
        caseId: 'case-1',
        gdReference: 'TRV-GD-2026-000001',
        complaintType: 'GENERAL_COMPLAINT',
        category: 'Theft-related Complaint',
        subject: 'Missing laptops and broken shutter lock near Notun Bazar bus stand',
        description: 'Morning staff arriving at 06:30 found the rear service shutter pried open and two work laptops missing from the counter. Purchase serial records attached.',
        incidentDate: daysAgo(6),
        incidentTime: '06:30',
        incidentDistrict: 'Dhaka',
        incidentLocation: 'Pragati Sarani, Near Notun Bazar Intersection, Vatara',
        isOngoing: false,
        witnessInfo: 'Night security guard on duty until 05:30',
        status: 'IN_PROGRESS',
        statusReason: 'Accepted by Vatara PS intake desk and linked to TRV-CASE-2026-000001.',
        reviewedById: 'usr-officer-1',
        reviewedAt: daysAgo(5),
        assignedOfficerId: 'usr-officer-1',
        isDemoData: true,
        createdAt: daysAgo(6),
        updatedAt: daysAgo(2),
        infoRequests: []
      },
      {
        id: 'comp-2',
        referenceId: 'TRV-2026-000002',
        citizenId: 'usr-citizen-1',
        stationId: 'stn-1',
        caseId: 'case-2',
        gdReference: null,
        complaintType: 'GENERAL_COMPLAINT',
        category: 'Fraud-related Complaint',
        subject: 'Unauthorized marketplace escrow payment dispute in Bashundhara R/A',
        description: 'Made an advance payment for equipment after viewing a verified seller listing, followed by account deactivation and non-delivery.',
        incidentDate: daysAgo(13),
        incidentTime: '18:00',
        incidentDistrict: 'Dhaka',
        incidentLocation: 'Road 7, Block D, Bashundhara Residential Area, Vatara',
        isOngoing: false,
        witnessInfo: null,
        status: 'ASSIGNED',
        statusReason: 'Assigned to investigating officer for preliminary verification.',
        reviewedById: 'usr-oc-1',
        reviewedAt: daysAgo(12),
        assignedOfficerId: 'usr-officer-1',
        isDemoData: true,
        createdAt: daysAgo(13),
        updatedAt: daysAgo(5),
        infoRequests: []
      },
      {
        id: 'comp-3',
        referenceId: 'TRV-2026-000003',
        citizenId: 'usr-citizen-1',
        stationId: 'stn-1',
        caseId: null,
        gdReference: null,
        complaintType: 'GD_REQUEST',
        category: 'Missing Property',
        subject: 'Lost university ID card and document folder near Pragati Sarani',
        description: 'Misplaced a black zip document folder containing student ID and photocopies while commuting between Notun Bazar and Bashundhara Gate.',
        incidentDate: daysAgo(1),
        incidentTime: '14:15',
        incidentDistrict: 'Dhaka',
        incidentLocation: 'Notun Bazar Footbridge, Pragati Sarani, Vatara',
        isOngoing: false,
        witnessInfo: null,
        status: 'SUBMITTED',
        statusReason: null,
        reviewedById: null,
        reviewedAt: null,
        assignedOfficerId: null,
        isDemoData: true,
        createdAt: daysAgo(1),
        updatedAt: daysAgo(1),
        infoRequests: []
      },
      {
        id: 'comp-4',
        referenceId: 'TRV-2026-000004',
        citizenId: 'usr-citizen-2',
        stationId: 'stn-2',
        caseId: null,
        gdReference: null,
        complaintType: 'GENERAL_COMPLAINT',
        category: 'Harassment-related Complaint',
        subject: 'Repeated intimidating late-night phone calls in Merul Badda',
        description: 'Receiving threatening late-night calls from unknown numbers for the past three evenings near Merul Badda.',
        incidentDate: daysAgo(2),
        incidentTime: '23:10',
        incidentDistrict: 'Dhaka',
        incidentLocation: 'Merul Badda Main Road, Badda',
        isOngoing: true,
        witnessInfo: 'Household members aware of calls',
        status: 'UNDER_REVIEW',
        statusReason: 'Under preliminary review at Badda Police Station.',
        reviewedById: 'usr-officer-2',
        reviewedAt: daysAgo(1),
        assignedOfficerId: 'usr-officer-2',
        isDemoData: true,
        createdAt: daysAgo(2),
        updatedAt: daysAgo(1),
        infoRequests: []
      }
    ],
    firRecords: [
      {
        id: 'fir-1',
        firNumber: 'TRV-FIR-2026-000001',
        caseId: 'case-1',
        stationId: 'stn-1',
        recordingOfficerId: 'usr-officer-1',
        registrationDate: daysAgo(4),
        officialReferenceDetails: 'Recorded under Penal Code theft inquiry following primary inspection at Notun Bazar site.',
        status: 'REGISTERED',
        notes: 'Separated from initial complaint TRV-2026-000001 and GD reference TRV-GD-2026-000001.',
        createdAt: daysAgo(4)
      }
    ],
    evidence: [
      {
        id: 'evd-1',
        evidenceReferenceId: 'TRV-EVD-2026-000001',
        complaintId: 'comp-1',
        caseId: 'case-1',
        uploaderId: 'usr-citizen-1',
        originalFilename: 'vatara-shop-serial-receipt.pdf',
        mimeType: 'application/pdf',
        fileExtension: '.pdf',
        fileSizeBytes: 18432,
        sha256Hash: sampleHash,
        description: 'Purchase invoice with serial numbers for missing counter laptops',
        status: 'VERIFIED',
        accessLevel: 'CASE_AUTHORIZED',
        lastVerifiedAt: daysAgo(3),
        lastVerifiedById: 'usr-officer-1',
        lastVerificationResult: 'MATCH',
        createdAt: daysAgo(6),
        verificationLogs: [
          {
            id: 'evlog-1',
            verifiedById: 'usr-officer-1',
            recordedHash: sampleHash,
            computedHash: sampleHash,
            result: 'MATCH',
            verifiedAt: daysAgo(3)
          }
        ]
      }
    ],
    events: [
      {
        id: 'evt-1',
        caseId: 'case-1',
        complaintId: 'comp-1',
        actorId: 'usr-citizen-1',
        eventType: 'COMPLAINT_SUBMITTED',
        title: 'Complaint Submitted',
        description: 'Reference TRV-2026-000001 submitted with supporting purchase receipt.',
        visibility: 'CITIZEN_VISIBLE',
        occurredAt: daysAgo(6)
      },
      {
        id: 'evt-2',
        caseId: 'case-1',
        complaintId: 'comp-1',
        actorId: 'usr-oc-1',
        eventType: 'OFFICER_ASSIGNED',
        title: 'Investigating Officer Assigned',
        description: 'Assigned to SI Tanvir Ahmed (DMP-VAT-SI-214), Vatara Police Station.',
        visibility: 'CITIZEN_VISIBLE',
        occurredAt: daysAgo(5)
      },
      {
        id: 'evt-3',
        caseId: 'case-1',
        complaintId: 'comp-1',
        actorId: 'usr-officer-1',
        eventType: 'EVIDENCE_VERIFIED',
        title: 'Evidence Integrity Verified',
        description: 'SHA-256 verification confirmed vatara-shop-serial-receipt.pdf matches recorded digest.',
        visibility: 'CITIZEN_VISIBLE',
        occurredAt: daysAgo(3)
      },
      {
        id: 'evt-4',
        caseId: 'case-1',
        complaintId: 'comp-1',
        actorId: 'usr-officer-1',
        eventType: 'INTERNAL_FIELD_NOTE',
        title: 'Adjacent Showroom CCTV DVR Inquiry',
        description: 'Requested Pragati Sarani neighboring shop DVR export; awaiting technician verification.',
        visibility: 'INTERNAL_ONLY',
        occurredAt: daysAgo(2)
      },
      {
        id: 'evt-5',
        caseId: 'case-2',
        complaintId: 'comp-2',
        actorId: 'usr-citizen-1',
        eventType: 'COMPLAINT_SUBMITTED',
        title: 'Complaint Submitted',
        description: 'Reference TRV-2026-000002 submitted regarding Bashundhara R/A advance payment dispute.',
        visibility: 'CITIZEN_VISIBLE',
        occurredAt: daysAgo(13)
      },
      {
        id: 'evt-6',
        caseId: 'case-2',
        complaintId: 'comp-2',
        actorId: 'usr-oc-1',
        eventType: 'OFFICER_ASSIGNED',
        title: 'Case Escalation Watch Opened',
        description: 'Case TRV-CASE-2026-000002 opened at Vatara Police Station and assigned for inquiry.',
        visibility: 'CITIZEN_VISIBLE',
        occurredAt: daysAgo(12)
      },
      {
        id: 'evt-7',
        caseId: null,
        complaintId: 'comp-3',
        actorId: 'usr-citizen-1',
        eventType: 'COMPLAINT_SUBMITTED',
        title: 'GD Request Submitted',
        description: 'GD-related request TRV-2026-000003 submitted for Notun Bazar area; awaiting duty officer review.',
        visibility: 'CITIZEN_VISIBLE',
        occurredAt: daysAgo(1)
      }
    ],
    internalNotes: [
      {
        id: 'note-1',
        caseId: 'case-1',
        complaintId: 'comp-1',
        authorId: 'usr-officer-1',
        content: 'Reviewing nearby Pragati Sarani hardware store CCTV camera angle covering the back service lane.',
        createdAt: daysAgo(2)
      }
    ],
    visits: [
      {
        id: 'vst-1',
        visitReferenceId: 'TRV-VST-2026-000001',
        caseId: 'case-1',
        officerId: 'usr-officer-1',
        citizenId: 'usr-citizen-1',
        purpose: 'Showroom shutter inspection & entry point verification (Notun Bazar)',
        scheduledAt: daysAgo(4),
        checkInAt: daysAgo(4),
        latitude: 23.7979,
        longitude: 90.4256,
        locationAccuracy: 16.2,
        locationStatus: 'CAPTURED',
        verificationMethod: 'GPS_TIMESTAMP_OTP',
        status: 'VERIFIED',
        notes: 'Complainant confirmed site inspection visit using simulated verification OTP.',
        demoOtp: null
      },
      {
        id: 'vst-2',
        visitReferenceId: 'TRV-VST-2026-000002',
        caseId: 'case-1',
        officerId: 'usr-officer-1',
        citizenId: 'usr-citizen-1',
        purpose: 'Night guard witness statement collection (Vatara)',
        scheduledAt: daysAhead(1),
        checkInAt: null,
        latitude: null,
        longitude: null,
        locationAccuracy: null,
        locationStatus: 'NOT_ATTEMPTED',
        verificationMethod: 'GPS_TIMESTAMP_OTP',
        status: 'SCHEDULED',
        notes: 'Scheduled witness follow-up at Notun Bazar.',
        demoOtp: null
      }
    ],
    escalationAlerts: [
      {
        id: 'esc-1',
        caseId: 'case-2',
        caseDeadlineId: 'dl-2',
        level: 3,
        targetRole: 'SENIOR_AUTHORITY',
        targetUserId: 'usr-senior-1',
        alertType: 'ESCALATION',
        message: 'Case TRV-CASE-2026-000002 escalated to DC, Gulshan Division due to exceeded configurable review threshold.',
        status: 'OPEN',
        acknowledgedById: null,
        acknowledgedAt: null,
        uniqueKey: 'dl-2:ESCALATION:L3',
        createdAt: daysAgo(2)
      },
      {
        id: 'esc-2',
        caseId: 'case-1',
        caseDeadlineId: 'dl-1',
        level: 1,
        targetRole: 'POLICE_OFFICER',
        targetUserId: 'usr-officer-1',
        alertType: 'REMINDER',
        message: 'Case TRV-CASE-2026-000001 is approaching its configured 7-day target date.',
        status: 'OPEN',
        acknowledgedById: null,
        acknowledgedAt: null,
        uniqueKey: 'dl-1:REMINDER',
        createdAt: daysAgo(1)
      }
    ],
    confidentialReports: [
      {
        id: 'conf-1',
        referenceId: 'TRV-CONF-2026-000001',
        reporterId: 'usr-citizen-1',
        category: 'Unnecessary Delays',
        relatedCaseReference: 'TRV-CASE-2026-000002',
        incidentDate: daysAgo(3),
        incidentLocation: 'Vatara Police Station Duty Desk Area, Progoti Soroni',
        description: 'Confidential concern submitted to Gulshan Division oversight regarding delayed follow-up updates on case TRV-CASE-2026-000002.',
        status: 'UNDER_REVIEW',
        assignedReviewerId: 'usr-senior-1',
        isDemoData: true,
        createdAt: daysAgo(3),
        updatedAt: daysAgo(2),
        attachments: [],
        reviews: [
          {
            id: 'crev-1',
            reviewerId: 'usr-senior-1',
            actionType: 'DIVISION_OVERSIGHT_ASSIGNED',
            internalNotes: 'Gulshan Division oversight desk requested station update explanation.',
            statusAfter: 'UNDER_REVIEW',
            createdAt: daysAgo(2)
          }
        ]
      }
    ],
    notifications: [
      {
        id: 'notif-1',
        recipientId: 'usr-citizen-1',
        title: 'Evidence Integrity Checked (TRV-2026-000001)',
        message: 'File vatara-shop-serial-receipt.pdf matched its recorded SHA-256 fingerprint.',
        category: 'EVIDENCE_VERIFICATION',
        relatedType: 'COMPLAINT',
        relatedId: 'comp-1',
        relatedReference: 'TRV-2026-000001',
        isRead: false,
        readAt: null,
        createdAt: daysAgo(3)
      },
      {
        id: 'notif-2',
        recipientId: 'usr-officer-1',
        title: 'Approaching Target Date (TRV-CASE-2026-000001)',
        message: 'Case TRV-CASE-2026-000001 is approaching its configured 7-day review target.',
        category: 'SLA_ACCOUNTABILITY',
        relatedType: 'CASE',
        relatedId: 'case-1',
        relatedReference: 'TRV-CASE-2026-000001',
        isRead: false,
        readAt: null,
        createdAt: daysAgo(1)
      },
      {
        id: 'notif-3',
        recipientId: 'usr-oc-1',
        title: 'New GD Request Received (TRV-2026-000003)',
        message: 'GD-related request TRV-2026-000003 for Pragati Sarani / Notun Bazar awaits review.',
        category: 'COMPLAINT_INTAKE',
        relatedType: 'COMPLAINT',
        relatedId: 'comp-3',
        relatedReference: 'TRV-2026-000003',
        isRead: false,
        readAt: null,
        createdAt: daysAgo(1)
      },
      {
        id: 'notif-4',
        recipientId: 'usr-senior-1',
        title: 'Level 3 Escalation Alert (TRV-CASE-2026-000002)',
        message: 'Vatara PS case TRV-CASE-2026-000002 exceeded its configured target and awaits division review.',
        category: 'SLA_ACCOUNTABILITY',
        relatedType: 'CASE',
        relatedId: 'case-2',
        relatedReference: 'TRV-CASE-2026-000002',
        isRead: false,
        readAt: null,
        createdAt: daysAgo(2)
      },
      {
        id: 'notif-5',
        recipientId: 'usr-admin-1',
        title: 'Station Reference Data Loaded',
        message: 'DMP Gulshan Division directory and workspace dataset initialized locally.',
        category: 'SYSTEM',
        relatedType: 'System',
        relatedId: 'SEED',
        relatedReference: null,
        isRead: false,
        readAt: null,
        createdAt: daysAgo(1)
      }
    ],
    auditLogs: [
      {
        id: 'aud-1',
        actorId: 'usr-admin-1',
        actorRole: 'SYSTEM_ADMIN',
        action: 'SYSTEM_DATASET_INITIALIZED',
        entityType: 'System',
        entityId: 'SEED',
        entityReference: null,
        metadata: { note: 'Vatara Police Station & DMP Gulshan Division dataset initialized' },
        createdAt: daysAgo(6)
      },
      {
        id: 'aud-2',
        actorId: 'usr-oc-1',
        actorRole: 'OC',
        action: 'CASE_OFFICER_ASSIGNED',
        entityType: 'Case',
        entityId: 'case-1',
        entityReference: 'TRV-CASE-2026-000001',
        metadata: { officerId: 'usr-officer-1' },
        createdAt: daysAgo(5)
      },
      {
        id: 'aud-3',
        actorId: 'usr-officer-1',
        actorRole: 'POLICE_OFFICER',
        action: 'FIR_RECORD_CREATED',
        entityType: 'FIRRecord',
        entityId: 'fir-1',
        entityReference: 'TRV-FIR-2026-000001',
        metadata: { caseReference: 'TRV-CASE-2026-000001' },
        createdAt: daysAgo(4)
      },
      {
        id: 'aud-4',
        actorId: 'usr-officer-1',
        actorRole: 'POLICE_OFFICER',
        action: 'EVIDENCE_INTEGRITY_VERIFIED',
        entityType: 'Evidence',
        entityId: 'evd-1',
        entityReference: 'TRV-EVD-2026-000001',
        metadata: { result: 'MATCH' },
        createdAt: daysAgo(3)
      },
      {
        id: 'aud-5',
        actorId: 'usr-senior-1',
        actorRole: 'SENIOR_AUTHORITY',
        action: 'CONFIDENTIAL_REPORT_ACCESSED',
        entityType: 'ConfidentialComplaint',
        entityId: 'conf-1',
        entityReference: 'TRV-CONF-2026-000001',
        metadata: { statusAfter: 'UNDER_REVIEW' },
        createdAt: daysAgo(2)
      }
    ],
    systemSettings: [
      {
        id: 'set-1',
        key: 'max_evidence_size_mb',
        value: 20,
        description: 'Maximum file size per evidence upload in megabytes (client-side validation limit)',
        updatedAt: daysAgo(10)
      },
      {
        id: 'set-2',
        key: 'allowed_evidence_types',
        value: ['JPEG', 'PNG', 'PDF', 'MP3', 'WAV', 'MP4'],
        description: 'Allowed digital evidence file formats',
        updatedAt: daysAgo(10)
      },
      {
        id: 'set-3',
        key: 'otp_expiry_minutes',
        value: 10,
        description: 'Simulated lifetime of citizen visit OTP codes in minutes',
        updatedAt: daysAgo(10)
      },
      {
        id: 'set-4',
        key: 'notification_settings',
        value: { inAppEnabled: true, smsProviderConfigured: false, emailProviderConfigured: false },
        description: 'Configured notification channels (browser frontend uses localStorage only)',
        updatedAt: daysAgo(10)
      }
    ]
  };
}
