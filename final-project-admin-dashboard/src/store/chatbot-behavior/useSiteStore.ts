import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type Site = boolean;

interface SiteState {
  site: Site | null;
  setSite: (site: Site) => void;
  clearSite: () => void;
}

export const useSiteStore = create<SiteState>()(
  persist(
    (set) => ({
      site: null,
      setSite: (site) => set({ site }),
      clearSite: () => set({ site: null }),
    }),
    { name: 'site-storage' },
  ),
);
