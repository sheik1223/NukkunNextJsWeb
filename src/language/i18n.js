import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import { english } from "./en";
import { tamil } from "./ta";

// Nukkun Daily supports English and Tamil only (matches the backend
// /api/v1/config language list: en + ta).
const resources = {
  en: {
    translation: english,
  },
  ta: {
    translation: tamil,
  },
};

i18n
  .use(initReactI18next) // passes i18n down to react-i18next
  .init({
    resources,
    lng: "en",
    fallbackLng: "en",
    interpolation: {
      escapeValue: false, // react already safes from xss
    },
  });

// Keep the document language in sync for accessibility / SEO.
i18n.on("languageChanged", (lng) => {
  if (typeof document !== "undefined") {
    document.documentElement.lang = lng;
  }
});

// Used by _app.js when the backend/cookie asks for a non-default language.
// Only English and Tamil are shipped; anything else falls back to English.
export const loadLanguage = async (lng) => {
  const language = lng === "ta" ? "ta" : "en";
  return i18n.changeLanguage(language);
};

export default i18n;
