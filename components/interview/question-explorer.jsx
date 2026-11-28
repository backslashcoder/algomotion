"use client";

import { useId, useMemo, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Circle, Eye, Search, SearchX, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { RevisitPanel } from "@/components/interview/revisit-panel";
import { FilterGroup } from "@/components/algorithm-library/filter-group";
import { QUESTION_DIFFICULTIES, QUESTION_KINDS, TOPICS } from "@/data/interview/meta";
import { useProgressHydration } from "@/hooks/use-progress";
import { useProgressStore } from "@/stores/progress-store";
import { QUESTION_DIFFICULTY_STYLES } from "@/lib/constants";
import { capitalize } from "@/lib/formatters";
import { cn } from "@/lib/utils";

const matches = (q, query) => {
  const text = query.trim().toLowerCase();
  if (!text) return true;
  const haystack = `${q.title} ${q.pattern} ${q.summary} ${TOPICS[q.topic].label}`.toLowerCase();
  return text.split(/\s+/).every((term) => haystack.includes(term));
};

/** Searchable, filterable list of interview questions with locally saved progress. */
export function QuestionExplorer({ questions }) {
  useProgressHydration();
  const searchId = useId();
  const solved = useProgressStore((s) => s.solved);
  const [query, setQuery] = useState("");
  const [topic, setTopic] = useState("all");
  const [difficulty, setDifficulty] = useState("all");
  const [kind, setKind] = useState("all");
  const [onlyVisual, setOnlyVisual] = useState(false);

  const results = useMemo(
    () =>
      questions.filter(
        (q) =>
          matches(q, query) &&
          (topic === "all" || q.topic === topic) &&
          (difficulty === "all" || q.difficulty === difficulty) &&
          (kind === "all" || q.kind === kind) &&
          (!onlyVisual || q.hasVisualizer),
      ),
    [questions, query, topic, difficulty, kind, onlyVisual],
  );

  const solvedCount = questions.filter((q) => solved[q.slug]).length;
  const percent = Math.round((solvedCount / questions.length) * 100);
  const filtered = query || topic !== "all" || difficulty !== "all" || kind !== "all" || onlyVisual;

  function clear() {
    setQuery("");
    setTopic("all");
    setDifficulty("all");
    setKind("all");
    setOnlyVisual(false);
  }

  return (
    <div className="space-y-6">
      <RevisitPanel questions={questions} />
      <div className="rounded-xl border bg-surface p-4">
        <div className="mb-2 flex items-baseline justify-between text-sm">
          <span className="font-medium">Your progress</span>
          <span className="font-mono text-muted-foreground" data-testid="progress-label">
            {solvedCount} / {questions.length} solved
          </span>
        </div>
        <div
          role="progressbar"
          aria-label="Questions solved"
          aria-valuemin={0}
          aria-valuemax={questions.length}
          aria-valuenow={solvedCount}
          className="h-2 overflow-hidden rounded-full bg-muted"
        >
          <div
            className="h-full rounded-full bg-viz-done transition-all duration-500"
            style={{ width: `${percent}%` }}
          />
        </div>
        <p className="mt-2 text-xs text-muted-foreground">Saved in this browser only. No account needed.</p>
      </div>

      <div className="space-y-4 rounded-xl border bg-surface p-4">
        <div className="relative">
          <label htmlFor={searchId} className="sr-only">
            Search questions
          </label>
          <Search
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            id={searchId}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by title, pattern or topic: try “window”, “heap” or “rotated”"
            className="h-10 pl-9"
            autoComplete="off"
          />
        </div>
        <div className="flex flex-wrap gap-x-8 gap-y-4">
          <FilterGroup
            label="Topic"
            options={[{ id: "all", label: "All" }, ...Object.values(TOPICS).map((t) => ({ id: t.id, label: t.label }))]}
            value={topic}
            onChange={setTopic}
          />
          <FilterGroup
            label="Difficulty"
            options={[{ id: "all", label: "Any" }, ...QUESTION_DIFFICULTIES]}
            value={difficulty}
            onChange={setDifficulty}
          />
          <FilterGroup
            label="Type"
            options={[{ id: "all", label: "Any" }, ...QUESTION_KINDS]}
            value={kind}
            onChange={setKind}
          />
          <fieldset className="space-y-1.5">
            <legend className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Visualization
            </legend>
            <button
              type="button"
              aria-pressed={onlyVisual}
              onClick={() => setOnlyVisual((v) => !v)}
              className={cn(
                "inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-sm transition-colors",
                onlyVisual
                  ? "border-primary bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:border-foreground/30 hover:text-foreground",
              )}
            >
              <Eye className="size-3.5" aria-hidden="true" />
              Has a visualization
            </button>
          </fieldset>
        </div>
      </div>

      <div className="flex items-center justify-between text-sm text-muted-foreground">
        <p role="status" aria-live="polite" data-testid="question-count">
          {results.length} of {questions.length} questions
        </p>
        {filtered && (
          <Button variant="ghost" size="sm" onClick={clear}>
            <X data-icon="inline-start" aria-hidden="true" />
            Clear filters
          </Button>
        )}
      </div>

      {results.length > 0 ? (
        <ul className="divide-y rounded-xl border bg-surface" data-testid="question-list">
          {results.map((q) => {
            const isSolved = Boolean(solved[q.slug]);
            return (
              <li key={q.slug}>
                <Link
                  href={`/interview/${q.slug}`}
                  className="flex items-start gap-3 px-4 py-3.5 transition-colors first:rounded-t-xl last:rounded-b-xl hover:bg-surface-2/60"
                >
                  {isSolved ? (
                    <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-viz-done" aria-label="Solved" />
                  ) : (
                    <Circle className="mt-0.5 size-5 shrink-0 text-muted-foreground/50" aria-label="Not solved yet" />
                  )}
                  <span className="min-w-0 flex-1">
                    <span className="block font-medium leading-snug">{q.title}</span>
                    <span className="mt-0.5 block text-sm text-muted-foreground">{q.summary}</span>
                    <span className="mt-2 flex flex-wrap items-center gap-1.5">
                      <Badge variant="outline" className={cn(QUESTION_DIFFICULTY_STYLES[q.difficulty])}>
                        {capitalize(q.difficulty)}
                      </Badge>
                      {q.kind === "concept" && <Badge variant="outline">Concept</Badge>}
                      <Badge variant="outline">{TOPICS[q.topic].label}</Badge>
                      <span className="text-xs text-muted-foreground">{q.pattern}</span>
                      {q.hasVisualizer && (
                        <span className="inline-flex items-center gap-1 text-xs text-primary">
                          <Eye className="size-3.5" aria-hidden="true" />
                          Visualization
                        </span>
                      )}
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      ) : (
        <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed py-16 text-center">
          <SearchX className="size-8 text-muted-foreground" aria-hidden="true" />
          <h2 className="text-lg font-semibold">No questions match</h2>
          <p className="max-w-sm text-sm text-muted-foreground">
            Try a different keyword or remove a filter.
          </p>
          <Button variant="outline" onClick={clear}>
            Clear filters
          </Button>
        </div>
      )}
    </div>
  );
}
