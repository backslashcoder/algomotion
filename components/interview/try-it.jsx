"use client";

import { useEffect, useId, useMemo, useState } from "react";
import Link from "next/link";
import { CheckCircle2, ExternalLink, Loader2, Play, RotateCcw, ShieldCheck, Undo2, Wand2, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { runInSandbox } from "@/lib/sandbox";
import { answersMatch, describeValue } from "@/lib/answers";
import { mapArgsToInput, visualizerUrl } from "@/lib/visualizer-input";
import { useDraftStore } from "@/stores/draft-store";
import { cn } from "@/lib/utils";

export function starterFor(referenceCode) {
  const params = /function solve\(([^)]*)\)/.exec(referenceCode)?.[1]?.trim() ?? "";
  return `function solve(${params}) {\n  // write your solution here\n  \n}\n`;
}

const TIMEOUT_MS = 3000;

/**
 * Try-it editor: write code, run it against the question's tests or against your own input.
 * Code runs in a Web Worker with a time limit (lib/sandbox.js), never on the page itself.
 * `runner` is injectable for tests.
 */
export function TryIt({ slug, referenceCode, tests, compare, links = [], runner = runInSandbox }) {
  const id = useId();
  const starter = useMemo(() => starterFor(referenceCode), [referenceCode]);
  const draft = useDraftStore((s) => s.drafts[slug]);
  const setDraft = useDraftStore((s) => s.setDraft);
  const clearDraft = useDraftStore((s) => s.clearDraft);
  const code = draft ?? starter;

  const [argsText, setArgsText] = useState(() => JSON.stringify(tests[0].args));
  const [argsError, setArgsError] = useState("");
  const [running, setRunning] = useState(false);
  const [outcome, setOutcome] = useState(null); // { kind: "tests" | "custom", response, ... }
  const [previous, setPrevious] = useState(null); // code before "insert reference solution"
  const [releaseTab, setReleaseTab] = useState(false);

  useEffect(() => {
    Promise.resolve(useDraftStore.persist.rehydrate()).catch(() => {});
  }, []);

  async function runTests() {
    setRunning(true);
    setOutcome(null);
    const response = await runner({ code, cases: tests.map(({ args }) => ({ args })) }, { timeoutMs: TIMEOUT_MS });
    const rows =
      response.status === "ok"
        ? response.results.map((result, i) => ({
            ...result,
            args: tests[i].args,
            expected: tests[i].expected,
            pass: result.ok && answersMatch(result.value, tests[i].expected, compare),
          }))
        : [];
    setOutcome({ kind: "tests", response, rows });
    setRunning(false);
  }

  async function runCustom() {
    let args;
    try {
      args = JSON.parse(argsText);
      if (!Array.isArray(args)) throw new Error("not an array");
    } catch {
      setArgsError("Write the arguments as a JSON array, for example [[1, 2, 3], 5] for solve(nums, target).");
      return;
    }
    setArgsError("");
    setRunning(true);
    setOutcome(null);
    const response = await runner({ code, cases: [{ args }] }, { timeoutMs: TIMEOUT_MS });
    setOutcome({ kind: "custom", response, args });
    setRunning(false);
  }

  function onKeyDown(event) {
    if (event.key === "Escape") {
      setReleaseTab(true); // next Tab moves focus away instead of indenting
      return;
    }
    if (event.key === "Tab" && !event.shiftKey && !releaseTab) {
      event.preventDefault();
      const el = event.currentTarget;
      const { selectionStart: start, selectionEnd: end } = el;
      setDraft(slug, `${code.slice(0, start)}  ${code.slice(end)}`);
      requestAnimationFrame(() => {
        el.selectionStart = start + 2;
        el.selectionEnd = start + 2;
      });
      return;
    }
    if (event.key !== "Tab") setReleaseTab(false);
  }

  const passed = outcome?.kind === "tests" ? outcome.rows.filter((r) => r.pass).length : 0;

  return (
    <div className="space-y-4" data-testid="try-it">
      <div className="space-y-1.5">
        <label htmlFor={`${id}-code`} className="text-sm font-medium">
          Your solution (JavaScript)
        </label>
        <textarea
          id={`${id}-code`}
          value={code}
          onChange={(e) => setDraft(slug, e.target.value)}
          onKeyDown={onKeyDown}
          rows={Math.min(Math.max(code.split("\n").length + 1, 8), 22)}
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          className="w-full resize-y rounded-lg border border-input bg-background p-3 font-mono text-[13px] leading-6 outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
          aria-describedby={`${id}-hint`}
        />
        <p id={`${id}-hint`} className="flex items-start gap-1.5 text-xs text-muted-foreground">
          <ShieldCheck className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
          <span>
            Runs in an isolated Web Worker with a {TIMEOUT_MS / 1000}s time limit; nothing leaves your browser. Tab indents; press
            Esc then Tab to move focus away. Your code is saved in this browser.
          </span>
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        <Button type="button" size="lg" onClick={runTests} disabled={running}>
          {running ? <Loader2 data-icon="inline-start" className="animate-spin" aria-hidden="true" /> : <Play data-icon="inline-start" aria-hidden="true" />}
          Run {tests.length} tests
        </Button>
        <Button
          type="button"
          variant="outline"
          size="lg"
          onClick={() => {
            setPrevious(code);
            setDraft(slug, starter);
          }}
        >
          <RotateCcw data-icon="inline-start" aria-hidden="true" />
          Reset to starter
        </Button>
        <Button
          type="button"
          variant="outline"
          size="lg"
          onClick={() => {
            setPrevious(code);
            setDraft(slug, referenceCode);
          }}
        >
          <Wand2 data-icon="inline-start" aria-hidden="true" />
          Insert reference solution
        </Button>
        {previous !== null && (
          <Button
            type="button"
            variant="ghost"
            size="lg"
            onClick={() => {
              if (previous === starter) clearDraft(slug);
              else setDraft(slug, previous);
              setPrevious(null);
            }}
          >
            <Undo2 data-icon="inline-start" aria-hidden="true" />
            Undo
          </Button>
        )}
      </div>

      <div className="space-y-1.5 rounded-lg border bg-surface-2/40 p-3">
        <label htmlFor={`${id}-args`} className="text-sm font-medium">
          Try your own input
        </label>
        <p className="text-xs text-muted-foreground">
          The arguments of <code className="font-mono">solve</code> as a JSON array.
        </p>
        <div className="flex flex-wrap gap-2">
          <input
            id={`${id}-args`}
            value={argsText}
            onChange={(e) => setArgsText(e.target.value)}
            spellCheck={false}
            className="h-9 min-w-0 flex-1 rounded-lg border border-input bg-background px-2.5 font-mono text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
            aria-invalid={Boolean(argsError)}
            aria-describedby={`${id}-args-error`}
          />
          <Button type="button" variant="secondary" size="lg" onClick={runCustom} disabled={running}>
            Run on my input
          </Button>
        </div>
        <p id={`${id}-args-error`} role={argsError ? "alert" : undefined} className="text-xs text-destructive">
          {argsError}
        </p>
      </div>

      <div aria-live="polite" data-testid="try-it-results">
        {outcome && <Results outcome={outcome} passed={passed} links={links} />}
      </div>
    </div>
  );
}

