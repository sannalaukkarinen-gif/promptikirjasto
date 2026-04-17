import { Globe } from 'lucide-react';
import { useTranslation } from '../i18n/LanguageProvider';
import type { Language } from '../i18n/translations';

const LANGS: { code: Language; label: string }[] = [
  { code: 'fi', label: 'FI' },
  { code: 'en', label: 'EN' },
  { code: 'sv', label: 'SV' },
];

export function LanguageSwitcher({ compact = false }: { compact?: boolean }) {
  const { lang, setLang, t } = useTranslation();

  return (
    <div className={`inline-flex items-center gap-2 ${compact ? '' : 'bg-surface-low rounded-xl p-1'}`}>
      {!compact && <Globe size={16} className="text-on-surface/60 ml-2" aria-hidden />}
      <label className="sr-only" htmlFor="lang-switcher">
        {t('lang.label')}
      </label>
      <div id="lang-switcher" role="radiogroup" aria-label={t('lang.label')} className="flex items-center gap-1">
        {LANGS.map(({ code, label }) => {
          const active = code === lang;
          return (
            <button
              key={code}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => setLang(code)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold tracking-wide transition-colors ${
                active
                  ? 'bg-surface-lowest text-primary shadow-sm'
                  : 'text-on-surface/60 hover:text-on-surface'
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
