import { create } from "zustand";
import { APP_CONFIG, type DatePresetId } from "@/lib/constants";
import type { AppLocale } from "@/lib/i18n";
import type { DateRangeValue } from "@/components/ui/date-range-picker";

interface UIState {
  // Language / Locale
  locale: AppLocale;
  setLocale: (locale: AppLocale) => void;
  toggleLocale: () => void;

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
  dashboardDateRange: DateRangeValue | null;
  setDashboardDateRange: (range: DateRangeValue | null) => void;

  // Active store
  selectedStore: typeof APP_CONFIG.currentStore;
  setSelectedStore: (store: typeof APP_CONFIG.currentStore) => void;
}

export const useUIStore = create<UIState>((set) => ({
  locale: "fr",
  setLocale: (locale) => {
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem(APP_CONFIG.storageKeys.locale, locale);
      } catch {
        // ignore localStorage errors
      }
    }
    set({ locale });
  },
  toggleLocale: () =>
    set((state) => {
      const next: AppLocale = state.locale === "fr" ? "darija" : "fr";
      if (typeof window !== "undefined") {
        try {
          localStorage.setItem(APP_CONFIG.storageKeys.locale, next);
        } catch {
          // ignore
        }
      }
      return { locale: next };
    }),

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
  dashboardDateRange: null,
  setDashboardDateRange: (range) => {
    if (!range) {
      set({ dashboardDateRange: null, selectedDatePreset: "today" });
      return;
    }
    const diffDays =
      Math.round(
        (new Date(range.to).getTime() - new Date(range.from).getTime()) /
          86400000
      ) + 1;
    const preset: DatePresetId =
      diffDays <= 1 ? "today" : diffDays <= 7 ? "7days" : "30days";
    set({ dashboardDateRange: range, selectedDatePreset: preset });
  },

  selectedStore: APP_CONFIG.currentStore,
  setSelectedStore: (store) => set({ selectedStore: store }),
}));
