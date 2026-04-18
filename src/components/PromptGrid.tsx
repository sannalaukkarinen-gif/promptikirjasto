import { ArrowUpCircle, ChevronDown, Loader2 } from 'lucide-react';
import { useTranslation } from '../i18n/LanguageProvider';
import type { Prompt, Rating } from '../data/types';
import { PromptCard } from './PromptCard';

type SortMode = 'popular' | 'newest' | 'title';

type Props = {
  prompts: Prompt[];
  loading: boolean;
  error: string | null;
  sort: SortMode;
  onSortChange: (sort: SortMode) => void;
  onRate: (id: string, rating: Rating) => void | Promise<void>;
  onReset: () => void;
  gridRef?: React.RefObject<HTMLDivElement | null>;
};

export function PromptGrid({ prompts, loading, error, sort, onSortChange, onRate, onReset, gridRef }: Props) {
  const { t } = useTranslation();

  return (
    <section className="mb-12 sm:mb-16" ref={gridRef}>
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6 sm:mb-8">
        <div>
          <h2 className="font-display text-xl sm:text-2xl font-bold tracking-display mb-1">{t('grid.title')}</h2>
          <p className="text-sm sm:text-base text-on-surface/60">{t('grid.subtitle')}</p>
        </div>
        <div className="relative">
          <select
            value={sort}
            onChange={(e) => onSortChange(e.target.value as SortMode)}
            className="appearance-none flex items-center gap-2 pl-10 pr-10 py-2 bg-surface-low rounded-xl text-sm font-medium hover:bg-surface-highest transition-colors cursor-pointer"
          >
            <option value="popular">{t('grid.sort.popular')}</option>
            <option value="newest">{t('grid.sort.newest')}</option>
            <option value="title">{t('grid.sort.title')}</option>
          </select>
          <ArrowUpCircle size={16} className="absolute left-3 top-1/2 -translate-y-1/2 rotate-180 pointer-events-none text-on-surface/60" />
          <ChevronDown size={16} className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-on-surface/60" />
        </div>
      </div>

      {loading && prompts.length === 0 ? (
        <div className="bg-surface-lowest rounded-[24px] p-10 flex items-center justify-center text-on-surface/60">
          <Loader2 className="animate-spin mr-2" size={18} />
          <span>Ladataan…</span>
        </div>
      ) : error ? (
        <div className="bg-[#ffebee] text-[#c62828] rounded-[24px] p-6 text-sm">
          <strong>Virhe tietokannan kanssa:</strong> {error}
        </div>
      ) : prompts.length === 0 ? (
        <div className="bg-surface-lowest rounded-[24px] p-10 text-center">
          <p className="text-on-surface/60 mb-4">{t('grid.empty')}</p>
          <button
            type="button"
            onClick={onReset}
            className="px-4 py-2 bg-primary text-on-primary rounded-xl text-sm font-medium hover:opacity-90 transition-opacity"
          >
            {t('grid.reset')}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-6">
          {prompts.map((prompt) => (
            <PromptCard key={prompt.id} prompt={prompt} onRate={onRate} />
          ))}
        </div>
      )}
    </section>
  );
}
