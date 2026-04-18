import { useCallback, useEffect, useState } from 'react';
import { repository } from './repository';
import type { NewPromptInput, Prompt, Rating } from './types';

type State = {
  prompts: Prompt[];
  loading: boolean;
  error: string | null;
};

export function usePrompts() {
  const [state, setState] = useState<State>({ prompts: [], loading: true, error: null });

  const refresh = useCallback(async () => {
    try {
      const data = await repository.list();
      setState({ prompts: data, loading: false, error: null });
    } catch (e) {
      setState((prev) => ({
        prompts: prev.prompts,
        loading: false,
        error: e instanceof Error ? e.message : 'Tuntematon virhe',
      }));
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const create = useCallback(
    async (input: NewPromptInput) => {
      await repository.create(input);
      await refresh();
    },
    [refresh],
  );

  const addRating = useCallback(
    async (id: string, rating: Rating) => {
      await repository.addRating(id, rating);
      await refresh();
    },
    [refresh],
  );

  return {
    prompts: state.prompts,
    loading: state.loading,
    error: state.error,
    create,
    addRating,
    refresh,
  };
}
