import React from 'react';
import { useTranslation } from 'react-i18next';
import { RotateCcw, Magnet, Image as ImageIcon, PaintBucket } from 'lucide-react';
import { isClinicRefractionEnabled } from '../../../../clinical/utils/prescriptionRendererHelpers';

export default function StudioModesControl({
  patientMode,
  vitalsMode,
  vitalsDirection = 'horizontal',
  refractionMode = 'table',
  nodesBackgroundState = 'transparent',
  templateSettings = {},
  onUpdatePageSetting,
  onSetRefractionMode,
  onSetVitalsDirection,
  onSetAllNodesBackground,
  snapGrid = '5mm',
  onSnapGridChange,
  showGuideImage,
  onToggleGuideImage,
  hasGuideImage,
  onResetToDefault,
  vitalsConfig = null,
}) {
  const { t } = useTranslation('settings');
  const showRefractionModeToggle = isClinicRefractionEnabled(vitalsConfig, {
    show_refraction: templateSettings?.show_refraction !== false,
  });

  return (
    <div className="space-y-4 text-start">
      {/* Partition Modes */}
      <div className="space-y-3 pb-4 border-b border-slate-100">
        <span className="text-[10px] font-black uppercase text-slate-400 block">
          {t('prescription.studio.modes_title')}
        </span>

        {/* Patient Info Mode */}
        <div>
          <label className="text-[11px] font-bold text-slate-600 block mb-1">
            {t('prescription.studio.patient_info_mode')}
          </label>
          <div className="grid grid-cols-2 gap-1.5 bg-slate-100 p-1 rounded-xl">
            <button
              type="button"
              onClick={() => onUpdatePageSetting('patient_mode', 'unified')}
              className={`py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                patientMode !== 'split' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              {t('prescription.studio.unified_bar')}
            </button>
            <button
              type="button"
              onClick={() => onUpdatePageSetting('patient_mode', 'split')}
              className={`py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                patientMode === 'split' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              {t('prescription.studio.split_fields')}
            </button>
          </div>
        </div>

        {/* Vitals Mode */}
        <div>
          <label className="text-[11px] font-bold text-slate-600 block mb-1">
            {t('prescription.studio.vitals_mode')}
          </label>
          <div className="grid grid-cols-2 gap-1.5 bg-slate-100 p-1 rounded-xl">
            <button
              type="button"
              onClick={() => onUpdatePageSetting('vitals_mode', 'unified')}
              className={`py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                vitalsMode !== 'split' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              {t('prescription.studio.unified_block')}
            </button>
            <button
              type="button"
              onClick={() => onUpdatePageSetting('vitals_mode', 'split')}
              className={`py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                vitalsMode === 'split' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              {t('prescription.studio.split_items')}
            </button>
          </div>
        </div>

        {/* Vitals Display Orientation (Horizontal vs Vertical) when Unified Block is active */}
        {vitalsMode !== 'split' && (
          <div>
            <label className="text-[11px] font-bold text-slate-600 block mb-1">
              {t('prescription.studio.vitals_orientation')}
            </label>
            <div className="grid grid-cols-2 gap-1.5 bg-slate-100 p-1 rounded-xl">
              <button
                type="button"
                onClick={() => onSetVitalsDirection?.('horizontal')}
                className={`py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                  vitalsDirection !== 'vertical' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                {t('prescription.studio.horizontal')}
              </button>
              <button
                type="button"
                onClick={() => onSetVitalsDirection?.('vertical')}
                className={`py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                  vitalsDirection === 'vertical' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                {t('prescription.studio.vertical')}
              </button>
            </div>
          </div>
        )}

        {/* Eye Refraction Mode (Table vs Split) — only shown when Ophthalmology Refraction is active */}
        {showRefractionModeToggle && (
          <div>
            <label className="text-[11px] font-bold text-slate-600 block mb-1">
              {t('prescription.studio.refraction_mode_global')}
            </label>
            <div className="grid grid-cols-2 gap-1.5 bg-slate-100 p-1 rounded-xl">
              <button
                type="button"
                onClick={() => onSetRefractionMode?.('table')}
                className={`py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                  refractionMode !== 'split' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                {t('prescription.studio.refraction_table')}
              </button>
              <button
                type="button"
                onClick={() => onSetRefractionMode?.('split')}
                className={`py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                  refractionMode === 'split' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                {t('prescription.studio.refraction_split')}
              </button>
            </div>
          </div>
        )}

        {/* Global Elements Background (Transparent vs Solid White) */}
        <div>
          <label className="text-[11px] font-bold text-slate-600 flex items-center gap-1.5 mb-1">
            <PaintBucket className="h-3.5 w-3.5 text-amber-600" />
            <span>{t('prescription.studio.elements_bg_global')}</span>
          </label>
          <div className="grid grid-cols-2 gap-1.5 bg-slate-100 p-1 rounded-xl">
            <button
              type="button"
              onClick={() => onSetAllNodesBackground?.(false)}
              className={`py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                nodesBackgroundState === 'transparent'
                  ? 'bg-white text-slate-900 shadow-2xs'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              {t('prescription.studio.transparent')}
            </button>
            <button
              type="button"
              onClick={() => onSetAllNodesBackground?.(true)}
              className={`py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                nodesBackgroundState === 'white'
                  ? 'bg-white text-slate-900 shadow-2xs'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              {t('prescription.studio.solid_white')}
            </button>
          </div>
        </div>
      </div>

      {/* Magnetic Snap Selector (Off, 5mm, 10mm) */}
      <div className="space-y-1.5 pb-2">
        <label className="text-[11px] font-bold text-slate-600 flex items-center gap-1.5">
          <Magnet className="h-3.5 w-3.5 text-blue-600" />
          <span>{t('prescription.studio.magnetic_snap_grid')}</span>
        </label>
        <div className="grid grid-cols-3 gap-1 bg-slate-100 p-1 rounded-xl">
          {[
            { id: 'off', label: t('prescription.studio.snap_off') },
            { id: '5mm', label: '5mm' },
            { id: '10mm', label: '10mm' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onSnapGridChange?.(item.id)}
              className={`py-1 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                snapGrid === item.id
                  ? 'bg-blue-600 text-white shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Guide Image & Reset Actions */}
      <div className="space-y-2 pt-1">
        {hasGuideImage && (
          <button
            type="button"
            onClick={onToggleGuideImage}
            className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
              showGuideImage ? 'bg-amber-50 border-amber-200 text-amber-800' : 'bg-slate-50 border-slate-200 text-slate-600'
            }`}
          >
            <span className="flex items-center gap-1.5">
              <ImageIcon className="h-4 w-4" />
              <span>{t('prescription.studio.letterhead_guide')}</span>
            </span>
            <span className="text-[10px] font-semibold">
              {showGuideImage ? t('prescription.studio.visible') : t('prescription.studio.hidden')}
            </span>
          </button>
        )}

        <button
          type="button"
          onClick={() => {
            if (window.confirm(t('prescription.studio.reset_confirm'))) {
              onResetToDefault?.();
            }
          }}
          className="w-full flex items-center justify-center gap-1.5 px-3 py-2 bg-slate-100 hover:bg-red-50 hover:text-red-700 rounded-xl text-xs font-bold text-slate-600 transition-colors cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>{t('prescription.studio.reset_factory')}</span>
        </button>
      </div>
    </div>
  );
}
