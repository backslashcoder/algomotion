import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { firstReview, nextReview } from "@/lib/spaced-repetition";

/**
 * Interview progress: which questions are solved and when each is due for review.
 * Stored only in this browser's localStorage (no account). Hydration is manual so server and first
 * client render match; call `useProgressStore.persist.rehydrate()` from an effect (hooks/use-progress.js).
 *
 * Version 2 added `reviews`. Version 1 data ({ solved }) migrates with no reviews; those questions show
 * up in the revisit list as "solved, no schedule yet" until the learner answers once.
 */
export const useProgressStore = create(
  persist(
    (set) => ({
      solved: {}, // { [questionSlug]: true }
      reviews: {}, // { [questionSlug]: { stage, due, last } } (epoch ms)
      toggleSolved: (slug, now = Date.now()) =>
        set((state) => {
          const solved = { ...state.solved };
          const reviews = { ...state.reviews };
          if (solved[slug]) {
            delete solved[slug];
            delete reviews[slug];
          } else {
            solved[slug] = true;
            reviews[slug] = firstReview(now);
          }
          return { solved, reviews };
        }),
      /** Record a review answer. Also marks the question solved if it was not. */
      recordReview: (slug, remembered, now = Date.now()) =>
        set((state) => ({
          solved: { ...state.solved, [slug]: true },
          reviews: { ...state.reviews, [slug]: nextReview(state.reviews[slug], remembered, now) },
        })),
      clearProgress: () => set({ solved: {}, reviews: {} }),
    }),
    {
      name: "algomotion:progress",
      version: 2,
      skipHydration: true,
      migrate: (persisted, version) => {
        const solved = persisted?.solved && typeof persisted.solved === "object" ? persisted.solved : {};
        return { solved, reviews: version >= 2 && persisted?.reviews ? persisted.reviews : {} };
      },
      storage: createJSONStorage(() => {
        try {
          return window.localStorage;
        } catch {
          return { getItem: () => null, setItem: () => {}, removeItem: () => {} };
        }
      }),
      partialize: ({ solved, reviews }) => ({ solved, reviews }),
    },
  ),
);
