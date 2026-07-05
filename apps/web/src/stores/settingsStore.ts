import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface SettingsState {
  language: 'zh-CN' | 'en-US';
  fontSize: 'small' | 'medium' | 'large';
  codeTheme: 'light' | 'dark';
  autoSave: boolean;
  streamResponse: boolean;
  showTokenCount: boolean;
  defaultModelId: string | null;

  setLanguage: (language: 'zh-CN' | 'en-US') => void;
  setFontSize: (fontSize: 'small' | 'medium' | 'large') => void;
  setCodeTheme: (codeTheme: 'light' | 'dark') => void;
  setAutoSave: (autoSave: boolean) => void;
  setStreamResponse: (streamResponse: boolean) => void;
  setShowTokenCount: (showTokenCount: boolean) => void;
  setDefaultModelId: (modelId: string | null) => void;
  resetSettings: () => void;
}

const defaultSettings = {
  language: 'zh-CN' as const,
  fontSize: 'medium' as const,
  codeTheme: 'dark' as const,
  autoSave: true,
  streamResponse: true,
  showTokenCount: true,
  defaultModelId: null,
};

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      ...defaultSettings,

      setLanguage: (language) => set({ language }),

      setFontSize: (fontSize) => set({ fontSize }),

      setCodeTheme: (codeTheme) => set({ codeTheme }),

      setAutoSave: (autoSave) => set({ autoSave }),

      setStreamResponse: (streamResponse) => set({ streamResponse }),

      setShowTokenCount: (showTokenCount) => set({ showTokenCount }),

      setDefaultModelId: (defaultModelId) => set({ defaultModelId }),

      resetSettings: () => set(defaultSettings),
    }),
    {
      name: 'settings-storage',
    },
  ),
);
