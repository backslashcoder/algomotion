"use client";

import { useState } from "react";
import { Brain, ThumbsDown, ThumbsUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useProgressHydration } from "@/hooks/use-progress";
import { useProgressStore } from "@/stores/progress-store";
import { INTERVAL_DAYS, daysUntilDue, isDue } from "@/lib/spaced-repetition";

/** "Do you still remember this?" controls shown on a question page once it is solved. */
export function ReviewButtons({ slug }) {
  useProgressHydration();
  const solved = useProgressStore((s) => Boolean(s.solved[slug]));
  const review = useProgressStore((s) => s.reviews[slug]);
  const recordReview = useProgressStore((s) => s.recordReview);
  const [now] = useState(() => Date.now());
  if (!solved) return null;

  const due = !review || isDue(review, now);
  const nextGap = INTERVAL_DAYS[Math.min((review?.stage ?? -1) + 1, INTERVAL_DAYS.length - 1)];

  return (
    <div className="flex flex-wrap items-center gap-3 rounded-lg border bg-surface-2/40 px-3 py-2.5 text-sm" data-testid="review-box">
      <Brain className="size-4 text-primary" aria-hidden="true" />
      {due ? (
        <>
          <span className="font-medium">Time to review. Could you solve this again?</span>
          <span className="flex gap-2">
            <Button type="button" size="sm" variant="secondary" onClick={() => recordReview(slug, true)}>
              <ThumbsUp data-icon="inline-start" aria-hidden="true" />
              Remembered (next in {nextGap}d)
            </Button>
            <Button type="button" size="sm" variant="outline" onClick={() => recordReview(slug, false)}>
              <ThumbsDown data-icon="inline-start" aria-hidden="true" />
              Forgot (tomorrow)
            </Button>
          </span>
        </>
      ) : (
        <span>
          Next review in <strong>{Math.max(daysUntilDue(review, now), 1)}</strong> day
          {daysUntilDue(review, now) > 1 ? "s" : ""}.
        </span>
      )}
    </div>
  );
}
