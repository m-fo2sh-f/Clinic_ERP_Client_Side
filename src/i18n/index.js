import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import resourcesToBackend from 'i18next-resources-to-backend';
import { SUPPORTED_LOCALES } from './constants';
import { getInitialLocale, syncDocumentDirection } from './languageSync';

const initialLocale = getInitialLocale();

i18n
  .use(
    resourcesToBackend(
      (language, namespace) => import(`./locales/${language}/${namespace}.json`)
    )
  )
  .use(initReactI18next)
  .init({
    lng: initialLocale,
    fallbackLng: 'en',
    supportedLngs: SUPPORTED_LOCALES,
    defaultNS: 'common',
    fallbackNS: 'common',
    interpolation: {
      escapeValue: false, // React already escapes values
    },
    react: {
      useSuspense: true,
    },
  });

// Synchronize document direction and attributes on startup
syncDocumentDirection(initialLocale);

// Auto-sync direction and attributes on language change
i18n.on('languageChanged', (lng) => {
  syncDocumentDirection(lng);
});

export default i18n;
