"use client";

import { useState } from "react";
import { Lightbulb } from "lucide-react";
import { Button } from "@/components/ui/button";

/** Reveals hints one at a time so learners can try before looking at the next nudge. */
export function HintReveal({ hints }) {
  const [shown, setShown] = useState(0);
  const remaining = hints.length - shown;

  return (
    <div className="space-y-3">
      {shown > 0 && (
        <ol className="space-y-2" aria-live="polite">
          {hints.slice(0, shown).map((hint, i) => (
            <li
              key={hint}
              className="viz-fade-up flex gap-3 rounded-lg border bg-surface-2/50 px-3 py-2.5 text-sm leading-relaxed"
            >
              <span className="font-mono text-xs font-semibold text-primary">Hint {i + 1}</span>
              <span>{hint}</span>
            </li>
          ))}
        </ol>
      )}
      {remaining > 0 ? (
        <Button type="button" variant="outline" onClick={() => setShown((n) => n + 1)}>
          <Lightbulb data-icon="inline-start" aria-hidden="true" />
          {shown === 0 ? "Show a hint" : "Show the next hint"}
          <span className="text-xs text-muted-foreground">
            ({remaining} left)
          </span>
        </Button>
      ) : (
        <p className="text-sm text-muted-foreground">That’s every hint. Ready to look at the approach?</p>
      )}
    </div>
  );
}
