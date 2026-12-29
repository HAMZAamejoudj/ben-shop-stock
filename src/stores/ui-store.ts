import { create } from "zustand";
import { APP_CONFIG, type DatePresetId } from "@/lib/constants";

interface UIState {
  // Sidebar state
  sidebarCollapsed: boolean;
  setSidebarCollapsed: (collapsed: boolean) => void;
  toggleSidebar: () => void;

  // Mobile drawer
  mobileSidebarOpen: boolean;
  setMobileSidebarOpen: (open: boolean) => void;

  // Command palette
  commandOpen: boolean;
  setCommandOpen: (open: boolean) => void;
  toggleCommand: () => void;

  // Date filter
  selectedDatePreset: DatePresetId;
  setSelectedDatePreset: (preset: DatePresetId) => void;

  // Active store
  selectedStore: typeof APP_CONFIG.currentStore;
  setSelectedStore: (store: typeof APP_CONFIG.currentStore) => void;
}

export const useUIStore = create<UIState>((set) => ({
  // Initialize with false; client hydration hook can load from localStorage
  sidebarCollapsed: false,
  setSidebarCollapsed: (collapsed) => {
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem(APP_CONFIG.storageKeys.sidebarCollapsed, String(collapsed));
      } catch {
        // ignore localStorage errors
      }
    }
    set({ sidebarCollapsed: collapsed });
  },
  toggleSidebar: () =>
    set((state) => {
      const next = !state.sidebarCollapsed;
      if (typeof window !== "undefined") {
        try {
          localStorage.setItem(APP_CONFIG.storageKeys.sidebarCollapsed, String(next));
        } catch {
          // ignore
        }
      }
      return { sidebarCollapsed: next };
    }),

  mobileSidebarOpen: false,
  setMobileSidebarOpen: (open) => set({ mobileSidebarOpen: open }),

  commandOpen: false,
  setCommandOpen: (open) => set({ commandOpen: open }),
  toggleCommand: () => set((state) => ({ commandOpen: !state.commandOpen })),

  selectedDatePreset: "today",
  setSelectedDatePreset: (preset) => set({ selectedDatePreset: preset }),

  selectedStore: APP_CONFIG.currentStore,
  setSelectedStore: (store) => set({ selectedStore: store }),
}));
