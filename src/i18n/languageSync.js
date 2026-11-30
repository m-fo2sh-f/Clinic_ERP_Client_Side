import { SUPPORTED_LOCALES, DEFAULT_LOCALE, STORAGE_KEY } from './constants';

/**
 * Validates and normalizes locale string.
 */
export const normalizeLocale = (raw) => {
  if (typeof raw !== 'string') return DEFAULT_LOCALE;
  const clean = raw.trim().toLowerCase();
  return SUPPORTED_LOCALES.includes(clean) ? clean : DEFAULT_LOCALE;
};

/**
 * Retrieve saved locale from localStorage or default.
 */
export const getInitialLocale = () => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return normalizeLocale(saved);
  } catch {
    return DEFAULT_LOCALE;
  }
};

/**
 * Synchronize documentElement direction, lang attribute, and storage.
 */
export const syncDocumentDirection = (locale) => {
  const validLocale = normalizeLocale(locale);
  const dir = validLocale === 'ar' ? 'rtl' : 'ltr';

  if (typeof document !== 'undefined') {
    document.documentElement.setAttribute('lang', validLocale);
    document.documentElement.setAttribute('dir', dir);
  }

  try {
    localStorage.setItem(STORAGE_KEY, validLocale);
  } catch {
    // Suppress private browsing quota errors
  }

  return validLocale;
};
