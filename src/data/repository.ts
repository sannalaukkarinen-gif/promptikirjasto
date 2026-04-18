import { computeAverage, type NewPromptInput, type Prompt, type Rating } from './types';
import { SEED_PROMPTS } from './seedPrompts';

/**
 * Repository abstraction: swap this implementation to move from LocalStorage
 * to Supabase/Postgres without touching the UI.
 *
 * Contract:
 *   list(): Prompt[]
 *   create(input): Prompt
 *   remove(id): void            // only local prompts
 *   addRating(id, rating): Prompt
 */
export type PromptRepository = {
  list(): Prompt[];
  create(input: NewPromptInput): Prompt;
  remove(id: string): void;
  addRating(id: string, rating: Rating): Prompt | null;
  subscribe(listener: () => void): () => void;
};

const STORAGE_KEY = 'promptlib.db.v1';
const RATINGS_KEY = 'promptlib.ratings.v1';

type LocalState = {
  prompts: Prompt[];
};

type RatingsOverlay = Record<string, Rating[]>;

function safeParse<T>(value: string | null, fallback: T): T {
  if (!value) return fallback;
  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
}

function loadLocal(): LocalState {
  if (typeof window === 'undefined') return { prompts: [] };
  return safeParse<LocalState>(window.localStorage.getItem(STORAGE_KEY), { prompts: [] });
}

function saveLocal(state: LocalState) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (e) {
    // eslint-disable-next-line no-console
    console.warn('LocalStorage write failed (prompts):', e);
  }
}

function loadRatings(): RatingsOverlay {
  if (typeof window === 'undefined') return {};
  return safeParse<RatingsOverlay>(window.localStorage.getItem(RATINGS_KEY), {});
}

function saveRatings(overlay: RatingsOverlay) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(RATINGS_KEY, JSON.stringify(overlay));
  } catch (e) {
    // eslint-disable-next-line no-console
    console.warn('LocalStorage write failed (ratings):', e);
  }
}

function applyRatingsOverlay(prompt: Prompt, overlay: RatingsOverlay): Prompt {
  const extra = overlay[prompt.id] ?? [];
  if (extra.length === 0) return prompt;
  const merged = [...prompt.ratings, ...extra];
  return {
    ...prompt,
    ratings: merged,
    ratingCount: merged.length,
    ratingAverage: computeAverage(merged),
  };
}

class LocalStorageRepository implements PromptRepository {
  private listeners = new Set<() => void>();
  private cachedSnapshot: Prompt[] | null = null;

  private notify() {
    this.cachedSnapshot = null;
    this.listeners.forEach((l) => l());
  }

  list(): Prompt[] {
    if (this.cachedSnapshot) return this.cachedSnapshot;
    const { prompts } = loadLocal();
    const overlay = loadRatings();
    this.cachedSnapshot = [...SEED_PROMPTS, ...prompts].map((p) => applyRatingsOverlay(p, overlay));
    return this.cachedSnapshot;
  }

  create(input: NewPromptInput): Prompt {
    const now = new Date();
    const id = `local-${now.getTime()}-${Math.random().toString(36).slice(2, 8)}`;
    const prompt: Prompt = {
      ...input,
      id,
      ratings: [],
      ratingAverage: 0,
      ratingCount: 0,
      createdAt: now.toISOString().slice(0, 10),
      source: 'local',
    };
    const state = loadLocal();
    state.prompts = [prompt, ...state.prompts];
    saveLocal(state);
    this.notify();
    return prompt;
  }

  remove(id: string): void {
    const state = loadLocal();
    state.prompts = state.prompts.filter((p) => p.id !== id);
    saveLocal(state);
    const overlay = loadRatings();
    delete overlay[id];
    saveRatings(overlay);
    this.notify();
  }

  addRating(id: string, rating: Rating): Prompt | null {
    const overlay = loadRatings();
    overlay[id] = [...(overlay[id] ?? []), rating];
    saveRatings(overlay);
    this.notify();
    return this.list().find((p) => p.id === id) ?? null;
  }

  subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }
}

export const repository: PromptRepository = new LocalStorageRepository();
