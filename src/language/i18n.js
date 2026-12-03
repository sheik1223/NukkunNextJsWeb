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

export default i18n;
