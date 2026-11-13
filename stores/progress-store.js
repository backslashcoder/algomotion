import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

/**
 * Which interview questions the learner marked as solved. Stored only in this browser's
 * localStorage (no account). Hydration is manual so server and first client render match;
 * call `useProgressStore.persist.rehydrate()` from an effect (see hooks/use-progress.js).
 */
export const useProgressStore = create(
  persist(
    (set) => ({
      solved: {}, // { [questionSlug]: true }
      toggleSolved: (slug) =>
        set((state) => {
          const solved = { ...state.solved };
          if (solved[slug]) delete solved[slug];
          else solved[slug] = true;
          return { solved };
        }),
      clearProgress: () => set({ solved: {} }),
    }),
    {
      name: "algomotion:progress",
      version: 1,
      skipHydration: true,
      storage: createJSONStorage(() => {
        try {
          return window.localStorage;
        } catch {
          return { getItem: () => null, setItem: () => {}, removeItem: () => {} };
        }
      }),
      partialize: ({ solved }) => ({ solved }),
    },
  ),
);
