import { useState, forwardRef } from 'react';
import { ChevronDown, Loader2, Info } from 'lucide-react';
import { useTranslation } from '../i18n/LanguageProvider';
import {
  CATEGORIES, RISK_CLASSES, TARGET_GROUPS,
  type Category, type RiskClass, type TargetGroup,
} from '../data/types';
import { moderatePrompt } from '../utils/moderation';

const EMPTY_CATEGORY = '' as const;

type Props = {
  onCreate: (input: {
    title: string;
    description: string;
    content: string;
    category: Category;
    riskClass: RiskClass;
    targetGroups: TargetGroup[];
    language: 'fi' | 'en' | 'sv';
    author?: string;
  }) => void | Promise<void>;
};

export const CreatePromptForm = forwardRef<HTMLDivElement, Props>(function CreatePromptForm(
  { onCreate },
  ref,
) {
  const { t, lang } = useTranslation();

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<Category | typeof EMPTY_CATEGORY>(EMPTY_CATEGORY);
  const [description, setDescription] = useState('');
  const [content, setContent] = useState('');
  const [riskClass, setRiskClass] = useState<RiskClass>('low');
  const [targetGroups, setTargetGroups] = useState<TargetGroup[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'error' | 'success'; message: string } | null>(null);

  const riskLabels: Record<RiskClass, string> = {
    low: lang === 'fi' ? 'Matala' : lang === 'sv' ? 'Låg' : 'Low',
    medium: lang === 'fi' ? 'Keskitaso' : lang === 'sv' ? 'Medel' : 'Medium',
    high: lang === 'fi' ? 'Korkea' : lang === 'sv' ? 'Hög' : 'High',
  };

  const toggleTargetGroup = (tg: TargetGroup) => {
    setTargetGroups((prev) => (prev.includes(tg) ? prev.filter((x) => x !== tg) : [...prev, tg]));
  };

  const reset = () => {
    setTitle('');
    setCategory(EMPTY_CATEGORY);
    setDescription('');
    setContent('');
    setRiskClass('low');
    setTargetGroups([]);
  };

  const handleSubmit = async () => {
    if (!title || !description || !content || category === EMPTY_CATEGORY || targetGroups.length === 0) {
      setFeedback({ type: 'error', message: t('form.errorFields') });
      return;
    }

    setIsSubmitting(true);
    setFeedback(null);

    const result = moderatePrompt({ title, description, content, category });
    if (!result.ok) {
      setFeedback({ type: 'error', message: `${t('form.errorModeration')} ${result.reason}` });
      setIsSubmitting(false);
      return;
    }

    try {
      await onCreate({
        title,
        description,
        content,
        category: category as Category,
        riskClass,
        targetGroups,
        language: lang,
      });
      setFeedback({ type: 'success', message: t('form.success') });
      reset();
    } catch (e) {
      const message = e instanceof Error ? e.message : 'Tuntematon virhe';
      setFeedback({ type: 'error', message });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section
      ref={ref}
      className="bg-surface-low rounded-[24px] sm:rounded-[32px] p-6 sm:p-8 md:p-10 mb-16 sm:mb-24 max-w-4xl"
      aria-labelledby="form-title"
    >
      <h2 id="form-title" className="font-display text-xl sm:text-2xl font-bold tracking-display mb-6 sm:mb-8">
        {t('form.title')}
      </h2>

      <div className="flex items-start gap-3 p-4 mb-6 bg-surface-lowest rounded-xl text-sm text-on-surface/70">
        <Info size={18} className="shrink-0 text-secondary mt-0.5" aria-hidden />
        <p>{t('form.info')}</p>
      </div>

      {feedback && (
        <div
          role={feedback.type === 'error' ? 'alert' : 'status'}
          className={`p-4 mb-6 rounded-xl text-sm font-medium ${
            feedback.type === 'error'
              ? 'bg-[#ffebee] text-[#c62828]'
              : 'bg-[#e8f5e9] text-[#2e7d32]'
          }`}
        >
          {feedback.message}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6 mb-6">
        <div>
          <label htmlFor="title" className="block text-[11px] font-bold uppercase tracking-wider text-on-surface/70 mb-2">
            {t('form.name')}
          </label>
          <input
            id="title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            disabled={isSubmitting}
            placeholder={t('form.namePlaceholder')}
            className="w-full bg-surface-high px-4 py-3 rounded-xl focus:outline-none focus:bg-surface-lowest focus:ring-2 focus:ring-surface-high transition-all disabled:opacity-50 text-sm"
          />
        </div>
        <div>
          <label htmlFor="category" className="block text-[11px] font-bold uppercase tracking-wider text-on-surface/70 mb-2">
            {t('form.category')}
          </label>
          <div className="relative">
            <select
              id="category"
              value={category}
              onChange={(e) => setCategory(e.target.value as Category)}
              disabled={isSubmitting}
              className="w-full bg-surface-high px-4 py-3 rounded-xl focus:outline-none focus:bg-surface-lowest focus:ring-2 focus:ring-surface-high transition-all appearance-none text-on-surface disabled:opacity-50 text-sm"
            >
              <option value="">{t('form.selectCategory')}</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>{t(`categories.${c}` as const)}</option>
              ))}
            </select>
            <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-on-surface/50 pointer-events-none" size={16} />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6 mb-6">
        <div>
          <label className="block text-[11px] font-bold uppercase tracking-wider text-on-surface/70 mb-2">
            {lang === 'fi' ? 'Riskiluokka' : lang === 'sv' ? 'Riskklass' : 'Risk class'}
          </label>
          <div className="flex flex-wrap gap-2">
            {RISK_CLASSES.map((r) => {
              const active = riskClass === r;
              return (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRiskClass(r)}
                  disabled={isSubmitting}
                  className={`px-3 py-2 rounded-lg text-xs font-semibold transition-colors ${
                    active ? 'bg-primary text-on-primary' : 'bg-surface-high text-on-surface/70 hover:bg-surface-highest'
                  }`}
                >
                  {riskLabels[r]}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label className="block text-[11px] font-bold uppercase tracking-wider text-on-surface/70 mb-2">
            {lang === 'fi' ? 'Kohderyhmä' : lang === 'sv' ? 'Målgrupp' : 'Target group'}
          </label>
          <div className="flex flex-wrap gap-2">
            {TARGET_GROUPS.map((tg) => {
              const active = targetGroups.includes(tg);
              return (
                <button
                  key={tg}
                  type="button"
                  onClick={() => toggleTargetGroup(tg)}
                  disabled={isSubmitting}
                  className={`px-3 py-2 rounded-lg text-xs font-semibold transition-colors ${
                    active ? 'bg-secondary text-on-primary' : 'bg-surface-high text-on-surface/70 hover:bg-surface-highest'
                  }`}
                  aria-pressed={active}
                >
                  {tg}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="mb-6">
        <label htmlFor="description" className="block text-[11px] font-bold uppercase tracking-wider text-on-surface/70 mb-2">
          {t('form.description')}
        </label>
        <input
          id="description"
          type="text"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          disabled={isSubmitting}
          placeholder={t('form.descPlaceholder')}
          className="w-full bg-surface-high px-4 py-3 rounded-xl focus:outline-none focus:bg-surface-lowest focus:ring-2 focus:ring-surface-high transition-all disabled:opacity-50 text-sm"
        />
      </div>

      <div className="mb-6">
        <label htmlFor="content" className="block text-[11px] font-bold uppercase tracking-wider text-on-surface/70 mb-2">
          {t('form.content')}
        </label>
        <textarea
          id="content"
          rows={6}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          disabled={isSubmitting}
          placeholder={t('form.contentPlaceholder')}
          className="w-full bg-surface-high px-4 sm:px-5 py-3 sm:py-4 rounded-xl focus:outline-none focus:bg-surface-lowest focus:ring-2 focus:ring-surface-high transition-all resize-none disabled:opacity-50 text-sm"
        />
      </div>

      <div className="flex justify-end">
        <button
          type="button"
          disabled={isSubmitting}
          onClick={handleSubmit}
          className="px-6 py-3 rounded-xl bg-gradient-to-br from-primary to-primary-container text-on-primary font-medium hover:opacity-90 transition-opacity disabled:opacity-75 flex items-center justify-center gap-2 w-full sm:w-auto sm:min-w-[200px]"
        >
          {isSubmitting ? (
            <>
              <Loader2 size={18} className="animate-spin" />
              {t('form.submitting')}
            </>
          ) : (
            t('form.publish')
          )}
        </button>
      </div>
    </section>
  );
});
