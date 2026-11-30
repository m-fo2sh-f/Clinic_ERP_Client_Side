import React, { useState, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { PlusCircle, Calendar, UserCheck, Clock, UserPlus } from 'lucide-react';
import Button from '../../../components/ui/Button';
import dayjs from 'dayjs';
import AppointmentModal from '../../appointments/components/AppointmentModal';
import { useBranchContext } from '../../../context/BranchContext';
import { useCreateAppointmentMutation } from '../../appointments/hooks/useAppointments';
import { useWalkInMutation } from '../hooks/useQueue';

export default function QuickActions({ stats = { total: 0, checkedIn: 0, remaining: 0 }, _patients = [] }) {
  const { t } = useTranslation(['queue', 'common']);
  const { selectedBranchId, activeBranch } = useBranchContext();
  const branchId = selectedBranchId || activeBranch?.id;

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isWalkInOpen, setIsWalkInOpen] = useState(false);

  const createAppointmentMutation = useCreateAppointmentMutation();
  const walkInMutation = useWalkInMutation();

  const defaultWalkInValues = useMemo(() => ({
    patientName: '',
    patientPhone: '',
    apptType: 'check_up'
  }), []);

  const defaultAppointmentValues = useMemo(() => ({
    patientName: '',
    patientPhone: '',
    apptType: 'check_up',
    apptTime: dayjs().format('YYYY-MM-DD HH:mm:ss')
  }), [isModalOpen]);

  const onSubmitAppointment = (data, selectedPatientIdFromModal) => {
    const payload = {
      branch_id: branchId,
      doctor_id: data.doctorId || undefined,
      appointment_time: data.apptTime,
      type: data.apptType,
      status: "booking",
    };

    if (selectedPatientIdFromModal) {
      payload.patient_id = selectedPatientIdFromModal;
    } else {
      payload.patient = {
        name: data.patientName || data.patient?.name || '',
        phone: data.patientPhone || data.patient?.phone || '',
        age: data.patientAge || data.patient?.age,
        gender: data.patientGender || data.patient?.gender,
      };
    }

    createAppointmentMutation.mutate(payload, {
      onSuccess: () => {
        setIsModalOpen(false);
      },
      onError: (error) => {
        console.error("Appointment creation error:", error?.response?.data || error);
      }
    });
  };

  const onSubmitWalkIn = (data, selectedPatientIdFromModal) => {
    const payload = {
      branch_id: branchId,
      doctor_id: data.doctorId || undefined,
      type: data.apptType,
    };

    if (selectedPatientIdFromModal) {
      payload.patient_id = selectedPatientIdFromModal;
    } else {
      payload.patient = {
        name: data.patientName || data.patient?.name || '',
        phone: data.patientPhone || data.patient?.phone || '',
        age: data.patientAge || data.patient?.age,
        gender: data.patientGender || data.patient?.gender,
      };
    }

    walkInMutation.mutate(payload, {
      onSuccess: () => {
        setIsWalkInOpen(false);
      },
      onError: (error) => {
        console.error("Walk-In check-in error:", error?.response?.data || error);
      }
    });
  };

  return (
    <div className="space-y-6">
      {/* Action Triggers */}
      <div className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-sm space-y-3">
        <h3 className="text-sm font-semibold text-slate-800 mb-2">
          {t('queue:quick_actions.control_desk')}
        </h3>
        <div className="flex flex-col sm:flex-row xl:flex-col gap-3">
          <Button
            variant="default"
            onClick={() => setIsModalOpen(true)}
            className="w-full flex items-center justify-center gap-2 text-xs py-3 font-semibold transition-all hover:shadow-md cursor-pointer"
          >
            <PlusCircle className="h-4 w-4 shrink-0" />
            <span>{t('queue:quick_actions.new_booking')}</span>
          </Button>

          <Button
            variant="outline"
            onClick={() => setIsWalkInOpen(true)}
            className="w-full flex items-center justify-center gap-2 text-xs py-3 font-semibold border-emerald-300 text-emerald-700 bg-emerald-50/50 hover:bg-emerald-100 transition-all cursor-pointer"
          >
            <UserPlus className="h-4 w-4 shrink-0 text-emerald-600" />
            <span>{t('queue:quick_actions.direct_walkin')}</span>
          </Button>
        </div>
      </div>

      {/* Metrics Widgets */}
      <div className="grid grid-cols-1 sm:grid-cols-3 xl:grid-cols-1 gap-4">
        {/* Total Appts Card */}
        <div className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-sm relative overflow-hidden group hover:border-clinic-300 transition-all">
          <div className="absolute top-0 end-0 p-3 bg-clinic-50 rounded-bs-xl text-clinic-600 transition-colors group-hover:bg-clinic-100">
            <Calendar className="h-5 w-5" />
          </div>
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
            {t('queue:quick_actions.total_bookings')}
          </p>
          <p className="text-3xl font-bold text-slate-900 mt-2">{stats.total}</p>
          <div className="flex items-center gap-1.5 mt-3 text-xs text-slate-550 font-medium">
            <span>{t('queue:quick_actions.total_desc')}</span>
          </div>
        </div>

        {/* Checked-In Card */}
        <div className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-sm relative overflow-hidden group hover:border-emerald-300 transition-all">
          <div className="absolute top-0 end-0 p-3 bg-emerald-50 rounded-bs-xl text-emerald-600 transition-colors group-hover:bg-emerald-100">
            <UserCheck className="h-5 w-5" />
          </div>
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
            {t('queue:quick_actions.physically_checked_in')}
          </p>
          <p className="text-3xl font-bold text-slate-900 mt-2">{stats.checkedIn}</p>
          <div className="flex items-center gap-1.5 mt-3 text-xs text-emerald-600 font-semibold bg-emerald-50 px-2 py-0.5 rounded w-fit">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <span>{t('queue:quick_actions.checked_in_desc')}</span>
          </div>
        </div>

        {/* Remaining Card */}
        <div className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-sm relative overflow-hidden group hover:border-amber-300 transition-all">
          <div className="absolute top-0 end-0 p-3 bg-amber-50 rounded-bs-xl text-amber-600 transition-colors group-hover:bg-amber-100">
            <Clock className="h-5 w-5" />
          </div>
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
            {t('queue:quick_actions.remaining_arrivals')}
          </p>
          <p className="text-3xl font-bold text-slate-900 mt-2">{stats.remaining}</p>
          <div className="flex items-center gap-1.5 mt-3 text-xs text-slate-550 font-medium">
            <span>{t('queue:quick_actions.remaining_desc')}</span>
          </div>
        </div>
      </div>

      {/* Appointment Booking Dialog */}
      <AppointmentModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        mode="create"
        defaultValues={defaultAppointmentValues}
        onSubmit={onSubmitAppointment}
        isLoading={createAppointmentMutation.isPending}
      />

      {/* Direct Walk-In Modal */}
      <AppointmentModal
        isOpen={isWalkInOpen}
        onClose={() => setIsWalkInOpen(false)}
        mode="walk_in"
        defaultValues={defaultWalkInValues}
        onSubmit={onSubmitWalkIn}
        isLoading={walkInMutation.isPending}
      />
    </div>
  );
}
