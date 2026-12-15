# PROJECT-OVERVIEW.md — System Architecture & Student Guide

## What truVOX Does

truVOX is a civic complaint tracking, police investigation casework, digital evidence integrity verification, and supervisory accountability platform modeled around Dhaka Metropolitan Police (DMP) Gulshan Division stations (Vatara PS, Badda PS, Gulshan PS).

---

## Five User Roles

1. **Citizen (`CITIZEN`)**: Submits complaints or GD-related requests via a 4-step wizard, hashes supporting evidence bytes locally with SHA-256, tracks citizen-visible timeline milestones, responds to clarification requests, confirms simulated field visit OTPs, and files confidential accountability reports.
2. **Police Officer / Investigating Officer (`POLICE_OFFICER`)**: Reviews station intake complaints, requests additional citizen info, records separate GD entries (`TRV-GD-...`), creates or investigates assigned cases, records citizen-visible vs internal-only timeline updates, verifies evidence hashes, records FIR reference entries (`TRV-FIR-...`), and checks in for field visits.
3. **Officer in Charge (`OC`)**: Supervises station complaints and cases, assigns or reassigns investigating officers based on caseload, monitors overdue escalations, and views station-level accountability reports.
4. **Senior Authority (`SENIOR_AUTHORITY`)**: Division-level oversight (DC, Gulshan Division) with cross-station KPI filtering, escalation acknowledgement, station and officer directories, audit log inspection, and restricted confidential report review.
5. **System Administrator (`SYSTEM_ADMIN`)**: Manages user accounts, RBAC role permission matrices, police station directories, configurable SLA rules, system settings, and audit logs — without access to confidential complaint or confidential report contents.

---

## Main Workflows

- **Complaint Intake → GD Entry → Investigation Case → FIR Reference:**
  - Citizen submits a complaint (`TRV-YYYY-NNNNNN`).
  - Authorized Police/OC reviews it, optionally records a separate GD entry (`TRV-GD-YYYY-NNNNNN`), or opens an investigation case (`TRV-CASE-YYYY-NNNNNN`).
  - Within a case dossier, authorized officers can separately record or amend an official FIR reference (`TRV-FIR-YYYY-NNNNNN`).
- **Dual-Visibility Timeline:**
  - `CITIZEN_VISIBLE` updates appear in Citizen Detail and sanitized Public Tracking (`/track`).
  - `INTERNAL_ONLY` updates and Internal Investigation Notes remain hidden from Citizen and Public views.
- **Web Crypto Evidence Integrity:**
  - Files are hashed client-side using `crypto.subtle.digest('SHA-256', buffer)`. Re-selecting a local file compares its SHA-256 digest against the stored fingerprint (`MATCH` or `MISMATCH`).
- **Configurable SLA Monitoring:**
  - Cases inherit an SLA policy by category. Running an SLA monitoring check inspects deadlines and generates Level 1 reminders, Level 2 overdue/OC escalations, and Level 3 Senior Authority escalations.

---

## Folder Organization (`src/`)

- `src/types/truvox.ts` — TypeScript interfaces for complaints, cases, GD/FIR records, evidence, visits, SLA, users, roles, and state.
- `src/data/` — Initial dataset (`seedData.ts`) and EN/BN translations (`translations.ts`).
- `src/services/` — `storage.ts` (`localStorage` CRUD), `authService.ts` (login, registration, RBAC & record-level access checks), and `featureService.ts` (business operations & transition guards).
- `src/context/AppContext.tsx` — React Context providing `user`, `state`, `lang`, `toasts`, `login`, `logout`, `refreshState`, and `showToast`.
- `src/layouts/` — Six separate layouts: `PublicLayout`, `CitizenLayout`, `PoliceLayout`, `OCLayout`, `SeniorAuthorityLayout`, and `AdminLayout`.
- `src/components/` — Reusable UI elements (`StatusBadges`, `Wordmark`, `LanguageToggle`, `Modal`, `EvidenceTable`, `TimelineList`, `VisitCards`, `AuditTable`, `NotificationsPanel`, `ProtectedRoute`, and shared workspace views).
- `src/pages/` — 45 individual page-level `.tsx` components organized by role (`public/`, `citizen/`, `police/`, `oc/`, `senior-authority/`, `admin/`).

---

## How React Router Works Here

`src/App.tsx` wraps the routes in `<BrowserRouter>` and `<Routes>`. Every protected role route is wrapped in `<ProtectedRoute allowedRoles={[...]}>`, which redirects unauthenticated visitors to `/login` and unauthorized roles to `/access-denied`.
