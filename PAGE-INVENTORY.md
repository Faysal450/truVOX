# PAGE-INVENTORY.md — Complete 45-Page Inventory

Every page from the original `truVOX-Student-Friendly` HTML project has its own dedicated `.tsx` file and React Router route.

## A. Public / Common Pages (7)

| # | Original HTML | React TSX Component | Route | Status |
|---|---|---|---|---|
| 1 | `index.html` | `src/pages/public/HomePage.tsx` | `/` | Converted |
| 2 | `pages/about.html` | `src/pages/public/AboutPage.tsx` | `/about` | Converted |
| 3 | `pages/access-denied.html` | `src/pages/public/AccessDeniedPage.tsx` | `/access-denied` | Converted |
| 4 | `pages/login.html` | `src/pages/public/LoginPage.tsx` | `/login` | Converted |
| 5 | `pages/register.html` | `src/pages/public/RegisterPage.tsx` | `/register` | Converted |
| 6 | `pages/notifications.html` | `src/pages/public/NotificationsPage.tsx` | `/notifications` | Converted |
| 7 | `pages/track.html` | `src/pages/public/TrackComplaintPage.tsx` | `/track` | Converted |

## B. Citizen Role Pages (7)

| # | Original HTML | React TSX Component | Route | Status |
|---|---|---|---|---|
| 8 | `pages/citizen/dashboard.html` | `src/pages/citizen/CitizenDashboard.tsx` | `/citizen/dashboard` | Converted |
| 9 | `pages/citizen/submit-complaint.html` | `src/pages/citizen/SubmitComplaint.tsx` | `/citizen/submit-complaint` | Converted |
| 10 | `pages/citizen/my-complaints.html` | `src/pages/citizen/MyComplaints.tsx` | `/citizen/my-complaints` | Converted |
| 11 | `pages/citizen/complaint-detail.html` | `src/pages/citizen/ComplaintDetail.tsx` | `/citizen/complaint/:id` | Converted |
| 12 | `pages/citizen/confidential-reports.html` | `src/pages/citizen/ConfidentialReports.tsx` | `/citizen/confidential-reports` | Converted |
| 13 | `pages/citizen/notifications.html` | `src/pages/citizen/CitizenNotifications.tsx` | `/citizen/notifications` | Converted |
| 14 | `pages/citizen/profile.html` | `src/pages/citizen/CitizenProfile.tsx` | `/citizen/profile` | Converted |

## C. System Administrator Role Pages (7)

| # | Original HTML | React TSX Component | Route | Status |
|---|---|---|---|---|
| 15 | `pages/admin/dashboard.html` | `src/pages/admin/AdminDashboard.tsx` | `/admin/dashboard` | Converted |
| 16 | `pages/admin/users.html` | `src/pages/admin/AdminUsers.tsx` | `/admin/users` | Converted |
| 17 | `pages/admin/roles.html` | `src/pages/admin/AdminRoles.tsx` | `/admin/roles` | Converted |
| 18 | `pages/admin/stations.html` | `src/pages/admin/AdminStations.tsx` | `/admin/stations` | Converted |
| 19 | `pages/admin/sla.html` | `src/pages/admin/AdminSla.tsx` | `/admin/sla` | Converted |
| 20 | `pages/admin/settings.html` | `src/pages/admin/AdminSettings.tsx` | `/admin/settings` | Converted |
| 21 | `pages/admin/audit.html` | `src/pages/admin/AdminAudit.tsx` | `/admin/audit` | Converted |

## D. Police Officer / Investigating Officer Role Pages (8)

| # | Original HTML | React TSX Component | Route | Status |
|---|---|---|---|---|
| 22 | `pages/police/dashboard.html` | `src/pages/police/PoliceDashboard.tsx` | `/police/dashboard` | Converted |
| 23 | `pages/police/complaints.html` | `src/pages/police/PoliceComplaints.tsx` | `/police/complaints` | Converted |
| 24 | `pages/police/complaint-review.html` | `src/pages/police/PoliceComplaintReview.tsx` | `/police/complaint-review` & `/police/complaint-review/:id` | Converted |
| 25 | `pages/police/cases.html` | `src/pages/police/PoliceCases.tsx` | `/police/cases` | Converted |
| 26 | `pages/police/case-detail.html` | `src/pages/police/PoliceCaseDetail.tsx` | `/police/case/:id` | Converted |
| 27 | `pages/police/evidence.html` | `src/pages/police/PoliceEvidence.tsx` | `/police/evidence` | Converted |
| 28 | `pages/police/visits.html` | `src/pages/police/PoliceVisits.tsx` | `/police/visits` | Converted |
| 29 | `pages/police/notifications.html` | `src/pages/police/PoliceNotifications.tsx` | `/police/notifications` | Converted |

## E. Officer in Charge (OC) Role Pages (8)

| # | Original HTML | React TSX Component | Route | Status |
|---|---|---|---|---|
| 30 | `pages/oc/dashboard.html` | `src/pages/oc/OCDashboard.tsx` | `/oc/dashboard` | Converted |
| 31 | `pages/oc/complaints.html` | `src/pages/oc/OCComplaints.tsx` | `/oc/complaints` | Converted |
| 32 | `pages/oc/complaint-review.html` | `src/pages/oc/OCComplaintReview.tsx` | `/oc/complaint-review` & `/oc/complaint-review/:id` | Converted |
| 33 | `pages/oc/cases.html` | `src/pages/oc/OCCases.tsx` | `/oc/cases` | Converted |
| 34 | `pages/oc/case-detail.html` | `src/pages/oc/OCCaseDetail.tsx` | `/oc/case/:id` | Converted |
| 35 | `pages/oc/assignments.html` | `src/pages/oc/OCAssignments.tsx` | `/oc/assignments` | Converted |
| 36 | `pages/oc/escalations.html` | `src/pages/oc/OCEscalations.tsx` | `/oc/escalations` | Converted |
| 37 | `pages/oc/reports.html` | `src/pages/oc/OCReports.tsx` | `/oc/reports` | Converted |

## F. Senior Authority Role Pages (8)

| # | Original HTML | React TSX Component | Route | Status |
|---|---|---|---|---|
| 38 | `pages/senior-authority/dashboard.html` | `src/pages/senior-authority/SeniorDashboard.tsx` | `/senior-authority/dashboard` | Converted |
| 39 | `pages/senior-authority/cases.html` | `src/pages/senior-authority/SeniorCases.tsx` | `/senior-authority/cases` | Converted |
| 40 | `pages/senior-authority/case-detail.html` | `src/pages/senior-authority/SeniorCaseDetail.tsx` | `/senior-authority/case/:id` | Converted |
| 41 | `pages/senior-authority/officers.html` | `src/pages/senior-authority/SeniorOfficers.tsx` | `/senior-authority/officers` | Converted |
| 42 | `pages/senior-authority/stations.html` | `src/pages/senior-authority/SeniorStations.tsx` | `/senior-authority/stations` | Converted |
| 43 | `pages/senior-authority/escalations.html` | `src/pages/senior-authority/SeniorEscalations.tsx` | `/senior-authority/escalations` | Converted |
| 44 | `pages/senior-authority/audit.html` | `src/pages/senior-authority/SeniorAudit.tsx` | `/senior-authority/audit` | Converted |
| 45 | `pages/senior-authority/confidential-reports.html` | `src/pages/senior-authority/SeniorConfidentialReports.tsx` | `/senior-authority/confidential-reports` | Converted |

**Total: 45 / 45 pages converted.**
