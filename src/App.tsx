import { useMemo, useRef, useState } from 'react';
import { Sidebar } from './components/Sidebar';
import { TopNav } from './components/TopNav';
import { HeroFeature } from './components/HeroFeature';
import { PromptGrid } from './components/PromptGrid';
import { InstructionsSection } from './components/InstructionsSection';
import { CreatePromptForm } from './components/CreatePromptForm';
import { Footer } from './components/Footer';
import { usePrompts } from './data/usePrompts';
import type { Category } from './data/types';

type Tab = 'collections' | 'latest' | 'popular';
type SortMode = 'popular' | 'newest' | 'title';

export default function App() {
  const { prompts, loading, error, create, addRating } = usePrompts();

  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);
  const [activeTab, setActiveTab] = useState<Tab>('collections');
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState<SortMode>('popular');
  const [mobileOpen, setMobileOpen] = useState(false);

  const gridRef = useRef<HTMLDivElement | null>(null);
  const formRef = useRef<HTMLDivElement | null>(null);

  const filtered = useMemo(() => {
    let list = prompts;

    if (selectedCategory) {
      list = list.filter((p) => p.category === selectedCategory);
    }

    if (activeTab === 'latest') {
      list = [...list].sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
    }

    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.content.toLowerCase().includes(q),
      );
    }

    const effectiveSort = activeTab === 'popular' ? 'popular' : activeTab === 'latest' ? 'newest' : sort;

    list = [...list].sort((a, b) => {
      if (effectiveSort === 'popular') {
        if (b.ratingAverage !== a.ratingAverage) return b.ratingAverage - a.ratingAverage;
        return b.ratingCount - a.ratingCount;
      }
      if (effectiveSort === 'newest') {
        return a.createdAt < b.createdAt ? 1 : -1;
      }
      return a.title.localeCompare(b.title);
    });

    return list;
  }, [prompts, selectedCategory, activeTab, search, sort]);

  const newCount = useMemo(() => {
    const cutoff = Date.now() - 1000 * 60 * 60 * 24 * 14;
    return prompts.filter((p) => new Date(p.createdAt).getTime() >= cutoff).length;
  }, [prompts]);

  const scrollToForm = () => {
    formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const scrollToGrid = () => {
    gridRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const resetFilters = () => {
    setSelectedCategory(null);
    setSearch('');
    setActiveTab('collections');
    setSort('popular');
  };

  return (
    <div className="flex min-h-screen bg-surface">
      <Sidebar
        selectedCategory={selectedCategory}
        onSelectCategory={setSelectedCategory}
        onAddPrompt={scrollToForm}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <main className="flex-1 min-w-0">
        <div className="max-w-[1400px] mx-auto">
          <TopNav
            activeTab={activeTab}
            onTabChange={setActiveTab}
            search={search}
            onSearchChange={setSearch}
            onOpenMobileMenu={() => setMobileOpen(true)}
            onNewPrompt={scrollToForm}
          />

          <div className="px-4 sm:px-6 lg:px-10 py-4 sm:py-6">
            <HeroFeature newCount={newCount} onBrowse={scrollToGrid} />
            <PromptGrid
              prompts={filtered}
              loading={loading}
              error={error}
              sort={sort}
              onSortChange={setSort}
              onRate={addRating}
              onReset={resetFilters}
              gridRef={gridRef}
            />
            <InstructionsSection />
            <CreatePromptForm ref={formRef} onCreate={create} />
            <Footer />
          </div>
        </div>
      </main>
    </div>
  );
}