function Results({ outcome, passed, links }) {
  const { response } = outcome;
  if (response.status === "compile-error") {
    return <Banner tone="error" title="Your code didn't compile" detail={response.message} />;
  }
  if (response.status === "timeout") {
    return (
      <Banner
        tone="error"
        title={`Time limit exceeded (${response.timeoutMs / 1000}s)`}
        detail="The code ran too long, probably an infinite loop or a very slow approach. The sandbox was stopped; your page is fine."
      />
    );
  }
  if (response.status !== "ok") {
    return <Banner tone="error" title="The sandbox couldn't run your code" detail={response.message} />;
  }

  if (outcome.kind === "custom") {
    const [result] = response.results;
    const mapped = links
      .filter((l) => l.input)
      .map((l) => ({ ...l, mapped: mapArgsToInput(l.input, outcome.args) }))
      .filter((l) => l.mapped);
    return (
      <div className="space-y-3 rounded-lg border p-3">
        <h3 className="text-sm font-semibold">Result on your input</h3>
        {result.ok ? (
          <p className="break-words font-mono text-sm" data-testid="custom-result">
            solve(…) → <span className="text-primary">{describeValue(result.value)}</span>
            <span className="ml-2 text-xs text-muted-foreground">{result.ms.toFixed(1)} ms</span>
          </p>
        ) : (
          <p className="font-mono text-sm text-destructive" data-testid="custom-result">
            Error: {result.error}
          </p>
        )}
        <Logs logs={result.logs} />
        {mapped.length > 0 && (
          <div className="flex flex-wrap gap-2 border-t pt-3">
            {mapped.map((l) => (
              <Link
                key={l.slug}
                href={visualizerUrl(l.slug, l.mapped)}
                className="inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-sm hover:bg-surface-2/60"
              >
                <ExternalLink className="size-3.5" aria-hidden="true" />
                Watch this input in {l.name}
              </Link>
            ))}
          </div>
        )}
      </div>
    );
  }

  const total = outcome.rows.length;
  const allPassed = passed === total;
  return (
    <div className="space-y-3 rounded-lg border p-3">
      <h3 className={cn("flex items-center gap-2 text-sm font-semibold", allPassed ? "text-viz-done" : "text-foreground")}>
        {allPassed ? <CheckCircle2 className="size-4" aria-hidden="true" /> : <XCircle className="size-4 text-destructive" aria-hidden="true" />}
        {passed} / {total} tests passed{allPassed ? ". Nice work!" : ""}
      </h3>
      <ul className="space-y-2">
        {outcome.rows.map((row, i) => (
          <li key={i} className="rounded-md border bg-surface-2/40 p-2.5 text-sm" data-pass={row.pass}>
            <div className="flex items-center gap-2 font-medium">
              {row.pass ? <CheckCircle2 className="size-4 text-viz-done" aria-label="Passed" /> : <XCircle className="size-4 text-destructive" aria-label="Failed" />}
              Test {i + 1}
              <span className="ml-auto font-mono text-xs font-normal text-muted-foreground">{row.ms.toFixed(1)} ms</span>
            </div>
            <dl className="mt-1.5 grid grid-cols-[auto_1fr] gap-x-3 gap-y-0.5 font-mono text-xs">
              <dt className="text-muted-foreground">Input</dt>
              <dd className="break-all">{row.args.map((a) => describeValue(a)).join(", ")}</dd>
              <dt className="text-muted-foreground">Expected</dt>
              <dd className="break-all">{describeValue(row.expected)}</dd>
              <dt className="text-muted-foreground">Got</dt>
              <dd className={cn("break-all", !row.pass && "text-destructive")}>{row.ok ? describeValue(row.value) : `Error: ${row.error}`}</dd>
            </dl>
            <Logs logs={row.logs} />
          </li>
        ))}
      </ul>
    </div>
  );
}

function Logs({ logs }) {
  if (!logs?.length) return null;
  return (
    <details className="mt-1.5 text-xs">
      <summary className="cursor-pointer text-muted-foreground">console output ({logs.length})</summary>
      <pre className="mt-1 max-h-32 overflow-auto rounded bg-background p-2 font-mono">{logs.join("\n")}</pre>
    </details>
  );
}

function Banner({ tone, title, detail }) {
  return (
    <div
      role="alert"
      className={cn(
        "rounded-lg border px-3 py-2.5 text-sm",
        tone === "error" ? "border-destructive/40 bg-destructive/10" : "border-viz-done/40 bg-viz-done/10",
      )}
    >
      <p className="font-semibold">{title}</p>
      {detail && <p className="mt-0.5 break-words font-mono text-xs text-muted-foreground">{detail}</p>}
    </div>
  );
}
