"use client";

import { CheckCircle2, Circle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useProgressHydration } from "@/hooks/use-progress";
import { useProgressStore } from "@/stores/progress-store";
import { cn } from "@/lib/utils";

/** Marks a question as solved (saved in localStorage only). */
export function SolvedToggle({ slug }) {
  useProgressHydration();
  const solved = useProgressStore((s) => Boolean(s.solved[slug]));
  const toggleSolved = useProgressStore((s) => s.toggleSolved);

  return (
    <Button
      type="button"
      variant={solved ? "secondary" : "outline"}
      size="lg"
      aria-pressed={solved}
      onClick={() => toggleSolved(slug)}
      className={cn(solved && "text-viz-done")}
    >
      {solved ? (
        <CheckCircle2 data-icon="inline-start" aria-hidden="true" />
      ) : (
        <Circle data-icon="inline-start" aria-hidden="true" />
      )}
      {solved ? "Solved" : "Mark as solved"}
    </Button>
  );
}
