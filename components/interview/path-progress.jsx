"use client";

import Link from "next/link";
import { CheckCircle2, Circle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useProgressHydration } from "@/hooks/use-progress";
import { useProgressStore } from "@/stores/progress-store";
import { QUESTION_DIFFICULTY_STYLES } from "@/lib/constants";
import { capitalize } from "@/lib/formatters";
import { cn } from "@/lib/utils";

/** Count of solved questions in a path, for cards (`variant="count"`) and the path page header. */
export function PathCount({ slugs }) {
  useProgressHydration();
  const solved = useProgressStore((s) => s.solved);
  const done = slugs.filter((slug) => solved[slug]).length;
  return (
    <span className="font-mono text-xs text-muted-foreground" data-testid="path-count">
      {done} / {slugs.length} solved
    </span>
  );
}

/** The day-by-day plan with live solved marks. `titles` maps slug to { title, difficulty }. */
export function PathDays({ days, titles }) {
  useProgressHydration();
  const solved = useProgressStore((s) => s.solved);
  return (
    <ol className="space-y-5">
      {days.map((day, index) => {
        const done = day.questions.filter((slug) => solved[slug]).length;
        return (
          <li key={day.title} className="rounded-xl border bg-surface p-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="font-semibold">
                <span className="mr-2 font-mono text-sm text-primary">Day {index + 1}</span>
                {day.title}
              </h2>
              <span className="font-mono text-xs text-muted-foreground">
                {done} / {day.questions.length}
              </span>
            </div>
            <p className="mt-1 text-sm text-muted-foreground">{day.focus}</p>
            <ul className="mt-3 divide-y">
              {day.questions.map((slug) => {
                const q = titles[slug];
                const isSolved = Boolean(solved[slug]);
                return (
                  <li key={slug}>
                    <Link href={`/interview/${slug}`} className="flex items-center gap-3 py-2 text-sm hover:text-primary">
                      {isSolved ? (
                        <CheckCircle2 className="size-4 shrink-0 text-viz-done" aria-label="Solved" />
                      ) : (
                        <Circle className="size-4 shrink-0 text-muted-foreground/50" aria-label="Not solved yet" />
                      )}
                      <span className="min-w-0 flex-1 font-medium">{q.title}</span>
                      <Badge variant="outline" className={cn(QUESTION_DIFFICULTY_STYLES[q.difficulty])}>
                        {capitalize(q.difficulty)}
                      </Badge>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </li>
        );
      })}
    </ol>
  );
}
