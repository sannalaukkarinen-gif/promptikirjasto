import { useTranslation } from '../i18n/LanguageProvider';

export function Footer() {
  const { t } = useTranslation();
  return (
    <footer className="mt-8 pt-8 pb-10 border-t-0">
      <div className="bg-surface-lowest rounded-[20px] sm:rounded-[24px] px-6 sm:px-8 py-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-sm text-on-surface/70">
        <div className="flex flex-col">
          <span className="font-display font-bold text-on-surface">{t('footer.credit')}</span>
          <span className="text-xs">{t('footer.published')}</span>
        </div>
        <span className="text-xs uppercase tracking-wider font-semibold text-secondary">
          {t('footer.license')}
        </span>
      </div>
    </footer>
  );
}
