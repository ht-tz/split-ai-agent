import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface SidebarState {
  collapsed: boolean;
  width: number;
  activePanel: string | null;

  toggleCollapsed: () => void;
  setCollapsed: (collapsed: boolean) => void;
  setWidth: (width: number) => void;
  setActivePanel: (panel: string | null) => void;
}

export const useSidebarStore = create<SidebarState>()(
  persist(
    (set) => ({
      collapsed: false,
      width: 280,
      activePanel: null,

      toggleCollapsed: () =>
        set((state) => ({ collapsed: !state.collapsed })),

      setCollapsed: (collapsed) => set({ collapsed }),

      setWidth: (width) => set({ width: Math.min(Math.max(width, 200), 480) }),

      setActivePanel: (activePanel) => set({ activePanel }),
    }),
    {
      name: 'sidebar-storage',
      partialize: (state) => ({
        collapsed: state.collapsed,
        width: state.width,
      }),
    },
  ),
);
