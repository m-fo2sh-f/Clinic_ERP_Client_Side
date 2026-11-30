/**
 * LocaleFormatters — Unified formatting utility enforcing Western Arabic numerals (0-9).
 * Uses 'ar-EG-u-nu-latn' and 'en-US' across all formatters to prevent Eastern Arabic / Indic numerals (٠١٢٣)
 * from appearing in invoices, dosages, schedules, and clinical vitals.
 */

const getIntlLocale = (locale = 'ar') => {
  return String(locale).startsWith('ar') ? 'ar-EG-u-nu-latn' : 'en-US';
};

/**
 * Format currency with EGP symbol and western numerals.
 */
export const formatCurrency = (amount, locale = 'ar') => {
  const num = Number(amount) || 0;
  return new Intl.NumberFormat(getIntlLocale(locale), {
    style: 'currency',
    currency: 'EGP',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(num);
};

/**
 * Format standard number with western numerals.
 */
export const formatNumber = (num, locale = 'ar', options = {}) => {
  const val = Number(num) || 0;
  return new Intl.NumberFormat(getIntlLocale(locale), options).format(val);
};

/**
 * Format date (YYYY-MM-DD or standard readable) with western numerals.
 */
export const formatDate = (date, locale = 'ar', options = null) => {
  if (!date) return '';
  const d = date instanceof Date ? date : new Date(date);
  if (isNaN(d.getTime())) return '';

  const defaultOptions = {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  };

  return new Intl.DateTimeFormat(getIntlLocale(locale), options || defaultOptions).format(d);
};

/**
 * Format time (HH:mm or with AM/PM) with western numerals.
 */
export const formatTime = (date, locale = 'ar', options = null) => {
  if (!date) return '';
  const d = date instanceof Date ? date : new Date(date);
  if (isNaN(d.getTime())) return '';

  const defaultOptions = {
    hour: '2-digit',
    minute: '2-digit',
  };

  return new Intl.DateTimeFormat(getIntlLocale(locale), options || defaultOptions).format(d);
};

/**
 * Format full date and time with western numerals.
 */
export const formatDateTime = (date, locale = 'ar', options = null) => {
  if (!date) return '';
  const d = date instanceof Date ? date : new Date(date);
  if (isNaN(d.getTime())) return '';

  const defaultOptions = {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  };

  return new Intl.DateTimeFormat(getIntlLocale(locale), options || defaultOptions).format(d);
};
