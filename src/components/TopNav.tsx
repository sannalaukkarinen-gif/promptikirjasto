import { Menu, Search } from 'lucide-react';
import { useTranslation } from '../i18n/LanguageProvider';
import { LanguageSwitcher } from './LanguageSwitcher';

type Tab = 'collections' | 'latest' | 'popular';

type Props = {
  activeTab: Tab;
  onTabChange: (tab: Tab) => void;
  search: string;
  onSearchChange: (value: string) => void;
  onOpenMobileMenu: () => void;
  onNewPrompt: () => void;
};

export function TopNav({ activeTab, onTabChange, search, onSearchChange, onOpenMobileMenu, onNewPrompt }: Props) {
  const { t } = useTranslation();

  return (
    <header className="sticky top-0 bg-surface/80 backdrop-blur-[20px] z-30">
      <div className="flex items-center justify-between py-4 sm:py-6 px-4 sm:px-6 lg:px-8 gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            className="lg:hidden p-2 rounded-lg hover:bg-surface-low text-on-surface/70"
            onClick={onOpenMobileMenu}
            aria-label={t('nav.menu')}
          >
            <Menu size={22} />
          </button>
          <h2 className="font-display text-base sm:text-lg md:text-xl font-bold tracking-display leading-tight whitespace-pre-line">
            {t('top.title')}
          </h2>
        </div>

        <div className="flex items-center gap-2 sm:gap-4 md:gap-6">
          <nav className="hidden md:flex items-center gap-6 font-medium text-sm" aria-label="Tabs">
            {(['collections', 'latest', 'popular'] as const).map((tab) => {
              const active = activeTab === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => onTabChange(tab)}
                  className={`transition-colors pb-1 ${
                    active
                      ? 'text-primary border-b-2 border-primary'
                      : 'text-on-surface/60 hover:text-on-surface'
                  }`}
                >
                  {t(`top.tabs.${tab}` as const)}
                </button>
              );
            })}
          </nav>

          <div className="relative hidden sm:block">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface/40" size={16} aria-hidden />
            <input
              type="search"
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={t('top.search')}
              aria-label={t('top.search')}
              className="pl-9 pr-4 py-2 bg-surface-low rounded-xl text-sm w-40 md:w-56 lg:w-64 focus:outline-none focus:bg-surface-lowest focus:ring-2 focus:ring-surface-low transition-all"
            />
          </div>

          <button
            type="button"
            onClick={onNewPrompt}
            className="hidden sm:inline-flex py-2 px-4 rounded-xl bg-gradient-to-br from-primary to-primary-container text-on-primary text-sm font-medium hover:opacity-90 transition-opacity"
          >
            {t('top.newPrompt')}
          </button>

          <LanguageSwitcher />
        </div>
      </div>

      <div className="sm:hidden px-4 pb-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface/40" size={16} aria-hidden />
          <input
            type="search"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={t('top.search')}
            aria-label={t('top.search')}
            className="w-full pl-9 pr-4 py-2.5 bg-surface-low rounded-xl text-sm focus:outline-none focus:bg-surface-lowest focus:ring-2 focus:ring-surface-low transition-all"
          />
        </div>
        <nav className="flex items-center gap-4 mt-3 font-medium text-sm overflow-x-auto">
          {(['collections', 'latest', 'popular'] as const).map((tab) => {
            const active = activeTab === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => onTabChange(tab)}
                className={`transition-colors pb-1 whitespace-nowrap ${
                  active ? 'text-primary border-b-2 border-primary' : 'text-on-surface/60'
                }`}
              >
                {t(`top.tabs.${tab}` as const)}
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
