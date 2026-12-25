import i18n from "i18next";
import { initReactI18next } from "react-i18next";

const loadTranslation = {
  ar: () => import("./locales/ar.json"),
  en: () => import("./locales/en.json"),
  hi: () => import("./locales/hi.json"),
  ur: () => import("./locales/ur.json"),
};

export const languages = {
  fa: { dir: "rtl" as const, enabled: true },
  ar: { dir: "rtl" as const, enabled: true },
  ur: { dir: "rtl" as const, enabled: true },
  hi: { dir: "ltr" as const, enabled: true },
  en: { dir: "ltr" as const, enabled: true },
};

export type AppLanguage = keyof typeof languages;

export const PREFERRED_LOCALE_KEY = "eskan_preferred_locale";

export function isAppLanguage(value: string): value is AppLanguage {
  return value in languages;
}

export function getStoredPreferredLocale(): AppLanguage {
  try {
    const value = localStorage.getItem(PREFERRED_LOCALE_KEY);
    if (value && isAppLanguage(value)) return value;
  } catch {
    // ignore
  }
  return "fa";
}

export function persistPreferredLocale(lang: AppLanguage) {
  try {
    localStorage.setItem(PREFERRED_LOCALE_KEY, lang);
  } catch {
    // ignore
  }
}

export function uiLanguageFor(preferred: AppLanguage): AppLanguage {
  return languages[preferred]?.enabled ? preferred : "fa";
}

export function languageDir(lang: string): "rtl" | "ltr" {
  return languages[lang as AppLanguage]?.dir ?? "rtl";
}

export function applyDocumentLanguage(lang: AppLanguage) {
  const meta = languages[lang];
  const root = document.documentElement;
  // Rewriting dir/lang (even to the same value) can restart CSS page animations.
  if (root.lang !== lang) root.lang = lang;
  if (root.dir !== meta.dir) root.dir = meta.dir;
  document.title = `${i18n.t("app.name")} | ${i18n.t("app.tagline")}`;
}

let requestedLanguage: AppLanguage = "fa";

export async function applyUiLanguage(preferred: AppLanguage) {
  const ui = uiLanguageFor(preferred);
  requestedLanguage = ui;
  if (ui !== "fa" && !i18n.hasResourceBundle(ui, "translation")) {
    try {
      const { default: translation } = await loadTranslation[ui]();
      i18n.addResourceBundle(ui, "translation", translation);
    } catch (error) {
      // Keep the current language usable if the connection drops.
      console.error("Could not load translations", ui, error);
      return;
    }
  }
  if (requestedLanguage !== ui) return;
  if (i18n.language !== ui) await i18n.changeLanguage(ui);
  if (requestedLanguage === ui) applyDocumentLanguage(ui);
}

void i18n.use(initReactI18next).init({
  resources: {
    fa: { translation: __LANDING_FA__ },
  },
  lng: "fa",
  fallbackLng: "fa",
  interpolation: { escapeValue: false },
});

export const initialLanguage = applyUiLanguage(getStoredPreferredLocale());

let pageTranslations: Promise<void> | undefined;

// Non-home pages also need the full Persian fallback for untranslated keys.
export function loadPageTranslations() {
  pageTranslations ??= import("./locales/fa.json").then(({ default: fa }) => {
    i18n.addResourceBundle("fa", "translation", fa);
  });
  return pageTranslations;
}

export default i18n;
