import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ToastStack } from './components/common/ToastStack';
import { ProtectedRoute } from './components/navigation/ProtectedRoute';
import { AppProvider } from './context/AppContext';

// Public / Common Pages (7)
import { HomePage } from './pages/public/HomePage';
import { AboutPage } from './pages/public/AboutPage';
import { AccessDeniedPage } from './pages/public/AccessDeniedPage';
import { LoginPage } from './pages/public/LoginPage';
import { RegisterPage } from './pages/public/RegisterPage';
import { NotificationsPage } from './pages/public/NotificationsPage';
import { TrackComplaintPage } from './pages/public/TrackComplaintPage';

// Citizen Pages (7)
import { CitizenDashboard } from './pages/citizen/CitizenDashboard';
import { SubmitComplaint } from './pages/citizen/SubmitComplaint';
import { MyComplaints } from './pages/citizen/MyComplaints';
import { ComplaintDetail } from './pages/citizen/ComplaintDetail';
import { ConfidentialReports } from './pages/citizen/ConfidentialReports';
import { CitizenNotifications } from './pages/citizen/CitizenNotifications';
import { CitizenProfile } from './pages/citizen/CitizenProfile';

// Admin Pages (7)
import { AdminDashboard } from './pages/admin/AdminDashboard';
import { AdminUsers } from './pages/admin/AdminUsers';
import { AdminRoles } from './pages/admin/AdminRoles';
import { AdminStations } from './pages/admin/AdminStations';
import { AdminSla } from './pages/admin/AdminSla';
import { AdminSettings } from './pages/admin/AdminSettings';
import { AdminAudit } from './pages/admin/AdminAudit';

// Police Officer / Investigating Officer Pages (8)
import { PoliceDashboard } from './pages/police/PoliceDashboard';
import { PoliceComplaints } from './pages/police/PoliceComplaints';
import { PoliceComplaintReview } from './pages/police/PoliceComplaintReview';
import { PoliceCases } from './pages/police/PoliceCases';
import { PoliceCaseDetail } from './pages/police/PoliceCaseDetail';
import { PoliceEvidence } from './pages/police/PoliceEvidence';
import { PoliceVisits } from './pages/police/PoliceVisits';
import { PoliceNotifications } from './pages/police/PoliceNotifications';

// Officer in Charge (OC) Pages (8)
import { OCDashboard } from './pages/oc/OCDashboard';
import { OCComplaints } from './pages/oc/OCComplaints';
import { OCComplaintReview } from './pages/oc/OCComplaintReview';
import { OCCases } from './pages/oc/OCCases';
import { OCCaseDetail } from './pages/oc/OCCaseDetail';
import { OCAssignments } from './pages/oc/OCAssignments';
import { OCEscalations } from './pages/oc/OCEscalations';
import { OCReports } from './pages/oc/OCReports';

// Senior Authority Pages (8)
import { SeniorDashboard } from './pages/senior-authority/SeniorDashboard';
import { SeniorCases } from './pages/senior-authority/SeniorCases';
import { SeniorCaseDetail } from './pages/senior-authority/SeniorCaseDetail';
import { SeniorOfficers } from './pages/senior-authority/SeniorOfficers';
import { SeniorStations } from './pages/senior-authority/SeniorStations';
import { SeniorEscalations } from './pages/senior-authority/SeniorEscalations';
import { SeniorAudit } from './pages/senior-authority/SeniorAudit';
import { SeniorConfidentialReports } from './pages/senior-authority/SeniorConfidentialReports';

