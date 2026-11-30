import React, { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Settings, UserCircle2, Stethoscope, Receipt, Activity, FileText } from 'lucide-react';
import { useBranchContext } from '../../../context/BranchContext';
import { getUserRoles } from '../../../utils/roleUtils';
import usePrescriptionTemplate from '../hooks/usePrescriptionTemplate';

const PAGE_HEADER_META = {
  '/settings/prescription': {
    titleKey: 'settings:layout.prescription_title',
    descKey: 'settings:layout.prescription_desc',
    icon: FileText,
  },
  '/settings/vitals': {
    titleKey: 'settings:layout.vitals_title',
    descKey: 'settings:layout.vitals_desc',
    icon: Activity,
  },
  '/settings/services': {
    titleKey: 'settings:layout.services_title',
    descKey: 'settings:layout.services_desc',
    icon: Receipt,
  },
};

export default function ClinicSettingsLayout() {
  const { t } = useTranslation(['settings', 'common']);
  const { activeBranch, user } = useBranchContext();
  const location = useLocation();

  const userRoles = getUserRoles(user);
  const isOwnerOrAdmin = userRoles.includes('clinic_owner') || userRoles.includes('tenant_admin');
  const isDoctorOnly = userRoles.includes('doctor') && !isOwnerOrAdmin;

  const [selectedDoctorId, setSelectedDoctorId] = useState(
    isDoctorOnly ? user?.id : null
  );

  const { settings } = usePrescriptionTemplate(activeBranch?.id, selectedDoctorId);
  const branchDoctors = settings?.branch_doctors || [];

  const headerMeta = PAGE_HEADER_META[location.pathname] || {
    titleKey: 'settings:layout.default_title',
    descKey: 'settings:layout.default_desc',
    icon: Settings,
  };
  const HeaderIcon = headerMeta.icon;

  return (
    <div className="space-y-6">
      {/* Settings Master Header */}
      <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col lg:flex-row items-start lg:items-center justify-between gap-3 sm:gap-4">
        <div>
          <h1 className="text-base sm:text-lg font-bold text-slate-900 m-0 flex items-center gap-2">
            <HeaderIcon className="h-5 w-5 text-clinic-600 shrink-0" />
            <span>{t(headerMeta.titleKey)}</span>
          </h1>
          <p className="text-xs text-slate-500 mt-0.5 m-0">
            {t(headerMeta.descKey)}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 w-full lg:w-auto">
          {/* Doctor Switcher for Clinic Owner */}
          {isOwnerOrAdmin ? (
            <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-xl text-xs w-full sm:w-auto">
              <UserCircle2 className="h-4 w-4 text-clinic-600 shrink-0" />
              <label htmlFor="doctor-settings-select" className="text-slate-500 font-medium whitespace-nowrap shrink-0">
                {t('settings:layout.scope_label')}
              </label>
              <select
                id="doctor-settings-select"
                value={selectedDoctorId || ''}
                onChange={(e) => setSelectedDoctorId(e.target.value ? Number(e.target.value) : null)}
                className="bg-transparent border-none text-xs font-bold text-slate-800 focus:outline-hidden cursor-pointer w-full sm:max-w-[240px] truncate"
              >
                <option value="">{t('settings:layout.branch_default')}</option>
                {branchDoctors.map((doc) => (
                  <option key={doc.id} value={doc.id}>
                    {t('settings:layout.doctor_settings', { name: doc.name })}
                  </option>
                ))}
              </select>
            </div>
          ) : (
            <div className="flex items-center gap-2 bg-clinic-50 border border-clinic-200 px-3 py-1.5 rounded-xl text-xs text-clinic-800">
              <Stethoscope className="h-4 w-4 text-clinic-600 shrink-0" />
              <span>{t('settings:layout.doctor_settings', { name: user?.name || '' })}</span>
            </div>
          )}
        </div>
      </div>

      {/* Sub-page Outlet */}
      <div>
        <Outlet context={{ selectedDoctorId, setSelectedDoctorId, branchDoctors }} />
      </div>
    </div>
  );
}
