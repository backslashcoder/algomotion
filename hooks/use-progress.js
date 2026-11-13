"use client";

import { useEffect } from "react";
import { useProgressStore } from "@/stores/progress-store";

/** Restore saved progress after hydration (once per mount). */
export function useProgressHydration() {
  useEffect(() => {
    Promise.resolve(useProgressStore.persist.rehydrate()).catch(() => {});
  }, []);
}
