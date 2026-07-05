import { create } from 'zustand';
import type { Prompt, PromptVersion } from '../api/prompt';

interface PromptState {
  prompts: Prompt[];
  currentPrompt: Prompt | null;
  versions: PromptVersion[];
  isLoading: boolean;
  error: string | null;
  filter: {
    category: string | null;
  };

  setPrompts: (prompts: Prompt[]) => void;
  setCurrentPrompt: (prompt: Prompt | null) => void;
  addPrompt: (prompt: Prompt) => void;
  updatePrompt: (id: string, data: Partial<Prompt>) => void;
  removePrompt: (id: string) => void;
  setVersions: (versions: PromptVersion[]) => void;
  setFilter: (filter: Partial<PromptState['filter']>) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
}

export const usePromptStore = create<PromptState>((set) => ({
  prompts: [],
  currentPrompt: null,
  versions: [],
  isLoading: false,
  error: null,
  filter: {
    category: null,
  },

  setPrompts: (prompts) => set({ prompts }),

  setCurrentPrompt: (prompt) => set({ currentPrompt: prompt }),

  addPrompt: (prompt) =>
    set((state) => ({ prompts: [prompt, ...state.prompts] })),

  updatePrompt: (id, data) =>
    set((state) => ({
      prompts: state.prompts.map((p) =>
        p.id === id ? { ...p, ...data } : p,
      ),
      currentPrompt:
        state.currentPrompt?.id === id
          ? { ...state.currentPrompt, ...data }
          : state.currentPrompt,
    })),

  removePrompt: (id) =>
    set((state) => ({
      prompts: state.prompts.filter((p) => p.id !== id),
      currentPrompt: state.currentPrompt?.id === id ? null : state.currentPrompt,
    })),

  setVersions: (versions) => set({ versions }),

  setFilter: (filter) =>
    set((state) => ({ filter: { ...state.filter, ...filter } })),

  setLoading: (loading) => set({ isLoading: loading }),

  setError: (error) => set({ error }),
}));
