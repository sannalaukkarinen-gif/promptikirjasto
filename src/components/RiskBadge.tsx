import type { RiskClass } from '../data/types';
import type { Language } from '../i18n/translations';

const LABELS: Record<Language, Record<RiskClass, string>> = {
  fi: { low: 'Matala riski', medium: 'Keskitason riski', high: 'Korkea riski' },
  en: { low: 'Low risk', medium: 'Medium risk', high: 'High risk' },
  sv: { low: 'Låg risk', medium: 'Medelrisk', high: 'Hög risk' },
};

const STYLES: Record<RiskClass, string> = {
  low: 'bg-secondary-container text-on-tertiary-fixed',
  medium: 'bg-tertiary-fixed text-on-tertiary-fixed',
  high: 'bg-[#fde4e4] text-[#8a1f1f]',
};

export function RiskBadge({ risk, lang }: { risk: RiskClass; lang: Language }) {
  return (
    <span
      className={`inline-flex items-center px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider ${STYLES[risk]}`}
    >
      {LABELS[lang][risk]}
    </span>
  );
}
