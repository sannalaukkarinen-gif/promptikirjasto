import { useTranslation } from '../i18n/LanguageProvider';

type Props = {
  newCount: number;
  onBrowse: () => void;
};

export function HeroFeature({ newCount, onBrowse }: Props) {
  const { t } = useTranslation();

  return (
    <section className="grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-4 sm:gap-6 mb-10 sm:mb-12">
      <div className="relative rounded-[20px] sm:rounded-[24px] overflow-hidden bg-primary-container min-h-[240px] sm:min-h-[300px] lg:min-h-[320px] p-6 sm:p-8 lg:p-10 flex flex-col justify-end text-on-primary">
        <img
          src="https://images.unsplash.com/photo-1498050108023-c5249f4df085?q=80&w=1200&auto=format&fit=crop"
          alt=""
          aria-hidden
          className="absolute inset-0 w-full h-full object-cover opacity-40 mix-blend-overlay"
          referrerPolicy="no-referrer"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#002f4a] to-transparent" />

        <div className="relative z-10 max-w-xl">
          <span className="inline-block px-3 py-1 bg-surface-lowest/20 backdrop-blur-md rounded-full text-[10px] sm:text-xs font-bold tracking-wider uppercase mb-3 sm:mb-4">
            {t('hero.badge')}
          </span>
          <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold leading-[1.1] tracking-display mb-3 sm:mb-4">
            {t('hero.title')}
          </h2>
          <p className="text-on-primary/90 text-sm sm:text-base lg:text-lg mb-6 sm:mb-8 max-w-lg leading-relaxed">
            {t('hero.desc')}
          </p>
          <button
            type="button"
            onClick={onBrowse}
            className="px-5 sm:px-6 py-2.5 sm:py-3 bg-surface-lowest text-primary font-semibold rounded-xl hover:bg-surface-bright transition-colors text-sm sm:text-base"
          >
            {t('hero.cta')}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-4 sm:gap-6">
        <div className="bg-surface-low rounded-[20px] sm:rounded-[24px] p-5 sm:p-6 flex flex-col justify-between hover:bg-surface-highest transition-colors group min-h-[140px]">
          <div className="flex justify-between items-start mb-6">
            <div className="w-10 h-10 rounded-full bg-surface-lowest flex items-center justify-center text-primary group-hover:scale-110 transition-transform" aria-hidden>
              <span className="text-xl">✨</span>
            </div>
            <span className="text-xs sm:text-sm font-medium">{newCount} {t('hero.card1.label')}</span>
          </div>
          <div>
            <h3 className="font-display font-bold text-base sm:text-lg mb-1">{t('hero.card1.title')}</h3>
            <p className="text-xs sm:text-sm text-on-surface/70">{t('hero.card1.desc')}</p>
          </div>
        </div>

        <div className="bg-tertiary-fixed rounded-[20px] sm:rounded-[24px] p-5 sm:p-6 flex flex-col justify-between hover:brightness-95 transition-all min-h-[140px]">
          <div className="flex justify-between items-start mb-6">
            <div className="w-10 h-10 rounded-full bg-surface-lowest/50 flex items-center justify-center text-on-tertiary-fixed" aria-hidden>
              <span className="text-xl">🎯</span>
            </div>
            <span className="text-xs sm:text-sm font-medium text-on-tertiary-fixed">{t('hero.card2.label')}</span>
          </div>
          <div>
            <h3 className="font-display font-bold text-base sm:text-lg mb-1 text-on-tertiary-fixed">{t('hero.card2.title')}</h3>
            <p className="text-xs sm:text-sm text-on-tertiary-fixed/80">{t('hero.card2.desc')}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
