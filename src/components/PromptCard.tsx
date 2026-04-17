import { useState } from 'react';
import {
  Download, Copy, Check, Trash2, Type, Users, CheckSquare, Video, Calendar, Code,
  Heart, BookOpen,
} from 'lucide-react';
import type { Category, Prompt, Rating } from '../data/types';
import { useTranslation } from '../i18n/LanguageProvider';
import { downloadMarkdown, promptToMarkdown, relativeDate } from '../utils/format';
import { StarRating } from './StarRating';
import { RiskBadge } from './RiskBadge';

const CATEGORY_ICONS: Record<Category, React.ReactNode> = {
  'Kielituki': <Type size={22} />,
  'Erityinen tuki': <Users size={22} />,
  'Arviointi': <CheckSquare size={22} />,
  'Mediat': <Video size={22} />,
  'Opetuksen suunnittelu': <Calendar size={22} />,
  'Koodaus': <Code size={22} />,
  'Opiskeluhuolto': <Heart size={22} />,
  'Digipedagogiikka': <BookOpen size={22} />,
};

type Props = {
  prompt: Prompt;
  onRate: (id: string, rating: Rating) => void;
  onDelete: (id: string) => void;
};

export function PromptCard({ prompt, onRate, onDelete }: Props) {
  const { t, lang } = useTranslation();
  const [isHovered, setIsHovered] = useState(false);
  const [flash, setFlash] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleDownload = () => {
    setFlash(true);
    downloadMarkdown(prompt);
    window.setTimeout(() => setFlash(false), 800);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(promptToMarkdown(prompt));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      /* ignore */
    }
  };

  const dateLabel = relativeDate(prompt.createdAt, lang, {
    today: t('time.today'),
    daysAgo: t('time.daysAgo'),
    weeksAgo: t('time.weeksAgo'),
    monthsAgo: t('time.monthsAgo'),
  });

  return (
    <article
      className={`rounded-[20px] sm:rounded-[24px] p-6 sm:p-8 flex flex-col transition-all duration-300 relative group
        ${isHovered ? 'bg-surface-bright shadow-[0_20px_40px_rgba(24,28,29,0.05)]' : 'bg-surface-lowest'}
        ${flash ? '!bg-secondary-container' : ''}
      `}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      style={{ outline: isHovered ? '1px solid rgba(192, 199, 208, 0.3)' : '1px solid transparent' }}
    >
      <div className="flex justify-between items-start gap-3 mb-6">
        <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-surface-low flex items-center justify-center text-primary flex-shrink-0" aria-hidden>
          {CATEGORY_ICONS[prompt.category]}
        </div>
        <div className="flex flex-col items-end gap-2 flex-wrap">
          <span className="px-2.5 py-1 bg-surface-low text-[10px] font-bold uppercase tracking-wider rounded-lg text-on-surface/70">
            {t(`categories.${prompt.category}` as const)}
          </span>
          <RiskBadge risk={prompt.riskClass} lang={lang} />
          {prompt.source === 'local' && (
            <span className="px-2.5 py-1 bg-secondary-container text-[10px] font-bold uppercase tracking-wider rounded-lg text-on-tertiary-fixed">
              {t('card.local')}
            </span>
          )}
        </div>
      </div>

      <div className="flex-1">
        <h3 className="font-display text-lg sm:text-xl font-bold leading-tight mb-2 sm:mb-3 group-hover:text-primary transition-colors">
          {prompt.title}
        </h3>
        <p className="text-on-surface/70 text-sm leading-relaxed mb-4 sm:mb-5">
          {prompt.description}
        </p>

        <div className="flex flex-wrap gap-1.5 mb-5">
          {prompt.targetGroups.map((tg) => (
            <span key={tg} className="px-2 py-0.5 bg-surface-low text-[10px] font-medium rounded-md text-on-surface/70">
              {tg}
            </span>
          ))}
        </div>

        <div className="mb-5">
          <StarRating
            value={prompt.ratingAverage}
            count={prompt.ratingCount}
            emptyLabel={lang === 'fi' ? 'Ei vielä arviointeja' : lang === 'sv' ? 'Inga bedömningar ännu' : 'No ratings yet'}
            onRate={(r) => onRate(prompt.id, r)}
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 mt-auto pt-3 border-t-0">
        <span className="text-xs text-on-surface/50">{t('card.added')}: {dateLabel}</span>

        <div className="flex items-center gap-3 flex-wrap">
          <button
            type="button"
            onClick={handleCopy}
            className="text-secondary font-semibold text-xs sm:text-sm flex items-center gap-1.5 group/btn"
            aria-label={t('card.copy')}
          >
            {copied ? <Check size={16} /> : <Copy size={16} />}
            <span className="border-b-2 border-transparent group-hover/btn:border-secondary transition-colors pb-0.5">
              {copied ? t('card.copied') : t('card.copy')}
            </span>
          </button>

          <button
            type="button"
            onClick={handleDownload}
            className="text-secondary font-semibold text-xs sm:text-sm flex items-center gap-1.5 group/btn"
            aria-label={t('card.download')}
          >
            <span className="border-b-2 border-transparent group-hover/btn:border-secondary transition-colors pb-0.5">
              {t('card.download')}
            </span>
            <Download size={16} className="group-hover/btn:-translate-y-0.5 transition-transform" />
          </button>

          {prompt.source === 'local' && (
            <button
              type="button"
              onClick={() => onDelete(prompt.id)}
              className="text-on-surface/50 hover:text-[#8a1f1f] text-xs sm:text-sm flex items-center gap-1.5"
              aria-label={t('card.delete')}
            >
              <Trash2 size={16} />
              <span className="hidden sm:inline">{t('card.delete')}</span>
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
