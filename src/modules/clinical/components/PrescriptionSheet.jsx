import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { useReactToPrint } from 'react-to-print';
import { Pill, Printer, Plus, Trash2, FileCheck, Calendar, Eye, X, History, Star } from 'lucide-react';
import Button from '../../../components/ui/Button';
import { Card, CardHeader, CardTitle, CardContent } from '../../../components/ui/Card';
import PrescriptionPrintWrapper from './PrescriptionPrintWrapper';
import CompleteExaminationModal from './CompleteExaminationModal';
import usePrescriptionTemplate from '../../clinic-settings/hooks/usePrescriptionTemplate';
import { DEFAULT_PRESCRIPTION_SETTINGS, getPrintPageStyle } from '../../clinic-settings/constants/prescriptionConstants';
import {
  DrugSearchCombobox,
  QuickDosageChips,
  DoctorDrugsModal,
} from '../../medications';

/**
 * PrescriptionSheet — Digital Rx prescription editor with live add/remove medications,
 * general advice, follow-up presets, Complete Examination action,
 * and seamless react-to-print integration with specialty templates.
 */
export default function PrescriptionSheet({
  branchName,
  clinicName,
  branchId,
  doctorId = null,
  medications = [],
  onAddMedication,
  onUpdateMedication,
  onRemoveMedication,
  generalAdvice = '',
  onGeneralAdviceChange,
  onUpdateAdvice,
  followUpDate = '',
  onFollowUpDateChange,
  onUpdateFollowUpDate,
  isPrescriptionSaved,
  isSubmitting,
  isSaving,
  onCompleteExamination,
  activePatient,
  doctorName = 'د. الطبيب المعالج',
  vitals = {},
  diagnoses = [],
  encounter = {},
  vitalsConfig = null,
  onOpenHistory,
}) {
  const { t } = useTranslation(['clinical', 'common']);
  const { settings: templateSettings } = usePrescriptionTemplate(branchId, doctorId);
  const [fontSizeOverride, setFontSizeOverride] = useState(null);

  // Resolve active settings from TanStack Query cache with fallback to DEFAULT_PRESCRIPTION_SETTINGS
  const settings = {
    ...DEFAULT_PRESCRIPTION_SETTINGS,
    ...(templateSettings || {}),
    ...(fontSizeOverride ? { font_size: fontSizeOverride } : {}),
  };

  const effectiveVitalsConfig = vitalsConfig || settings?.vitals_config;

  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [isCompleteModalOpen, setIsCompleteModalOpen] = useState(false);
  const [isCatalogModalOpen, setIsCatalogModalOpen] = useState(false);

  // Hidden print reference for react-to-print
  const printComponentRef = useRef(null);
  const hasAutoPrintedRef = useRef(false);

  const effectiveBranchName = branchName || clinicName || settings?.clinic_name || 'Clinic';
  const effectiveDoctorName = doctorName || settings?.doctor_name || 'Dr.';
  const effectiveIsSubmitting = Boolean(isSubmitting || isSaving);

  // Strict physical print style generator
  const paperSize = settings.paper_size || 'A4';
  const pageStyle = useMemo(() => getPrintPageStyle(paperSize), [paperSize]);
  const isPrintingRef = useRef(false);

  const handlePrint = useReactToPrint({
    onBeforePrint: async () => { isPrintingRef.current = true; },
    onAfterPrint: () => { isPrintingRef.current = false; },
    onPrintError: () => { isPrintingRef.current = false; },
    contentRef: printComponentRef,
    pageStyle,
    documentTitle: `Prescription_${activePatient?.name || 'Patient'}`,
  });

  const safeHandlePrint = useCallback(() => {
    if (isPrintingRef.current) return;
    try {
      handlePrint();
    } catch (_e) {
      isPrintingRef.current = false;
    }
  }, [handlePrint]);

  // Support auto_print: trigger print dialog automatically when examination is saved
  useEffect(() => {
    if (isPrescriptionSaved && settings?.auto_print && !hasAutoPrintedRef.current) {
      hasAutoPrintedRef.current = true;
      const timer = setTimeout(() => {
        safeHandlePrint();
      }, 400);
      return () => clearTimeout(timer);
    } else if (!isPrescriptionSaved) {
      hasAutoPrintedRef.current = false;
    }
  }, [isPrescriptionSaved, settings?.auto_print, safeHandlePrint]);

  const handleAdviceChange = (value) => {
    if (typeof onGeneralAdviceChange === 'function') {
      onGeneralAdviceChange(value);
    } else if (typeof onUpdateAdvice === 'function') {
      onUpdateAdvice(value);
    }
  };

  const handleFollowUpChange = (value) => {
    if (typeof onFollowUpDateChange === 'function') {
      onFollowUpDateChange(value);
    } else if (typeof onUpdateFollowUpDate === 'function') {
      onUpdateFollowUpDate(value);
    }
  };

  const handleQuickFollowUp = (days) => {
    if (days === 0) {
      handleFollowUpChange('');
      return;
    }
    const d = new Date();
    d.setDate(d.getDate() + days);
    const dateStr = d.toISOString().split('T')[0];
    handleFollowUpChange(dateStr);
  };

  const handleSaveAndPrint = () => {
    setIsCompleteModalOpen(false);
    safeHandlePrint();
    if (typeof onCompleteExamination === 'function') {
      onCompleteExamination();
    }
  };

  const handleSaveOnly = () => {
    setIsCompleteModalOpen(false);
    if (typeof onCompleteExamination === 'function') {
      onCompleteExamination();
    }
  };

  return (
    <Card className="border-slate-200 shadow-sm bg-white rounded-2xl overflow-hidden">
      <CardHeader className="p-5 border-b border-slate-100 bg-slate-50/50 flex flex-col sm:flex-row items-center justify-between gap-3">
        <CardTitle className="text-base font-bold text-slate-900 flex items-center gap-2 m-0">
          <Pill className="h-5 w-5 text-clinic-600" /> Digital Prescription Sheet (Rx)
        </CardTitle>

        <div className="flex items-center gap-2 w-full sm:w-auto flex-wrap">
          {/* Quick Medication Font Size Selector */}
          <div className="flex items-center gap-1 bg-white border border-slate-200 rounded-xl p-1 text-xs" title="حجم خط الأدوية في الروشتة المطبوعة">
            <span className="text-[11px] font-bold text-slate-500 px-1 select-none">حجم الخط:</span>
            {[
              { id: 'sm', label: 'صغير' },
              { id: 'md', label: 'متوسط' },
              { id: 'lg', label: 'كبير' },
            ].map((sz) => (
              <button
                key={sz.id}
                type="button"
                onClick={() => setFontSizeOverride(sz.id)}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  (settings?.font_size || 'md') === sz.id
                    ? 'bg-clinic-600 text-white shadow-xs'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                {sz.label}
              </button>
            ))}
          </div>

          {/* Visual On-screen Preview */}
          <Button
            variant="outline"
            size="sm"
            onClick={() => setIsPreviewOpen(true)}
            className="gap-1.5"
            title={t('clinical:prescription.preview')}
          >
            <Eye className="h-4 w-4" /> {t('clinical:prescription.preview')}
          </Button>

          {/* Real React-To-Print Trigger */}
          <Button
            variant="default"
            size="sm"
            onClick={safeHandlePrint}
            className="gap-1.5 bg-clinic-600 hover:bg-clinic-700 text-white"
          >
            <Printer className="h-4 w-4" /> {t('common:actions.print')}
          </Button>
        </div>
      </CardHeader>

      <CardContent className="p-6 space-y-6">
        {/* On-screen Prescription Interactive Form */}
        <div
          id="printable-rx-sheet"
          className="bg-white border-2 border-slate-200 rounded-2xl p-6 sm:p-8 space-y-6"
        >
          {/* Rx header */}
          <div className="border-b-2 border-clinic-600 pb-4 flex justify-between items-center">
            <div>
              <h2 className="text-xl font-extrabold text-clinic-800 m-0">
                {effectiveBranchName}
              </h2>
              <p className="text-xs text-slate-500 font-semibold mt-0.5 m-0">
                Official Medical Prescription — {effectiveDoctorName}
              </p>
            </div>
            <div className="text-right text-3xl font-black text-clinic-600">
              Rx
            </div>
          </div>

          {/* Active Patient Summary Strip if available */}
          {activePatient && (
            <div className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-xs flex items-center justify-between gap-4 flex-wrap text-slate-700">
              <div>
                <span className="text-slate-400 font-medium ml-1">Patient:</span>
                <strong className="text-slate-900 font-bold">{activePatient.name || activePatient.full_name}</strong>
              </div>
              <div>
                <span className="text-slate-400 font-medium ml-1">Age / Gender:</span>
                <span className="font-semibold">{activePatient.age || '—'} / {activePatient.gender === 'female' ? 'Female' : 'Male'}</span>
              </div>
              <div>
                <span className="text-slate-400 font-medium ml-1">Date:</span>
                <span className="font-mono font-semibold">{new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}</span>
              </div>
            </div>
          )}

          {/* Medications */}
          <div className="space-y-4">
            <div className="flex justify-between items-center flex-wrap gap-2">
              <h3 className="text-xs font-bold uppercase text-slate-700 m-0">
                {t('clinical:prescription.medications')}
              </h3>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setIsCatalogModalOpen(true)}
                  className="no-print text-xs gap-1.5 text-amber-800 bg-amber-50/80 hover:bg-amber-100 border-amber-200 cursor-pointer font-bold"
                  title={t('clinical:prescription.catalog_modal')}
                >
                  <Star className="h-3.5 w-3.5 text-amber-500 fill-amber-400" />
                  <span>{t('clinical:prescription.catalog_modal')}</span>
                </Button>

                {typeof onOpenHistory === 'function' && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={onOpenHistory}
                    className="no-print text-xs gap-1.5 text-clinic-700 bg-clinic-50/80 hover:bg-clinic-100 border-clinic-200 cursor-pointer font-bold"
                    title={t('clinical:prescription.history_title')}
                  >
                    <History className="h-3.5 w-3.5 text-clinic-600" />
                    <span>{t('clinical:prescription.copy_all_meds')}</span>
                  </Button>
                )}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={onAddMedication}
                  className="no-print text-xs gap-1"
                >
                  <Plus className="h-3.5 w-3.5" /> {t('clinical:prescription.add_medication')}
                </Button>
              </div>
            </div>

            {medications.length === 0 && (
              <p className="text-xs text-slate-400 italic py-2 m-0">
                No medications added yet. Click &quot;Add Medication&quot; to begin writing the prescription.
              </p>
            )}

            {medications.map((med, index) => {
              const dosageInputRef = React.createRef();

              return (
                <div
                  key={med.id}
                  className="bg-slate-50/70 border border-slate-200/90 rounded-xl p-3.5 space-y-2.5 transition-all hover:border-slate-300 hover:bg-white"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono font-bold text-xs text-slate-500 bg-white px-2 py-0.5 rounded border border-slate-200">
                      #{index + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() => onRemoveMedication(med.id)}
                      className="no-print text-slate-400 hover:text-red-600 transition-colors p-1 cursor-pointer"
                      title="حذف هذا الصنف من الروشتة"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-start">
                    {/* Field 1: Combobox Drug Name (5 cols) */}
                    <div className="lg:col-span-5">
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">
                        اسم الدواء (Drug Name) *
                      </label>
                      <DrugSearchCombobox
                        value={med.name || med.drug_name || ''}
                        onChange={(val) => onUpdateMedication(med.id, 'name', val)}
                        onSelectDrug={(drug) => {
                          const trade = drug.trade_name || drug.trade_name_en || '';
                          onUpdateMedication(med.id, 'name', trade);
                          if (drug.form) onUpdateMedication(med.id, 'form', drug.form);
                          if (drug.active_ingredient) onUpdateMedication(med.id, 'active_ingredient', drug.active_ingredient);
                          if (drug.default_dosage) {
                            onUpdateMedication(med.id, 'dosage', drug.default_dosage);
                          }
                        }}
                        dosageInputRef={dosageInputRef}
                        placeholder="ابحث باسم الدواء..."
                      />
                    </div>

                    {/* Field 2: Unified Dosage & Instructions (7 cols) */}
                    <div className="lg:col-span-7 space-y-1.5" dir="rtl">
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">
                        الجرعة والتعليمات (Dosage & Instructions) *
                      </label>
                      <input
                        ref={dosageInputRef}
                        type="text"
                        className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-clinic-500 text-slate-900 font-medium placeholder:text-slate-400"
                        value={med.dosage || ''}
                        onChange={(e) => onUpdateMedication(med.id, 'dosage', e.target.value)}
                        placeholder="اكتب الجرعة مباشرة (مثال: قرص مرتين يومياً بعد الأكل) أو اختر من المقترحات أدناه"
                      />

                      {/* Quick Dosage Chips for this drug */}
                      <QuickDosageChips
                        selectedDrug={med}
                        currentDosage={med.dosage || ''}
                        onSelectDosage={(chip) => onUpdateMedication(med.id, 'dosage', chip)}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* General Advice */}
          <div className="pt-4 border-t space-y-2">
            <label className="block text-xs font-bold uppercase text-slate-700 m-0">
              General Advice & Instructions (التعليمات الطبية)
            </label>
            <textarea
              rows={2}
              value={generalAdvice}
              onChange={(e) => handleAdviceChange(e.target.value)}
              className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-clinic-500 no-print"
              placeholder="e.g. Rest, drink warm fluids, avoid heavy exertion, take with food..."
              dir="rtl"
            />
          </div>

          {/* Follow-up date with quick presets */}
          <div className="pt-4 border-t space-y-2.5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <label className="text-xs font-bold uppercase text-slate-700 m-0 flex items-center gap-1.5">
                <Calendar className="h-4 w-4 text-clinic-600 shrink-0" />
                <span>Follow-up Date (موعد الاستشارة القادمة)</span>
              </label>

              {/* Quick preset buttons */}
              <div className="flex items-center gap-1.5 no-print flex-wrap">
                <button
                  type="button"
                  onClick={() => handleQuickFollowUp(7)}
                  className="px-2.5 py-1 text-[11px] font-semibold bg-clinic-50 text-clinic-700 border border-clinic-200 rounded-md hover:bg-clinic-100 transition-colors cursor-pointer"
                >
                  In 1 Week (7 Days)
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickFollowUp(14)}
                  className="px-2.5 py-1 text-[11px] font-semibold bg-clinic-50 text-clinic-700 border border-clinic-200 rounded-md hover:bg-clinic-100 transition-colors cursor-pointer"
                >
                  In 2 Weeks (14 Days)
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickFollowUp(30)}
                  className="px-2.5 py-1 text-[11px] font-semibold bg-clinic-50 text-clinic-700 border border-clinic-200 rounded-md hover:bg-clinic-100 transition-colors cursor-pointer"
                >
                  In 1 Month (30 Days)
                </button>
                {followUpDate && (
                  <button
                    type="button"
                    onClick={() => handleQuickFollowUp(0)}
                    className="px-2 py-1 text-[11px] font-semibold bg-red-50 text-red-700 border border-red-200 rounded-md hover:bg-red-100 transition-colors cursor-pointer"
                  >
                    Clear Follow-up
                  </button>
                )}
              </div>
            </div>

            <div className="flex items-center gap-3">
              <input
                type="date"
                value={followUpDate || ''}
                onChange={(e) => handleFollowUpChange(e.target.value)}
                className="px-3.5 py-2 text-xs border border-slate-200 rounded-xl bg-slate-50 font-bold text-slate-800 focus:ring-2 focus:ring-clinic-500 cursor-pointer"
              />
              {followUpDate && (
                <span className="text-xs text-emerald-700 font-bold bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-lg">
                  Follow-up: {new Date(followUpDate).toLocaleDateString('en-US', { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' })}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Complete Examination CTA */}
        <div className="flex justify-end pt-4 border-t no-print">
          <Button
            variant="default"
            size="md"
            onClick={() => {
              if (!isPrescriptionSaved) {
                setIsCompleteModalOpen(true);
              }
            }}
            isLoading={effectiveIsSubmitting}
            loadingText={t('clinical:prescription.completing')}
            disabled={isPrescriptionSaved}
            leftIcon={<FileCheck className="h-4 w-4" />}
            className={`px-6 ${
              isPrescriptionSaved
                ? 'bg-emerald-500 cursor-default'
                : 'bg-emerald-600 hover:bg-emerald-700'
            }`}
          >
            <span>{isPrescriptionSaved ? `${t('common:status.completed')} ✓` : t('clinical:prescription.complete_exam')}</span>
          </Button>
        </div>
      </CardContent>

      {/* OFF-SCREEN PRELOADED PRINT TARGET FOR react-to-print (CRITICAL RULE 5: off-screen in DOM, NOT display:none) */}
      <div
        style={{
          position: 'fixed',
          left: '-99999px',
          top: '-99999px',
          width: paperSize === 'A3' ? '297mm' : paperSize === 'A4' ? '210mm' : '148mm',
          height: paperSize === 'A3' ? '420mm' : paperSize === 'A4' ? '297mm' : '210mm',
          opacity: 0,
          pointerEvents: 'none',
        }}
        aria-hidden="true"
      >
        <PrescriptionPrintWrapper
          ref={printComponentRef}
          settings={settings}
          vitalsConfig={effectiveVitalsConfig}
          patient={activePatient}
          doctor={{ name: effectiveDoctorName, title: settings?.doctor_title }}
          branch={{ name: effectiveBranchName }}
          encounter={encounter}
          vitals={vitals}
          diagnoses={diagnoses}
          medications={medications}
          advice={generalAdvice}
          followUpDate={followUpDate}
          isPreview={false}
        />
      </div>

      {/* Visual Prescription Screen Preview Modal */}
      {isPreviewOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in"
          dir="rtl"
        >
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-3xl max-h-[95vh] flex flex-col overflow-hidden animate-in zoom-in-95">
            <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                <Eye className="h-5 w-5 text-clinic-400" />
                <h3 className="font-bold text-sm m-0">معاينة الروشتة المطبوعة ({paperSize}) — مطابقة للطباعة 100%</h3>
              </div>
              <div className="flex items-center gap-3">
                <Button
                  variant="default"
                  size="sm"
                  onClick={() => {
                    setIsPreviewOpen(false);
                    safeHandlePrint();
                  }}
                  className="bg-clinic-600 hover:bg-clinic-500 text-white gap-1.5"
                >
                  <Printer className="h-4 w-4" /> Print Now
                </Button>
                <button
                  type="button"
                  onClick={() => setIsPreviewOpen(false)}
                  className="text-slate-400 hover:text-white p-1 cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* Natural Page Scrolling Container without Clipping */}
            <div className="flex-1 overflow-y-auto p-8 bg-slate-300/80 flex justify-center items-start">
              <PrescriptionPrintWrapper
                settings={settings}
                vitalsConfig={effectiveVitalsConfig}
                patient={activePatient}
                doctor={{ name: effectiveDoctorName, title: settings?.doctor_title }}
                branch={{ name: effectiveBranchName }}
                encounter={encounter}
                vitals={vitals}
                diagnoses={diagnoses}
                medications={medications}
                advice={generalAdvice}
                followUpDate={followUpDate}
                isPreview={true}
              />
            </div>
          </div>
        </div>
      )}

      {/* Complete Examination Choice Modal */}
      <CompleteExaminationModal
        isOpen={isCompleteModalOpen}
        onClose={() => setIsCompleteModalOpen(false)}
        onSaveAndPrint={handleSaveAndPrint}
        onSaveOnly={handleSaveOnly}
        isLoading={effectiveIsSubmitting}
        patientName={activePatient?.name || activePatient?.full_name}
        medicationsCount={medications.length}
      />

      {/* Doctor Personal Prescribing Catalog Modal */}
      <DoctorDrugsModal
        isOpen={isCatalogModalOpen}
        onClose={() => setIsCatalogModalOpen(false)}
      />
    </Card>
  );
}