export const App: React.FC = () => {
  return (
    <AppProvider>
      <BrowserRouter>
        <Routes>
          {/* Public & Common Routes (7) */}
          <Route path="/" element={<HomePage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/access-denied" element={<AccessDeniedPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/track" element={<TrackComplaintPage />} />
          <Route
            path="/notifications"
            element={
              <ProtectedRoute>
                <NotificationsPage />
              </ProtectedRoute>
            }
          />

          {/* Citizen Workspace Routes (7) */}
          <Route
            path="/citizen/dashboard"
            element={
              <ProtectedRoute allowedRoles={['CITIZEN']}>
                <CitizenDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/citizen/submit-complaint"
            element={
              <ProtectedRoute allowedRoles={['CITIZEN']}>
                <SubmitComplaint />
              </ProtectedRoute>
            }
          />
          <Route
            path="/citizen/my-complaints"
            element={
              <ProtectedRoute allowedRoles={['CITIZEN']}>
                <MyComplaints />
              </ProtectedRoute>
            }
          />
          <Route
            path="/citizen/complaint/:id"
            element={
              <ProtectedRoute allowedRoles={['CITIZEN']}>
                <ComplaintDetail />
              </ProtectedRoute>
            }
          />
          <Route
            path="/citizen/complaint-detail"
            element={
              <ProtectedRoute allowedRoles={['CITIZEN']}>
                <ComplaintDetail />
              </ProtectedRoute>
            }
          />
          <Route
            path="/citizen/confidential-reports"
            element={
              <ProtectedRoute allowedRoles={['CITIZEN']}>
                <ConfidentialReports />
              </ProtectedRoute>
            }
          />
          <Route
            path="/citizen/notifications"
            element={
              <ProtectedRoute allowedRoles={['CITIZEN']}>
                <CitizenNotifications />
              </ProtectedRoute>
            }
          />
          <Route
            path="/citizen/profile"
            element={
              <ProtectedRoute allowedRoles={['CITIZEN']}>
                <CitizenProfile />
              </ProtectedRoute>
            }
          />

          {/* Police Officer / IO Workspace Routes (8) */}
          <Route
            path="/police/dashboard"
            element={
              <ProtectedRoute allowedRoles={['POLICE_OFFICER', 'OC']}>
                <PoliceDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/police/complaints"
            element={
              <ProtectedRoute allowedRoles={['POLICE_OFFICER', 'OC']}>
                <PoliceComplaints />
              </ProtectedRoute>
            }
          />
          <Route
            path="/police/complaint-review"
            element={
              <ProtectedRoute allowedRoles={['POLICE_OFFICER', 'OC']}>
                <PoliceComplaintReview />
              </ProtectedRoute>
            }
          />
          <Route
            path="/police/complaint-review/:id"
            element={
              <ProtectedRoute allowedRoles={['POLICE_OFFICER', 'OC']}>
                <PoliceComplaintReview />
              </ProtectedRoute>
            }
          />
          <Route
            path="/police/cases"
            element={
              <ProtectedRoute allowedRoles={['POLICE_OFFICER', 'OC']}>
                <PoliceCases />
              </ProtectedRoute>
            }
          />
          <Route
            path="/police/case/:id"
            element={
              <ProtectedRoute allowedRoles={['POLICE_OFFICER', 'OC']}>
                <PoliceCaseDetail />
              </ProtectedRoute>
            }
          />
          <Route
            path="/police/case-detail"
            element={
              <ProtectedRoute allowedRoles={['POLICE_OFFICER', 'OC']}>
                <PoliceCaseDetail />
              </ProtectedRoute>
            }
          />
          <Route
            path="/police/evidence"
            element={
              <ProtectedRoute allowedRoles={['POLICE_OFFICER', 'OC']}>
                <PoliceEvidence />
              </ProtectedRoute>
            }
          />
          <Route
            path="/police/visits"
            element={
              <ProtectedRoute allowedRoles={['POLICE_OFFICER', 'OC']}>
                <PoliceVisits />
              </ProtectedRoute>
            }
          />
          <Route
            path="/police/notifications"
            element={
              <ProtectedRoute allowedRoles={['POLICE_OFFICER', 'OC']}>
                <PoliceNotifications />
              </ProtectedRoute>
            }
          />

          {/* Officer in Charge (OC) Workspace Routes (8) */}
          <Route
            path="/oc/dashboard"
            element={
              <ProtectedRoute allowedRoles={['OC']}>
                <OCDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/oc/complaints"
            element={
              <ProtectedRoute allowedRoles={['OC']}>
                <OCComplaints />
              </ProtectedRoute>
            }
          />
          <Route
            path="/oc/complaint-review"
            element={
              <ProtectedRoute allowedRoles={['OC']}>
                <OCComplaintReview />
              </ProtectedRoute>
            }
          />
          <Route
            path="/oc/complaint-review/:id"
            element={
              <ProtectedRoute allowedRoles={['OC']}>
                <OCComplaintReview />
              </ProtectedRoute>
            }
          />
          <Route
            path="/oc/cases"
            element={
              <ProtectedRoute allowedRoles={['OC']}>
                <OCCases />
              </ProtectedRoute>
            }
          />
          <Route
            path="/oc/case/:id"
            element={
              <ProtectedRoute allowedRoles={['OC']}>
                <OCCaseDetail />
              </ProtectedRoute>
            }
          />
          <Route
            path="/oc/case-detail"
            element={
              <ProtectedRoute allowedRoles={['OC']}>
                <OCCaseDetail />
              </ProtectedRoute>
            }
          />
          <Route
            path="/oc/assignments"
            element={
              <ProtectedRoute allowedRoles={['OC']}>
                <OCAssignments />
              </ProtectedRoute>
            }
          />
          <Route
            path="/oc/escalations"
            element={
              <ProtectedRoute allowedRoles={['OC']}>
                <OCEscalations />
              </ProtectedRoute>
            }
          />
          <Route
            path="/oc/reports"
            element={
              <ProtectedRoute allowedRoles={['OC']}>
                <OCReports />
              </ProtectedRoute>
            }
          />

          {/* Senior Authority Oversight Routes (8) */}
          <Route
            path="/senior-authority/dashboard"
            element={
              <ProtectedRoute allowedRoles={['SENIOR_AUTHORITY']}>
                <SeniorDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/senior-authority/cases"
            element={
              <ProtectedRoute allowedRoles={['SENIOR_AUTHORITY']}>
                <SeniorCases />
              </ProtectedRoute>
            }
          />
          <Route
            path="/senior-authority/case/:id"
            element={
              <ProtectedRoute allowedRoles={['SENIOR_AUTHORITY']}>
                <SeniorCaseDetail />
              </ProtectedRoute>
            }
          />
          <Route
            path="/senior-authority/case-detail"
            element={
              <ProtectedRoute allowedRoles={['SENIOR_AUTHORITY']}>
                <SeniorCaseDetail />
              </ProtectedRoute>
            }
          />
          <Route
            path="/senior-authority/officers"
            element={
              <ProtectedRoute allowedRoles={['SENIOR_AUTHORITY']}>
                <SeniorOfficers />
              </ProtectedRoute>
            }
          />
          <Route
            path="/senior-authority/stations"
            element={
              <ProtectedRoute allowedRoles={['SENIOR_AUTHORITY']}>
                <SeniorStations />
              </ProtectedRoute>
            }
          />
          <Route
            path="/senior-authority/escalations"
            element={
              <ProtectedRoute allowedRoles={['SENIOR_AUTHORITY']}>
                <SeniorEscalations />
              </ProtectedRoute>
            }
          />
          <Route
            path="/senior-authority/audit"
            element={
              <ProtectedRoute allowedRoles={['SENIOR_AUTHORITY']}>
                <SeniorAudit />
              </ProtectedRoute>
            }
          />
          <Route
            path="/senior-authority/confidential-reports"
            element={
              <ProtectedRoute allowedRoles={['SENIOR_AUTHORITY']}>
                <SeniorConfidentialReports />
              </ProtectedRoute>
            }
          />

          {/* System Administrator Routes (7) */}
          <Route
            path="/admin/dashboard"
            element={
              <ProtectedRoute allowedRoles={['SYSTEM_ADMIN']}>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/users"
            element={
              <ProtectedRoute allowedRoles={['SYSTEM_ADMIN']}>
                <AdminUsers />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/roles"
            element={
              <ProtectedRoute allowedRoles={['SYSTEM_ADMIN']}>
                <AdminRoles />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/stations"
            element={
              <ProtectedRoute allowedRoles={['SYSTEM_ADMIN']}>
                <AdminStations />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/sla"
            element={
              <ProtectedRoute allowedRoles={['SYSTEM_ADMIN']}>
                <AdminSla />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/settings"
            element={
              <ProtectedRoute allowedRoles={['SYSTEM_ADMIN']}>
                <AdminSettings />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/audit"
            element={
              <ProtectedRoute allowedRoles={['SYSTEM_ADMIN']}>
                <AdminAudit />
              </ProtectedRoute>
            }
          />

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <ToastStack />
      </BrowserRouter>
    </AppProvider>
  );
};

export default App;
