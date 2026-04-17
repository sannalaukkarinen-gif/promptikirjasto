import { useSyncExternalStore } from 'react';
import { repository } from './repository';
import type { NewPromptInput, Rating } from './types';

export function usePrompts() {
  const prompts = useSyncExternalStore(
    (listener) => repository.subscribe(listener),
    () => repository.list(),
    () => repository.list(),
  );

  return {
    prompts,
    create: (input: NewPromptInput) => repository.create(input),
    remove: (id: string) => repository.remove(id),
    addRating: (id: string, rating: Rating) => repository.addRating(id, rating),
  };
}
