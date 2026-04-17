import { Info, ShieldAlert, UserX, FileText, Scale, BookOpen } from 'lucide-react';
import { useTranslation } from '../i18n/LanguageProvider';

function renderRich(text: string) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) =>
    part.startsWith('**') && part.endsWith('**') ? (
      <strong key={i}>{part.slice(2, -2)}</strong>
    ) : (
      <span key={i}>{part}</span>
    ),
  );
}

export function InstructionsSection() {
  const { t } = useTranslation();

  return (
    <section
      className="mb-12 sm:mb-16 bg-surface-lowest rounded-[24px] sm:rounded-[32px] p-6 sm:p-8 md:p-10 transition-all shadow-[0_4px_20px_rgba(24,28,29,0.02)]"
      style={{ outline: '1px solid rgba(192, 199, 208, 0.2)' }}
      aria-labelledby="instructions-title"
    >
      <div className="flex items-center gap-4 mb-6 sm:mb-8">
        <div className="w-11 h-11 sm:w-12 sm:h-12 bg-primary-container/10 rounded-full flex items-center justify-center text-primary" aria-hidden>
          <Info size={22} />
        </div>
        <h2 id="instructions-title" className="font-display text-xl sm:text-2xl font-bold tracking-display">
          {t('instr.title')}
        </h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12">
        <div className="space-y-4 text-on-surface/80 leading-relaxed text-sm">
          <h3 className="font-display font-bold text-base sm:text-lg text-on-surface mb-2 flex items-center gap-2">
            <BookOpen size={20} className="text-secondary" />
            {t('instr.usage.title')}
          </h3>
          <p>{renderRich(t('instr.usage.p1'))}</p>
          <p>{renderRich(t('instr.usage.p2'))}</p>
          <p>{renderRich(t('instr.usage.p3'))}</p>
        </div>

        <div className="space-y-5 bg-surface p-5 sm:p-6 rounded-[20px] sm:rounded-[24px]">
          <h3 className="font-display font-bold text-base sm:text-lg text-on-surface mb-2 flex items-center gap-2">
            <ShieldAlert size={20} className="text-secondary" />
            {t('instr.rules.title')}
          </h3>

          <div className="flex gap-3 sm:gap-4 text-sm text-on-surface/80">
            <UserX size={18} className="shrink-0 text-primary mt-0.5" aria-hidden />
            <p><strong>{t('instr.rules.privacy.title')}</strong> {t('instr.rules.privacy.desc')}</p>
          </div>

          <div className="flex gap-3 sm:gap-4 text-sm text-on-surface/80">
            <FileText size={18} className="shrink-0 text-primary mt-0.5" aria-hidden />
            <p><strong>{t('instr.rules.copyright.title')}</strong> {t('instr.rules.copyright.desc')}</p>
          </div>

          <div className="flex gap-3 sm:gap-4 text-sm text-on-surface/80">
            <Scale size={18} className="shrink-0 text-primary mt-0.5" aria-hidden />
            <p><strong>{t('instr.rules.aiact.title')}</strong> {t('instr.rules.aiact.desc')}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
