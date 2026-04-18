import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { translations, type Language, type TranslationKey } from './translations';

type LanguageContextValue = {
  lang: Language;
  setLang: (lang: Language) => void;
  t: (key: TranslationKey) => string;
};

const LanguageContext = createContext<LanguageContextValue | null>(null);

const STORAGE_KEY = 'promptlib.language';

function detectInitial(): Language {
  if (typeof window === 'undefined') return 'fi';
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === 'fi' || saved === 'en' || saved === 'sv') return saved;
  } catch {
    /* ignore */
  }
  const nav = window.navigator.language.slice(0, 2).toLowerCase();
  if (nav === 'en') return 'en';
  if (nav === 'sv') return 'sv';
  return 'fi';
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Language>(detectInitial);

  useEffect(() => {
    document.documentElement.lang = lang;
    try {
      window.localStorage.setItem(STORAGE_KEY, lang);
    } catch {
      /* ignore: storage may be full or unavailable */
    }
  }, [lang]);

  const setLang = useCallback((next: Language) => setLangState(next), []);

  const t = useCallback(
    (key: TranslationKey) => translations[lang][key] ?? translations.fi[key] ?? key,
    [lang],
  );

  const value = useMemo(() => ({ lang, setLang, t }), [lang, setLang, t]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useTranslation() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useTranslation must be used within LanguageProvider');
  return ctx;
}
