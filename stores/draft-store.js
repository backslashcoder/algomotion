import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

/**
 * The learner's own code for each interview question (saved in this browser only).
 * Manual hydration like the other persisted stores: call `useDraftStore.persist.rehydrate()` in an effect.
 */
export const useDraftStore = create(
  persist(
    (set) => ({
      drafts: {}, // { [questionSlug]: code }
      setDraft: (slug, code) => set((state) => ({ drafts: { ...state.drafts, [slug]: code } })),
      clearDraft: (slug) =>
        set((state) => {
          const drafts = { ...state.drafts };
          delete drafts[slug];
          return { drafts };
        }),
    }),
    {
      name: "algomotion:drafts",
      version: 1,
      skipHydration: true,
      storage: createJSONStorage(() => {
        try {
          return window.localStorage;
        } catch {
          return { getItem: () => null, setItem: () => {}, removeItem: () => {} };
        }
      }),
      partialize: ({ drafts }) => ({ drafts }),
    },
  ),
);
