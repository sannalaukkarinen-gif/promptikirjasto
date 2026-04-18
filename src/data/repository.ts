import { supabase } from './supabaseClient';
import { computeAverage, type Language, type NewPromptInput, type Prompt, type Rating, type RiskClass, type TargetGroup, type Category } from './types';

/**
 * Repository abstraction. Currently backed by Supabase (shared Postgres
 * database). Anyone using the app reads/writes the same data.
 */
export type PromptRepository = {
  list(): Promise<Prompt[]>;
  create(input: NewPromptInput): Promise<Prompt>;
  addRating(id: string, rating: Rating): Promise<void>;
};

type PromptRow = {
  id: string;
  title: string;
  description: string;
  content: string;
  category: Category;
  risk_class: RiskClass;
  target_groups: TargetGroup[];
  language: Language;
  author: string | null;
  created_at: string;
  ratings: { rating: number }[] | null;
};

function rowToPrompt(row: PromptRow): Prompt {
  const ratings = (row.ratings ?? []).map((r) => r.rating as Rating);
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    content: row.content,
    category: row.category,
    riskClass: row.risk_class,
    targetGroups: row.target_groups,
    language: row.language,
    author: row.author ?? undefined,
    createdAt: row.created_at.slice(0, 10),
    source: 'seed',
    ratings,
    ratingAverage: computeAverage(ratings),
    ratingCount: ratings.length,
  };
}

class SupabaseRepository implements PromptRepository {
  async list(): Promise<Prompt[]> {
    const { data, error } = await supabase
      .from('prompts')
      .select('id,title,description,content,category,risk_class,target_groups,language,author,created_at,ratings(rating)')
      .order('created_at', { ascending: false });

    if (error) {
      // eslint-disable-next-line no-console
      console.error('Supabase list error:', error);
      throw new Error(error.message);
    }

    return (data as unknown as PromptRow[]).map(rowToPrompt);
  }

  async create(input: NewPromptInput): Promise<Prompt> {
    const id = `p-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const row = {
      id,
      title: input.title,
      description: input.description,
      content: input.content,
      category: input.category,
      risk_class: input.riskClass,
      target_groups: input.targetGroups,
      language: input.language,
      author: input.author ?? null,
    };

    const { data, error } = await supabase
      .from('prompts')
      .insert(row)
      .select('id,title,description,content,category,risk_class,target_groups,language,author,created_at,ratings(rating)')
      .single();

    if (error) {
      // eslint-disable-next-line no-console
      console.error('Supabase insert error:', error);
      throw new Error(error.message);
    }

    return rowToPrompt(data as unknown as PromptRow);
  }

  async addRating(id: string, rating: Rating): Promise<void> {
    const { error } = await supabase.from('ratings').insert({
      prompt_id: id,
      rating,
    });
    if (error) {
      // eslint-disable-next-line no-console
      console.error('Supabase rating error:', error);
      throw new Error(error.message);
    }
  }
}

export const repository: PromptRepository = new SupabaseRepository();
