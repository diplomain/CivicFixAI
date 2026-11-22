import i18n from "i18next";
import { initReactI18next } from "react-i18next";

import en from "./locales/en.json";
import kn from "./locales/kn.json";
import te from "./locales/te.json";
import ta from "./locales/ta.json";
import ml from "./locales/ml.json";
import hi from "./locales/hi.json";
import bn from "./locales/bn.json";
import mr from "./locales/mr.json";
import gu from "./locales/gu.json";
import pa from "./locales/pa.json";
import or from "./locales/or.json";
import as from "./locales/as.json";
import ur from "./locales/ur.json";
import sa from "./locales/sa.json";

export const SUPPORTED_LANGUAGES = [
  { code: "en", name: "English", nativeName: "English", dir: "ltr" },
  { code: "kn", name: "Kannada", nativeName: "ಕನ್ನಡ", dir: "ltr" },
  { code: "te", name: "Telugu", nativeName: "తెలుగు", dir: "ltr" },
  { code: "ta", name: "Tamil", nativeName: "தமிழ்", dir: "ltr" },
  { code: "ml", name: "Malayalam", nativeName: "മലയാളം", dir: "ltr" },
  { code: "hi", name: "Hindi", nativeName: "हिन्दी", dir: "ltr" },
  { code: "bn", name: "Bengali", nativeName: "বাংলা", dir: "ltr" },
  { code: "mr", name: "Marathi", nativeName: "मराठी", dir: "ltr" },
  { code: "gu", name: "Gujarati", nativeName: "ગુજરાતી", dir: "ltr" },
  { code: "pa", name: "Punjabi", nativeName: "ਪੰਜਾਬੀ", dir: "ltr" },
  { code: "or", name: "Odia", nativeName: "ଓଡ଼ିଆ", dir: "ltr" },
  { code: "as", name: "Assamese", nativeName: "অসমীয়া", dir: "ltr" },
  { code: "ur", name: "Urdu", nativeName: "اردو", dir: "rtl" },
  { code: "sa", name: "Sanskrit", nativeName: "संस्कृतम्", dir: "ltr" },
];

export const LANGUAGE_MAP = Object.fromEntries(
  SUPPORTED_LANGUAGES.map((l) => [l.code, l])
);

// Determine initial language from localStorage or default to English
const savedLanguage = (() => {
  try {
    const stored = localStorage.getItem("civicfix_language");
    if (stored && LANGUAGE_MAP[stored]) return stored;
    // Check if user object has preferredLanguage
    const userStr = localStorage.getItem("civicfix_user");
    if (userStr) {
      const u = JSON.parse(userStr);
      if (u?.preferredLanguage && LANGUAGE_MAP[u.preferredLanguage]) {
        return u.preferredLanguage;
      }
    }
  } catch (e) {}
  return "en";
})();

const resources = {
  en: { translation: en },
  kn: { translation: kn },
  te: { translation: te },
  ta: { translation: ta },
  ml: { translation: ml },
  hi: { translation: hi },
  bn: { translation: bn },
  mr: { translation: mr },
  gu: { translation: gu },
  pa: { translation: pa },
  or: { translation: or },
  as: { translation: as },
  ur: { translation: ur },
  sa: { translation: sa },
};

i18n.use(initReactI18next).init({
  resources,
  lng: savedLanguage,
  fallbackLng: "en",
  interpolation: {
    escapeValue: false,
  },
  react: {
    useSuspense: false,
  },
});

// Update DOM attributes for language and direction (including Urdu RTL)
export function applyHtmlLangDir(langCode) {
  const meta = LANGUAGE_MAP[langCode] || LANGUAGE_MAP.en;
  document.documentElement.lang = meta.code;
  document.documentElement.dir = meta.dir;
  if (meta.dir === "rtl") {
    document.documentElement.classList.add("rtl");
  } else {
    document.documentElement.classList.remove("rtl");
  }
}

// Initial application
applyHtmlLangDir(savedLanguage);

// Change language globally and persist in localStorage
export function changeAppLanguage(langCode) {
  const code = LANGUAGE_MAP[langCode] ? langCode : "en";
  i18n.changeLanguage(code);
  try {
    localStorage.setItem("civicfix_language", code);
  } catch (e) {}
  applyHtmlLangDir(code);
  // Dispatch custom event for listeners if needed
  window.dispatchEvent(new CustomEvent("civicfix-language-changed", { detail: { language: code } }));
  return code;
}

export default i18n;
