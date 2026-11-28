"use client";

import { useState } from "react";
import Link from "next/link";
import { RefreshCw } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useProgressHydration } from "@/hooks/use-progress";
import { useProgressStore } from "@/stores/progress-store";
import { buildRevisitList } from "@/lib/spaced-repetition";
import { QUESTION_DIFFICULTY_STYLES } from "@/lib/constants";
import { capitalize } from "@/lib/formatters";
import { TOPICS } from "@/data/interview/meta";
import { cn } from "@/lib/utils";

const REASONS = {
  due: "Due for review",
  solved: "Solved earlier, review it",
  unsolved: "Not solved yet",
};

/** "Revisit these 5": due reviews first, then unsolved questions. */
export function RevisitPanel({ questions }) {
  useProgressHydration();
  const solved = useProgressStore((s) => s.solved);
  const reviews = useProgressStore((s) => s.reviews);
  // Reviews are empty until hydration, so `now` cannot change the first render and cannot cause a mismatch.
  const [now] = useState(() => Date.now());
  const list = buildRevisitList({ questions, solved, reviews, now, limit: 5 });
  if (list.length === 0) return null;
  const dueCount = list.filter((x) => x.reason !== "unsolved").length;

  return (
    <section aria-labelledby="revisit-heading" className="rounded-xl border bg-surface p-4" data-testid="revisit-panel">
      <h2 id="revisit-heading" className="flex items-center gap-2 font-semibold">
        <RefreshCw className="size-4 text-primary" aria-hidden="true" />
        Revisit these {list.length}
      </h2>
      <p className="mt-0.5 text-sm text-muted-foreground">
        {dueCount > 0
          ? `${dueCount} due for review, based on when you solved them. Reviews come back after 1, 3, 7, 14 and 30 days.`
          : "Nothing is due yet. Here are questions you haven't solved."}
      </p>
      <ul className="mt-3 divide-y">
        {list.map(({ question: q, reason }) => (
          <li key={q.slug}>
            <Link href={`/interview/${q.slug}`} className="flex flex-wrap items-center gap-2 py-2 text-sm hover:text-primary">
              <span className="min-w-0 flex-1 font-medium">{q.title}</span>
              <Badge variant="outline" className={cn(QUESTION_DIFFICULTY_STYLES[q.difficulty])}>
                {capitalize(q.difficulty)}
              </Badge>
              <span className="text-xs text-muted-foreground">
                {TOPICS[q.topic].label} · {REASONS[reason]}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
