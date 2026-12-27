import { createContext, useContext, useState, type ReactNode } from 'react';
import en from '~/locales/en.json';
import es from '~/locales/es.json';

export type Locale = 'es' | 'en';
export type TranslationKey = keyof typeof es;

const DICTS: Record<Locale, Record<string, string>> = { es, en };
const LANG_STORAGE_KEY = 'cineclub_locale';

export function getSavedLocale(): Locale {
  try {
    const v = localStorage.getItem(LANG_STORAGE_KEY);
    if (v === 'en' || v === 'es') return v;
  } catch {
    // ignore
  }
  return 'es';
}

export function translate(
  lang: Locale,
  key: TranslationKey,
  vars?: Record<string, string | number>,
): string {
  let text = DICTS[lang][key] ?? DICTS.es[key] ?? key;
  if (vars) {
    Object.entries(vars).forEach(([k, val]) => {
      text = text.replace(`{${k}}`, String(val));
    });
  }
  return text;
}

interface I18nContextValue {
  lang: Locale;
  setLang: (lang: Locale) => void;
  t: (key: TranslationKey, vars?: Record<string, string | number>) => string;
}

const I18nContext = createContext<I18nContextValue>({
  lang: 'es',
  setLang: () => {},
  t: (key, vars) => translate('es', key, vars),
});

export const I18nProvider = ({ children }: { children: ReactNode }) => {
  const [lang, setLangState] = useState<Locale>(() => getSavedLocale());

  const setLang = (next: Locale) => {
    setLangState(next);
    try {
      localStorage.setItem(LANG_STORAGE_KEY, next);
    } catch {
      // ignore
    }
  };

  const t = (key: TranslationKey, vars?: Record<string, string | number>) =>
    translate(lang, key, vars);

  return <I18nContext.Provider value={{ lang, setLang, t }}>{children}</I18nContext.Provider>;
};

export const useI18n = () => useContext(I18nContext);
