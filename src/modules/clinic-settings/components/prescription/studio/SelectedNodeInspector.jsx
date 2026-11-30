import React from 'react';
import { useTranslation } from 'react-i18next';
import {
  Eye,
  EyeOff,
  Check,
  AlignHorizontalJustifyStart,
  AlignVerticalJustifyStart,
  Table,
  Grid,
  Square,
  PaintBucket,
} from 'lucide-react';
import { getNodeMetadata } from './canvasNodeDefinitions';
import { TYPOGRAPHY_STEPS, normalizeFontSizeKey } from '../../../constants/prescriptionConstants';
import { isRefractionSplitMode } from '../../../../clinical/utils/prescriptionRendererHelpers';

export default function SelectedNodeInspector({
  selectedNodeId,
  selectedNode,
  pageLayout = null,
  templateSettings = {},
  onDeselect,
  onUpdateNode,
  onSetRefractionMode,
  onSetVitalsDirection,
  vitalsConfig = null,
}) {
  const { t } = useTranslation('settings');
  const meta = selectedNodeId ? getNodeMetadata(selectedNodeId, vitalsConfig) : null;
  const displayTitle = meta ? (meta.titleKey ? t(meta.titleKey, meta.titleParams) : meta.title) : '';

  const currentFontSizeKey = normalizeFontSizeKey(selectedNode?.font_size || meta?.defaultFontSize || 'md');
  const currentStepIdx = Math.max(
    0,
    TYPOGRAPHY_STEPS.findIndex((s) => s.key === currentFontSizeKey)
  );
  const currentStep = TYPOGRAPHY_STEPS[currentStepIdx] || TYPOGRAPHY_STEPS[2];

  const handleTypographySlider = (e) => {
    const idx = Number(e.target.value);
    const chosen = TYPOGRAPHY_STEPS[idx];
    if (chosen) {
      onUpdateNode(selectedNodeId, { font_size: chosen.key });
    }
  };

  const showBg = typeof selectedNode?.show_background === 'boolean'
    ? selectedNode.show_background
    : Boolean(templateSettings?.show_element_backgrounds);
  const refrIsSplit = isRefractionSplitMode(pageLayout);
  const effectiveVitalsDirection = selectedNode?.vitals_direction || templateSettings?.vitals_direction || 'horizontal';
  const isRefractionNode = selectedNodeId === 'refraction_block' || String(selectedNodeId || '').startsWith('refr_');

  return (
    <div className="space-y-3 pb-4 border-b border-slate-100 text-start">
      <div className="flex items-center justify-between">
        <span className="text-[10px] font-black uppercase text-slate-400">
          {t('prescription.studio.inspector_title')}
        </span>
        {selectedNodeId && (
          <button
            type="button"
            onClick={onDeselect}
            className="text-[11px] font-semibold text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
          >
            {t('prescription.studio.deselect')}
          </button>
        )}
      </div>

      {selectedNode ? (
        <div className="space-y-3.5 bg-slate-50/80 p-3.5 rounded-2xl border border-slate-200/80">
          <div className="flex items-center justify-between gap-2">
            <span className="font-bold text-xs text-slate-900 truncate">{displayTitle}</span>
            <span className="text-[9px] font-mono text-slate-500 bg-white px-2 py-0.5 rounded border border-slate-200 shrink-0">
              {selectedNodeId}
            </span>
          </div>

          {/* Visibility, Label, Border, Background, and Unit Toggles */}
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => onUpdateNode(selectedNodeId, { is_visible: selectedNode.is_visible === false })}
              className={`flex items-center justify-center gap-1.5 px-2 py-1.5 rounded-xl text-xs font-bold transition-all border cursor-pointer ${
                selectedNode.is_visible !== false
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200 shadow-2xs'
                  : 'bg-slate-100 text-slate-500 border-slate-200'
              }`}
              title={t('prescription.studio.toggle_visibility_title')}
            >
              {selectedNode.is_visible !== false ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
              <span>{selectedNode.is_visible !== false ? t('prescription.studio.visible') : t('prescription.studio.hidden')}</span>
            </button>

            <button
              type="button"
              onClick={() => onUpdateNode(selectedNodeId, { show_label: selectedNode.show_label === false })}
              className={`flex items-center justify-center gap-1.5 px-2 py-1.5 rounded-xl text-xs font-bold transition-all border cursor-pointer ${
                selectedNode.show_label !== false
                  ? 'bg-blue-50 text-blue-700 border-blue-200 shadow-2xs'
                  : 'bg-slate-100 text-slate-500 border-slate-200'
              }`}
              title={t('prescription.studio.toggle_label_title')}
            >
              <Check className={`h-3.5 w-3.5 ${selectedNode.show_label !== false ? 'opacity-100' : 'opacity-0'}`} />
              <span>{t('prescription.studio.label')}</span>
            </button>

            <button
              type="button"
              onClick={() => onUpdateNode(selectedNodeId, { show_border: selectedNode.show_border === false })}
              className={`flex items-center justify-center gap-1.5 px-2 py-1.5 rounded-xl text-xs font-bold transition-all border cursor-pointer ${
                selectedNode.show_border !== false
                  ? 'bg-indigo-50 text-indigo-700 border-indigo-200 shadow-2xs'
                  : 'bg-slate-100 text-slate-500 border-slate-200'
              }`}
              title={t('prescription.studio.toggle_border_title')}
            >
              <Square className={`h-3.5 w-3.5 ${selectedNode.show_border !== false ? 'opacity-100' : 'opacity-40'}`} />
              <span>{selectedNode.show_border !== false ? t('prescription.studio.border_on') : t('prescription.studio.border_off')}</span>
            </button>

            <button
              type="button"
              onClick={() => onUpdateNode(selectedNodeId, { show_background: !showBg })}
              className={`flex items-center justify-center gap-1.5 px-2 py-1.5 rounded-xl text-xs font-bold transition-all border cursor-pointer ${
                showBg
                  ? 'bg-amber-50 text-amber-800 border-amber-200 shadow-2xs'
                  : 'bg-white text-slate-600 border-slate-200'
              }`}
              title={t('prescription.studio.toggle_bg_title')}
            >
              <PaintBucket className="h-3.5 w-3.5 shrink-0" />
              <span>{showBg ? t('prescription.studio.bg_white') : t('prescription.studio.bg_transparent')}</span>
            </button>

            {meta?.hasShowUnit && (
              <button
                type="button"
                onClick={() => onUpdateNode(selectedNodeId, { show_unit: selectedNode.show_unit === false })}
                className={`col-span-2 flex items-center justify-center gap-1.5 px-2 py-1.5 rounded-xl text-xs font-bold transition-all border cursor-pointer ${
                  selectedNode.show_unit !== false
                    ? 'bg-teal-50 text-teal-700 border-teal-200 shadow-2xs'
                    : 'bg-slate-100 text-slate-500 border-slate-200'
                }`}
                title={t('prescription.studio.toggle_unit_title')}
              >
                <Check className={`h-3.5 w-3.5 ${selectedNode.show_unit !== false ? 'opacity-100' : 'opacity-0'}`} />
                <span>{t('prescription.studio.unit')}</span>
              </button>
            )}
          </div>

          {/* Special Control: Vitals Block Direction */}
          {selectedNodeId === 'vitals_block' && (
            <div className="pt-1">
              <label className="text-[10px] font-bold text-slate-500 block mb-1">
                {t('prescription.studio.vitals_orientation')}
              </label>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => (onSetVitalsDirection ? onSetVitalsDirection('horizontal') : onUpdateNode(selectedNodeId, { vitals_direction: 'horizontal' }))}
                  className={`py-1 px-2 rounded-lg text-[11px] font-bold flex items-center justify-center gap-1.5 border transition-all cursor-pointer ${
                    effectiveVitalsDirection === 'horizontal'
                      ? 'bg-blue-600 text-white border-blue-600 shadow-2xs'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <AlignHorizontalJustifyStart className="h-3 w-3" />
                  <span>{t('prescription.studio.horizontal')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => (onSetVitalsDirection ? onSetVitalsDirection('vertical') : onUpdateNode(selectedNodeId, { vitals_direction: 'vertical' }))}
                  className={`py-1 px-2 rounded-lg text-[11px] font-bold flex items-center justify-center gap-1.5 border transition-all cursor-pointer ${
                    effectiveVitalsDirection === 'vertical'
                      ? 'bg-blue-600 text-white border-blue-600 shadow-2xs'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <AlignVerticalJustifyStart className="h-3 w-3" />
                  <span>{t('prescription.studio.vertical')}</span>
                </button>
              </div>
            </div>
          )}

          {/* Special Control: Refraction Block Display Mode */}
          {isRefractionNode && (
            <div className="pt-1">
              <label className="text-[10px] font-bold text-slate-500 block mb-1">
                {t('prescription.studio.refraction_mode')}
              </label>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => onSetRefractionMode?.('table')}
                  className={`py-1 px-2 rounded-lg text-[11px] font-bold flex items-center justify-center gap-1.5 border transition-all cursor-pointer ${
                    !refrIsSplit
                      ? 'bg-blue-600 text-white border-blue-600 shadow-2xs'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <Table className="h-3 w-3" />
                  <span>{t('prescription.studio.refraction_table')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onSetRefractionMode?.('split')}
                  className={`py-1 px-2 rounded-lg text-[11px] font-bold flex items-center justify-center gap-1.5 border transition-all cursor-pointer ${
                    refrIsSplit
                      ? 'bg-blue-600 text-white border-blue-600 shadow-2xs'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <Grid className="h-3 w-3" />
                  <span>{t('prescription.studio.refraction_split')}</span>
                </button>
              </div>
            </div>
          )}

          {/* Continuous Range Typography Slider */}
          {meta?.hasFontSize && (
            <div className="pt-1">
              <div className="flex items-center justify-between text-[10px] font-bold text-slate-500 mb-1">
                <span>{t('prescription.studio.typography_scale')}</span>
                <span className="text-blue-700 font-mono font-bold">
                  {currentStep.labelKey ? t(currentStep.labelKey) : currentStep.label}
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={TYPOGRAPHY_STEPS.length - 1}
                step={1}
                value={currentStepIdx}
                onChange={handleTypographySlider}
                className="w-full accent-blue-600 cursor-pointer h-1.5 bg-slate-200 rounded-lg"
              />
              <div className="flex justify-between text-[8px] font-mono text-slate-400 mt-1 px-0.5" dir="ltr">
                {TYPOGRAPHY_STEPS.map((s) => (
                  <span
                    key={s.key}
                    className={s.key === currentStep.key ? 'text-blue-600 font-bold' : ''}
                  >
                    {s.key.toUpperCase()}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Position & Size Inputs */}
          <div className="grid grid-cols-2 gap-2 text-xs pt-1">
            <div>
              <label className="text-[10px] font-bold text-slate-500 block mb-0.5">{t('prescription.studio.x_pct')}</label>
              <input
                type="number"
                dir="ltr"
                min={0}
                max={95}
                step={0.5}
                value={selectedNode.x_pct}
                onChange={(e) => onUpdateNode(selectedNodeId, { x_pct: Number(e.target.value) })}
                className="w-full bg-white border border-slate-200 rounded-lg px-2 py-1 text-center font-mono font-bold text-xs"
              />
            </div>
            <div>
              <label className="text-[10px] font-bold text-slate-500 block mb-0.5">{t('prescription.studio.y_pct')}</label>
              <input
                type="number"
                dir="ltr"
                min={0}
                max={95}
                step={0.5}
                value={selectedNode.y_pct}
                onChange={(e) => onUpdateNode(selectedNodeId, { y_pct: Number(e.target.value) })}
                className="w-full bg-white border border-slate-200 rounded-lg px-2 py-1 text-center font-mono font-bold text-xs"
              />
            </div>
            <div>
              <label className="text-[10px] font-bold text-slate-500 block mb-0.5">{t('prescription.studio.width_pct')}</label>
              <input
                type="number"
                dir="ltr"
                min={4}
                max={100}
                step={0.5}
                value={selectedNode.width_pct}
                onChange={(e) => onUpdateNode(selectedNodeId, { width_pct: Number(e.target.value) })}
                className="w-full bg-white border border-slate-200 rounded-lg px-2 py-1 text-center font-mono font-bold text-xs"
              />
            </div>
            <div>
              <label className="text-[10px] font-bold text-slate-500 block mb-0.5">{t('prescription.studio.height_pct')}</label>
              <input
                type="number"
                dir="ltr"
                min={2}
                max={100}
                step={0.5}
                value={selectedNode.height_pct}
                onChange={(e) => onUpdateNode(selectedNodeId, { height_pct: Number(e.target.value) })}
                className="w-full bg-white border border-slate-200 rounded-lg px-2 py-1 text-center font-mono font-bold text-xs"
              />
            </div>
          </div>
        </div>
      ) : (
        <div className="p-4 bg-slate-50 rounded-2xl border border-dashed border-slate-200 text-center text-xs text-slate-400">
          {t('prescription.studio.empty_inspector')}
        </div>
      )}
    </div>
  );
}
