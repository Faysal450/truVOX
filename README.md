# truVOX — React + TypeScript Frontend Application

**Tagline:** *Every Voice Deserves Accountability.*  
**Subtitle:** Digital Police GD, FIR & Investigation Accountability System (University Software Engineering Lab Project)

---

## Project Overview

`truVOX-React-Full` is a complete React.js + TypeScript + React Router conversion of the original 45-page `truVOX-Student-Friendly` frontend application. It preserves the original civic casework visual design, color palette, typography, bilingual English/Bangla (`EN` / `বাংলা`) toggle, workflows, and 5 role-based workspaces while organizing every page into its own readable `.tsx` component.

> **Scope Disclaimer:** This is a university Software Engineering Lab demonstration application, not an official Bangladesh Police system. No real police authentication, real GD submission, real FIR registration, SMS OTP delivery, or backend server verification is performed.

---

## Technology Used

- **React 19** (`react`, `react-dom`)
- **TypeScript 5.7** (`strict: true`)
- **React Router 7** (`react-router-dom`)
- **CSS3** (design tokens in `src/styles/variables.css`, base rules in `global.css`, UI components in `components.css`, and responsive shell layouts in `layouts.css`)
- **Vite 6** (fast development server & TypeScript bundler)
- **Browser APIs:** `localStorage` persistence (`truvox_demo_state_v1`), Web Crypto API (`crypto.subtle.digest('SHA-256', ...)`), and Browser Geolocation API (explicit user-triggered check-in)

---

## Installation & How to Run

1. Open a terminal inside `truVOX-React-Full`:

```powershell
cd "e:\truVOX\truVOX-React-Full"
npm install
npm run dev
```

2. Open the local URL shown by Vite (typically `http://localhost:5173`) in your browser.

3. To verify a production TypeScript + Vite build:

```powershell
npm run build
```

No backend server or database is required.

---

## How to Navigate the Five Roles

On `/login`, click any of the 5 **Role Access Profiles** to populate credentials automatically (or type them manually):

| Role | Email | Password | Home Route |
|---|---|---|---|
| **Citizen** | `citizen@truvox.demo` | `Demo@123` | `/citizen/dashboard` |
| **Police Officer / Investigating Officer (IO)** | `officer@truvox.demo` | `Demo@123` | `/police/dashboard` |
| **Officer in Charge (OC)** | `oc@truvox.demo` | `Demo@123` | `/oc/dashboard` |
| **Senior Authority — DC, Gulshan Division (DMP)** | `sp@truvox.demo` | `Demo@123` | `/senior-authority/dashboard` |
| **System Administrator** | `admin@truvox.demo` | `Demo@123` | `/admin/dashboard` |

You can also register a new Citizen account at `/register` or look up complaint `TRV-2026-000001` publicly at `/track`.

---

## Frontend Limitations

- **Client-Side Persistence Only:** All records, sessions, audit logs, and settings are stored in browser `localStorage` (`truvox_demo_state_v1` and `truvox_session_v1`).
- **Frontend Route Guards:** Role and record-level access checks demonstrate authorization rules in the UI; production enforcement requires server-side authentication and RBAC.
- **Complaint ≠ GD ≠ FIR:** Citizen submissions create a complaint/GD-request record (`TRV-...`). Official GD entries (`TRV-GD-...`) and FIR records (`TRV-FIR-...`) require separate authorized police actions.
- **Evidence SHA-256:** Hashing runs locally in the browser using Web Crypto API to detect byte-level differences between compared files; it does not prove original authenticity or provide tamper-proof server storage.
- **Simulated Visits & OTP:** GPS coordinates and 6-digit visit/reset OTP codes are frontend simulations without SMS delivery; GPS alone cannot prove physical presence.
- **Confidential ≠ Anonymous:** Confidential reports restrict visibility from regular officers and System Administrators and audit every view, but record the submitting reporter's account.
- **SLA Durations:** Target days and escalation thresholds are configurable software parameters, not statutory deadlines under Bangladesh law.
