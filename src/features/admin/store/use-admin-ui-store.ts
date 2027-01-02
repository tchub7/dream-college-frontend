import { create } from "zustand";
import { persist } from "zustand/middleware";

interface AdminUiState {
  sidebarCollapsed: boolean;
  mobileOpen: boolean;
  accessDenied: boolean;
  setSidebarCollapsed: (collapsed: boolean) => void;
  toggleSidebar: () => void;
  setMobileOpen: (open: boolean) => void;
  setAccessDenied: (denied: boolean) => void;
  resetTransient: () => void;
}

export const useAdminUiStore = create<AdminUiState>()(
  persist(
    (set) => ({
      sidebarCollapsed: false,
      mobileOpen: false,
      accessDenied: false,
      setSidebarCollapsed: (sidebarCollapsed) => set({ sidebarCollapsed }),
      toggleSidebar: () =>
        set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),
      setMobileOpen: (mobileOpen) => set({ mobileOpen }),
      setAccessDenied: (accessDenied) => set({ accessDenied }),
      resetTransient: () => set({ mobileOpen: false, accessDenied: false }),
    }),
    {
      name: "dream-college-admin-ui",
      partialize: (state) => ({ sidebarCollapsed: state.sidebarCollapsed }),
    },
  ),
);
