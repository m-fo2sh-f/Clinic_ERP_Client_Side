import React from 'react';
import { useTranslation } from 'react-i18next';
import { X } from 'lucide-react';
import SharedPrescriptionRenderer from '../../../../clinical/components/SharedPrescriptionRenderer';

export default function StudioPreviewModal({
  isOpen,
  onClose,
  pageLayout,
  paperSize = 'A4',
  templateSettings = {},
  customImageUrl = null,
  vitalsConfig = null,
}) {
  const { t } = useTranslation('settings');
  if (!isOpen) return null;

  const syntheticSettings = {
    ...templateSettings,
    paper_size: paperSize,
    layout_mode: 'freeform_canvas',
    mode: customImageUrl ? 'custom_image' : 'builtin',
    image_url: customImageUrl,
    laser_contrast_opt: templateSettings?.laser_contrast_opt ?? true,
    grayscale_mode: false,
    freeform_layout: {
      [paperSize]: pageLayout,
    },
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 max-w-3xl w-full max-h-[92vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-900 m-0">
              {t('prescription.studio.preview_modal_title', { size: paperSize })}
            </h3>
            <p className="text-xs text-slate-500 m-0 mt-0.5">
              {t('prescription.studio.preview_modal_subtitle')}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Paper Simulation Body — Paper itself remains strictly LTR inside SharedPrescriptionRenderer */}
        <div className="flex-1 overflow-auto p-6 bg-slate-100/80 flex items-center justify-center" dir="ltr">
          <SharedPrescriptionRenderer
            settings={syntheticSettings}
            vitalsConfig={vitalsConfig}
            isPreview={true}
            isStudio={false}
            showSafeMargins={false}
          />
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
          <span className="text-xs text-slate-500 font-medium">
            {t('prescription.studio.preview_modal_footer')}
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-800 rounded-xl text-xs font-bold transition-all cursor-pointer"
          >
            {t('prescription.studio.close')}
          </button>
        </div>
      </div>
    </div>
  );
}
