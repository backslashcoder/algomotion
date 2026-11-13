"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";

/** Monospace code block with a copy button (clipboard errors are handled, never thrown). */
export function CodeBlock({ code, label = "Copy code" }) {
  const [state, setState] = useState("idle"); // idle | copied | failed

  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
      setState("copied");
    } catch {
      setState("failed");
    }
    setTimeout(() => setState("idle"), 1800);
  }

  return (
    <div className="relative rounded-lg border bg-background">
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={copy}
        aria-label={label}
        className="absolute right-2 top-2"
      >
        {state === "copied" ? (
          <Check data-icon="inline-start" className="text-viz-done" aria-hidden="true" />
        ) : (
          <Copy data-icon="inline-start" aria-hidden="true" />
        )}
        <span role="status">{state === "copied" ? "Copied" : state === "failed" ? "Copy failed" : "Copy"}</span>
      </Button>
      <pre className="overflow-x-auto p-4 pr-24 font-mono text-[13px] leading-6" tabIndex={0}>
        <code>{code}</code>
      </pre>
    </div>
  );
}
