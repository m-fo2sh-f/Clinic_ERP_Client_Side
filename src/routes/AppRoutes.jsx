import React, { useEffect, useRef, useState } from 'react';
import { Route, Routes, Navigate } from 'react-router-dom';

import LoginPage from '../pages/auth/LoginPage';
import ReceptionistDashboard from '../modules/queue/pages/ReceptionistDashboard';
import DoctorDashboard from '../modules/clinical/pages/DoctorDashboard';
import PatientsPage from '../modules/patients/pages/PatientsPage';
import { ClinicSettingsLayout, PrescriptionSettingsPage, VitalsSettingsPage, ClinicServicesPage } from '../modules/clinic-settings';
import WaitingRoomDisplay from '../modules/queue/pages/WaitingRoomDisplay';
import DashboardLayout from '../layouts/DashboardLayout';
import { ProtectedRoute, getRoleDefaultRoute } from './ProtectedRoute';
import { useBranchContext } from '../context/BranchContext';
import { Loader2 } from 'lucide-react';
import { exchangeImpersonationApi } from '../services/authService';

// 👑 Central Super Admin Platform Modules
import PlatformLayout from '../modules/platform/layouts/PlatformLayout';
import PlatformRoute from '../modules/platform/routes/PlatformRoute';
import PlatformDashboardPage from '../modules/platform/pages/PlatformDashboardPage';
import PlatformTenantsListPage from '../modules/platform/pages/PlatformTenantsListPage';
import PlatformTenantDetailsPage from '../modules/platform/pages/PlatformTenantDetailsPage';

function AppRoutes() {
  const { processLoginData } = useBranchContext();
  const processLoginRef = useRef(processLoginData);
  processLoginRef.current = processLoginData;

  const [exchangingImpersonation, setExchangingImpersonation] = useState(() => {
    const hash = window.location.hash || '';
    return hash.includes('impersonation_code=');
  });

  // 🛡️ Exchange single-use #impersonation_code for an HttpOnly tenant session cookie (no localStorage tokens)
  useEffect(() => {
    let active = true;
    try {
      const hash = window.location.hash || '';
      const hashParams = new URLSearchParams(hash.startsWith('#') ? hash.slice(1) : hash);
      const impersonationCode = hashParams.get('impersonation_code');

      if (impersonationCode) {
        window.history.replaceState({}, document.title, window.location.pathname);

        exchangeImpersonationApi(impersonationCode)
          .then((data) => {
            if (active && data?.user) {
              processLoginRef.current(data);
            }
          })
          .catch((e) => {
            console.error('Failed to exchange impersonation code:', e);
          })
          .finally(() => {
            if (active) {
              setExchangingImpersonation(false);
            }
          });
      }
    } catch (e) {
      console.error('Failed to parse impersonation code:', e);
      setExchangingImpersonation(false);
    }

    return () => {
      active = false;
    };
  }, []);

  if (exchangingImpersonation) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
        <div className="flex items-center gap-3 bg-slate-800/80 border border-slate-700/60 rounded-2xl px-6 py-4 shadow-xl backdrop-blur-md">
          <Loader2 className="h-6 w-6 text-clinic-600 animate-spin" />
          <span className="text-sm font-medium text-slate-200">Establishing Clinic Session...</span>
        </div>
      </div>
    );
  }

  const RootRedirect = () => {
    const { user, loading, activeBranch } = useBranchContext();

    if (loading) {
      return (
        <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
          <div className="flex items-center gap-3 bg-slate-800/80 border border-slate-700/60 rounded-2xl px-6 py-4 shadow-xl backdrop-blur-md">
            <Loader2 className="h-6 w-6 text-clinic-600 animate-spin" />
            <span className="text-sm font-medium text-slate-200">Loading Application...</span>
          </div>
        </div>
      );
    }

    if (!user) {
      return <Navigate to="/login" replace />;
    }

    return <Navigate to={getRoleDefaultRoute(user, activeBranch)} replace />;
  };

  return (
    <div>
      <Routes>
        {/* Smart Root Landing Redirect */}
        <Route path="/" element={<RootRedirect />} />

        {/* Public authentication route */}
        <Route path="/login" element={<LoginPage />} />

        {/* 👑 Central Platform Super Admin Routes */}
        <Route
          path="/platform"
          element={
            <PlatformRoute>
              <PlatformLayout>
                <PlatformDashboardPage />
              </PlatformLayout>
            </PlatformRoute>
          }
        />
        <Route
          path="/platform/tenants"
          element={
            <PlatformRoute>
              <PlatformLayout>
                <PlatformTenantsListPage />
              </PlatformLayout>
            </PlatformRoute>
          }
        />
        <Route
          path="/platform/tenants/:id"
          element={
            <PlatformRoute>
              <PlatformLayout>
                <PlatformTenantDetailsPage />
              </PlatformLayout>
            </PlatformRoute>
          }
        />

        {/* Receptionist Dashboard - Protected */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute allowedRoles={['receptionist', 'tenant_admin', 'clinic_owner']}>
              <DashboardLayout>
                <ReceptionistDashboard />
              </DashboardLayout>
            </ProtectedRoute>
          }
        />

        {/* Doctor Dashboard / Clinical Workspace - Protected */}
        <Route
          path="/doctor"
          element={
            <ProtectedRoute allowedRoles={['doctor', 'tenant_admin', 'clinic_owner']}>
              <DashboardLayout>
                <DoctorDashboard />
              </DashboardLayout>
            </ProtectedRoute>
          }
        />

        {/* Patients Directory & Medical Profiles - Protected */}
        <Route
          path="/patients"
          element={
            <ProtectedRoute allowedRoles={['receptionist', 'doctor', 'tenant_admin', 'clinic_owner']}>
              <DashboardLayout>
                <PatientsPage />
              </DashboardLayout>
            </ProtectedRoute>
          }
        />

        {/* Clinic Settings (Services, Prescription Engine) - Protected */}
        <Route
          path="/settings"
          element={
            <ProtectedRoute allowedRoles={['doctor', 'clinic_owner', 'tenant_admin']}>
              <DashboardLayout>
                <ClinicSettingsLayout />
              </DashboardLayout>
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="prescription" replace />} />
          <Route path="prescription" element={<PrescriptionSettingsPage />} />
          <Route path="vitals" element={<VitalsSettingsPage />} />
          <Route path="services" element={<ClinicServicesPage />} />
        </Route>

        {/* Standalone TV display */}
        <Route path="/waiting-room" element={<WaitingRoomDisplay />} />
      </Routes>
    </div>
  );
}

export default AppRoutes;
