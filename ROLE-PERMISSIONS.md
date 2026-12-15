# ROLE-PERMISSIONS.md — Access Control & Role Boundaries

> **Note:** Frontend route and record guards in React are demonstration-level controls stored in browser memory/`localStorage`. Production systems must enforce all RBAC and record-level authorization on a trusted backend server.

## Route Access Matrix

| Workspace / Route Prefix | Allowed Roles | Redirect on Unauthorized |
|---|---|---|
| `/`, `/about`, `/login`, `/register`, `/track`, `/access-denied` | Public (any visitor) | — |
| `/notifications` | Any authenticated role | `/login` |
| `/citizen/*` | `CITIZEN` | `/access-denied` |
| `/police/*` | `POLICE_OFFICER`, `OC` | `/access-denied` |
| `/oc/*` | `OC` | `/access-denied` |
| `/senior-authority/*` | `SENIOR_AUTHORITY` | `/access-denied` |
| `/admin/*` | `SYSTEM_ADMIN` | `/access-denied` |

---

## Record-Level Authorization Rules (`src/services/authService.ts`)

1. **Complaints (`canAccessComplaint`):**
   - `CITIZEN`: Only complaints where `complaint.citizenId === user.id`.
   - `POLICE_OFFICER`: Only complaints assigned to the officer (`assignedOfficerId === user.id`), linked to a case assigned to or supervised by the officer, or unassigned intake items in the officer's own station.
   - `OC`: Complaints in the OC's assigned station (`complaint.stationId === user.stationId`).
   - `SENIOR_AUTHORITY`: All division complaints.
   - `SYSTEM_ADMIN`: Explicitly denied (`false`) from inspecting operational complaint contents.

2. **Investigation Cases (`canAccessCase`):**
   - `POLICE_OFFICER`: Strictly scoped to cases where `assignedOfficerId === user.id || supervisingOfficerId === user.id` (officers cannot inspect unrelated station cases).
   - `OC`: Cases within the OC's station.
   - `SENIOR_AUTHORITY`: All division cases.
   - `CITIZEN`: Cases linked to that citizen's own complaints (citizen-visible fields/timeline only).
   - `SYSTEM_ADMIN`: Explicitly denied (`false`).

3. **Confidential Reports (`canReviewConfidential`):**
   - Citizens can submit and view status summaries of **only their own** confidential reports.
   - `POLICE_OFFICER`, `OC`, and `SYSTEM_ADMIN` cannot access the confidential oversight queue (`/senior-authority/confidential-reports`).
   - Only `SENIOR_AUTHORITY` (or explicit `confidential:review` holders excluding `SYSTEM_ADMIN`) can open and review confidential reports; every open and review action writes an entry to `auditLogs`.

4. **Internal Notes & Timeline Separation (`filterEventsForViewer`):**
   - Public Tracking (`/track`) and Citizen views receive **only** `CITIZEN_VISIBLE` timeline events and `notes: []`.
   - `INTERNAL_ONLY` timeline updates and Internal Investigation Notes are displayed only in Police Officer, OC, and Senior Authority views.
