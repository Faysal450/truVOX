# FEATURE-STATUS.md — Feature Implementation & Simulation Status

| Feature | Status | Implementation Details |
|---|---|---|
| **45-Page React Router Navigation** | Functional | All 45 pages implemented as individual `.tsx` components with `ProtectedRoute` role enforcement. |
| **EN / বাংলা Language Switcher** | Functional | Switches core navigation, headings, and notices between English and Bangla with `localStorage` persistence. |
| **Role-Based Login & Registration** | Simulated (Local) | Validates credentials against `localStorage` user records (`Demo@123` for seeded accounts); citizen registration persists locally. No backend auth server. |
| **4-Step Complaint & GD Request Submission** | Functional (Local) | Full validation, station selection, file attachment hashing, and `TRV-YYYY-NNNNNN` generation without auto-creating GD/FIR. |
| **Complaint → GD Entry → Case → FIR Separation** | Functional (Local) | Separate authorized actions for GD (`TRV-GD-...`), Case (`TRV-CASE-...`), and FIR (`TRV-FIR-...`) with transition guards (`ALLOWED_COMPLAINT_TRANSITIONS`, `ALLOWED_CASE_TRANSITIONS`). |
| **Public Reference Tracking (`/track`)** | Functional (Local) | Exposes sanitized status, station, GD/case reference, and `CITIZEN_VISIBLE` timeline only; hides citizen PII and internal notes. |
| **Web Crypto SHA-256 Evidence Hashing** | Functional (Browser Crypto) | Computes real SHA-256 digests from local file bytes (`crypto.subtle.digest`) and verifies `MATCH`/`MISMATCH` against stored digests. Raw files are not uploaded to a server. |
| **Dual-Visibility Timeline & Internal Notes** | Functional (Local) | Separates `CITIZEN_VISIBLE` milestones from `INTERNAL_ONLY` events and internal officer notes. |
| **Field Visit Check-In (GPS + OTP)** | Simulated | Requests browser Geolocation on explicit button click with fallback; generates/verifies a client-side 6-digit OTP without SMS delivery. |
| **Configurable SLA & Escalations** | Simulated / Configurable | Evaluates configurable target durations and triggers Level 1/2/3 alerts & notifications; not statutory legal deadlines. |
| **Confidential Reports & Access Auditing** | Functional (Local RBAC) | Restricts oversight to `SENIOR_AUTHORITY`, logs every view/review in `auditLogs`, and explains Confidentiality ≠ Anonymity. |
| **Admin User, Role, Station & Settings Management** | Functional (Local) | Full CRUD/toggle modals for users, RBAC permission keys, stations, SLA rules, JSON settings, and dataset reset. |
| **Backend Database / SMS / Official Police Sync** | Not Implemented | Out of scope for this frontend-only university Software Engineering Lab project. |
