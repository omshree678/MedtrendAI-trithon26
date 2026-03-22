import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

// 1. Import directly from the files to avoid bundler export issues
import hiTranslation from '../locales/hi/translation.json';
import orTranslation from '../locales/or/translation.json';

// 2. Safely unwrap the JSON (Vite/Webpack sometimes wraps JSON in a '.default' object)
const hi = hiTranslation.default || hiTranslation;
const or = orTranslation.default || orTranslation;

const resources = {
  en: { translation: {} },
  hi: { translation: hi },
  or: { translation: or }
};

// 3. Check if the user already chose a language previously
const savedLanguage = localStorage.getItem('medtrend_lang') || 'en';

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: savedLanguage, // Use the saved language
    fallbackLng: 'en',
    debug: true, // 🔥 MAGIC WAND: This will print exact errors in your browser console!
    interpolation: {
      escapeValue: false 
    }
  });

// 4. Automatically save the new language to local storage when clicked
i18n.on('languageChanged', (lng) => {
  console.log("🟢 Language successfully changed to:", lng);
  localStorage.setItem('medtrend_lang', lng);
});

export default i18n;