import { useEffect } from 'react';
import {
  ArrowUpCircle, Heart, Calendar, Users, Type, CheckSquare, Video, Code,
  Settings, HelpCircle, Plus, X,
} from 'lucide-react';
import { useTranslation } from '../i18n/LanguageProvider';
import type { TranslationKey } from '../i18n/translations';
import type { Category } from '../data/types';

type NavCategory = { key: TranslationKey; icon: React.ReactNode; category: Category | null };

const CATEGORY_NAV: NavCategory[] = [
  { key: 'nav.categories.learnerSupport', icon: <ArrowUpCircle size={18} />, category: null },
  { key: 'nav.categories.wellbeing', icon: <Heart size={18} />, category: 'Opiskeluhuolto' },
  { key: 'nav.categories.planning', icon: <Calendar size={18} />, category: 'Opetuksen suunnittelu' },
  { key: 'nav.categories.differentiation', icon: <Users size={18} />, category: 'Erityinen tuki' },
  { key: 'nav.categories.language', icon: <Type size={18} />, category: 'Kielituki' },
  { key: 'nav.categories.assessment', icon: <CheckSquare size={18} />, category: 'Arviointi' },
  { key: 'nav.categories.media', icon: <Video size={18} />, category: 'Mediat' },
  { key: 'nav.categories.coding', icon: <Code size={18} />, category: 'Koodaus' },
];

type Props = {
  selectedCategory: Category | null;
  onSelectCategory: (cat: Category | null) => void;
  onAddPrompt: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
};

export function Sidebar({ selectedCategory, onSelectCategory, onAddPrompt, mobileOpen, onCloseMobile }: Props) {
  const { t } = useTranslation();

  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  const select = (category: Category | null) => {
    onSelectCategory(category);
    onCloseMobile();
  };

  return (
    <>
      {mobileOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-on-surface/30 backdrop-blur-sm z-40"
          onClick={onCloseMobile}
          aria-hidden
        />
      )}
      <aside
        className={`
          bg-surface-lowest flex flex-col py-6 z-50
          lg:w-64 lg:flex-shrink-0 lg:h-screen lg:sticky lg:top-0
          fixed lg:static inset-y-0 left-0 w-72 max-w-[85vw]
          transform transition-transform duration-300
          ${mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        `}
        style={{ boxShadow: '2px 0 10px rgba(24, 28, 29, 0.02)' }}
        aria-label="Main navigation"
      >
        <div className="px-6 flex items-center justify-between gap-3 mb-8">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary text-on-primary rounded-xl flex items-center justify-center font-display font-bold text-xl" aria-hidden>
              A
            </div>
            <div>
              <h1 className="font-display font-bold text-on-surface leading-tight tracking-tight">{t('brand.title')}</h1>
              <p className="text-[10px] font-sans font-semibold tracking-wider text-secondary uppercase">{t('brand.kicker')}</p>
            </div>
          </div>
          <button
            type="button"
            className="lg:hidden p-2 rounded-lg hover:bg-surface-low text-on-surface/70"
            onClick={onCloseMobile}
            aria-label={t('nav.close')}
          >
            <X size={20} />
          </button>
        </div>

        <nav className="flex-1 px-4 flex flex-col gap-1 overflow-y-auto" aria-label="Categories">
          {CATEGORY_NAV.map((item) => {
            const active = selectedCategory === item.category;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => select(item.category)}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-colors text-left ${
                  active ? 'bg-surface-low text-primary' : 'text-on-surface/70 hover:bg-surface hover:text-on-surface'
                }`}
              >
                {item.icon}
                <span className="text-sm">{t(item.key)}</span>
              </button>
            );
          })}
        </nav>

        <div className="px-4 mt-6 space-y-4">
          <button
            type="button"
            onClick={() => { onAddPrompt(); onCloseMobile(); }}
            className="w-full py-3 rounded-xl bg-gradient-to-br from-primary to-primary-container text-on-primary font-medium flex items-center justify-center gap-2 hover:opacity-90 transition-opacity"
          >
            <Plus size={18} />
            <span>{t('nav.addPrompt')}</span>
          </button>

          <div className="space-y-1">
            <button
              type="button"
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-on-surface/70 hover:bg-surface hover:text-on-surface transition-colors text-left"
            >
              <Settings size={18} />
              <span className="text-sm">{t('nav.settings')}</span>
            </button>
            <button
              type="button"
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-on-surface/70 hover:bg-surface hover:text-on-surface transition-colors text-left"
            >
              <HelpCircle size={18} />
              <span className="text-sm">{t('nav.help')}</span>
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
