import { create } from 'zustand';
import type { Memory } from '../api/memory';

interface MemoryState {
  memories: Memory[];
  currentMemory: Memory | null;
  isLoading: boolean;
  error: string | null;
  searchResults: Memory[];
  filter: {
    agentId: string | null;
    type: 'short_term' | 'long_term' | 'episodic' | null;
  };

  setMemories: (memories: Memory[]) => void;
  setCurrentMemory: (memory: Memory | null) => void;
  addMemory: (memory: Memory) => void;
  updateMemory: (id: string, data: Partial<Memory>) => void;
  removeMemory: (id: string) => void;
  setSearchResults: (results: Memory[]) => void;
  setFilter: (filter: Partial<MemoryState['filter']>) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
}

export const useMemoryStore = create<MemoryState>((set) => ({
  memories: [],
  currentMemory: null,
  isLoading: false,
  error: null,
  searchResults: [],
  filter: {
    agentId: null,
    type: null,
  },

  setMemories: (memories) => set({ memories }),

  setCurrentMemory: (memory) => set({ currentMemory: memory }),

  addMemory: (memory) =>
    set((state) => ({ memories: [memory, ...state.memories] })),

  updateMemory: (id, data) =>
    set((state) => ({
      memories: state.memories.map((m) =>
        m.id === id ? { ...m, ...data } : m,
      ),
      currentMemory:
        state.currentMemory?.id === id
          ? { ...state.currentMemory, ...data }
          : state.currentMemory,
    })),

  removeMemory: (id) =>
    set((state) => ({
      memories: state.memories.filter((m) => m.id !== id),
      currentMemory: state.currentMemory?.id === id ? null : state.currentMemory,
    })),

  setSearchResults: (results) => set({ searchResults: results }),

  setFilter: (filter) =>
    set((state) => ({ filter: { ...state.filter, ...filter } })),

  setLoading: (loading) => set({ isLoading: loading }),

  setError: (error) => set({ error }),
}));
