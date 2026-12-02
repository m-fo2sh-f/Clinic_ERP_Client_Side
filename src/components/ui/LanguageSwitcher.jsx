import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Languages, Check } from 'lucide-react';
import { useBranchContext } from '../../context/BranchContext';
import { updateUserLocaleApi } from '../../services/localeService';

/**
 * LanguageSwitcher component
 * Provides zero-lag, instant bilingual switching between Arabic (RTL) and English (LTR).
 * Updates UI immediately, syncs document direction/fonts, persists in localStorage,
 * and notifies the backend profile API asynchronously in the background.
 */
export default function LanguageSwitcher({
  variant = 'button', // 'button' | 'dropdown' | 'minimal'
  className = '',
}) {
  const { i18n, t } = useTranslation('common');
  const { user } = useBranchContext();
  const [isOpen, setIsOpen] = useState(false);

  const currentLang = i18n.language?.startsWith('en') ? 'en' : 'ar';
  const targetLang = currentLang === 'ar' ? 'en' : 'ar';

  const handleLanguageChange = async (newLocale) => {
    if (newLocale === currentLang) {
      setIsOpen(false);
      return;
    }

    try {
      await i18n.changeLanguage(newLocale);
    } catch (err) {
      console.error('Error changing language:', err);
    }
    setIsOpen(false);

    // Non-blocking background sync with backend profile via stateful session
    updateUserLocaleApi(newLocale, Boolean(user)).catch(() => {});
  };

  const toggleLanguage = () => {
    handleLanguageChange(targetLang);
  };

  if (variant === 'minimal') {
    return (
      <button
        type="button"
        onClick={toggleLanguage}
        className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer text-slate-600 hover:text-clinic-600 hover:bg-slate-100 ${className}`}
        title={targetLang === 'ar' ? t('languages.switch_to_ar') : t('languages.switch_to_en')}
        aria-label={targetLang === 'ar' ? t('languages.switch_to_ar') : t('languages.switch_to_en')}
      >
        <Languages className="h-3.5 w-3.5 text-clinic-600 shrink-0" />
        <span>{currentLang === 'ar' ? 'EN' : 'عربي'}</span>
      </button>
    );
  }

  if (variant === 'dropdown') {
    return (
      <div className={`relative inline-block text-start ${className}`}>
        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          className="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold shadow-2xs transition-all cursor-pointer"
          aria-expanded={isOpen}
          aria-haspopup="true"
        >
          <Languages className="h-4 w-4 text-clinic-600 shrink-0" />
          <span>{currentLang === 'ar' ? t('languages.ar') : t('languages.en')}</span>
        </button>

        {isOpen && (
          <>
            <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
            <div className="absolute end-0 mt-1.5 w-36 bg-white border border-slate-200 rounded-xl shadow-lg z-50 py-1.5 animate-in fade-in slide-in-from-top-1 duration-150">
              <button
                type="button"
                onClick={() => handleLanguageChange('ar')}
                className={`w-full flex items-center justify-between px-3 py-2 text-xs font-semibold cursor-pointer transition-colors ${
                  currentLang === 'ar'
                    ? 'bg-clinic-50 text-clinic-700 font-bold'
                    : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                <span>{t('languages.ar')}</span>
                {currentLang === 'ar' && <Check className="h-3.5 w-3.5 text-clinic-600" />}
              </button>
              <button
                type="button"
                onClick={() => handleLanguageChange('en')}
                className={`w-full flex items-center justify-between px-3 py-2 text-xs font-semibold cursor-pointer transition-colors ${
                  currentLang === 'en'
                    ? 'bg-clinic-50 text-clinic-700 font-bold'
                    : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                <span>{t('languages.en')}</span>
                {currentLang === 'en' && <Check className="h-3.5 w-3.5 text-clinic-600" />}
              </button>
            </div>
          </>
        )}
      </div>
    );
  }

  // Default: interactive toggle button pill
  return (
    <button
      type="button"
      onClick={toggleLanguage}
      className={`inline-flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-1.5 rounded-xl border border-slate-200/90 bg-slate-50/70 hover:bg-white hover:border-clinic-300 text-slate-700 hover:text-clinic-700 text-xs font-bold shadow-2xs transition-all cursor-pointer ${className}`}
      title={targetLang === 'ar' ? t('languages.switch_to_ar') : t('languages.switch_to_en')}
      aria-label={targetLang === 'ar' ? t('languages.switch_to_ar') : t('languages.switch_to_en')}
    >
      <Languages className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-clinic-600 shrink-0" />
      <span className="hidden sm:inline">
        {targetLang === 'ar' ? 'العربية' : 'English'}
      </span>
      <span className="sm:hidden">
        {targetLang === 'ar' ? 'عربي' : 'EN'}
      </span>
    </button>
  );
}
