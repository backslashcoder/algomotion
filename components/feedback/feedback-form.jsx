"use client";

import { useId, useState } from "react";
import { CheckCircle2, Loader2, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DialogClose, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { FieldError } from "@/components/inputs/field-error";
import { getAlgorithm } from "@/algorithms/registry";
import { usePlaybackStore } from "@/stores/playback-store";
import { useWorkspaceStore } from "@/stores/workspace-store";
import {
  FEEDBACK_TYPES,
  MESSAGE_LIMITS,
  submitFeedback,
  validateFeedback,
} from "@/lib/feedback";
import { cn } from "@/lib/utils";

const ACCESS_KEY = process.env.NEXT_PUBLIC_WEB3FORMS_KEY;

/** Feedback form shown inside the dialog. Posts directly to Web3Forms; no backend of ours. */
export function FeedbackForm({ accessKey = ACCESS_KEY, fetchImpl }) {
  const id = useId();
  const slug = useWorkspaceStore((s) => s.slug);
  const input = useWorkspaceStore((s) => s.input);
  const stepIndex = usePlaybackStore((s) => s.stepIndex);
  const totalSteps = usePlaybackStore((s) => s.totalSteps);
  const algorithm = slug ? getAlgorithm(slug) : null;

  const [type, setType] = useState("suggestion");
  const [message, setMessage] = useState("");
  const [email, setEmail] = useState("");
  const [includeContext, setIncludeContext] = useState(true);
  const [trap, setTrap] = useState(false); // honeypot, hidden from people
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState("idle"); // idle | sending | success | error
  const [failure, setFailure] = useState("");

  const typeInfo = FEEDBACK_TYPES.find((t) => t.id === type);
  const contextSummary = algorithm
    ? `${algorithm.name} · step ${stepIndex + 1} of ${totalSteps}`
    : null;

  async function onSubmit(event) {
    event.preventDefault();
    if (status === "sending") return;
    const check = validateFeedback({ type, message, email });
    setErrors(check.errors);
    if (!check.ok) return;
    if (trap) {
      setStatus("success"); // a bot filled the hidden field: pretend it worked, send nothing
      return;
    }

    setStatus("sending");
    setFailure("");
    const context =
      includeContext && algorithm
        ? {
            page: window.location.pathname,
            algorithm: algorithm.name,
            step: `${stepIndex + 1} of ${totalSteps}`,
            input: JSON.stringify(input),
          }
        : { page: window.location.pathname };
    const result = await submitFeedback(
      { type, message, email, context },
      { accessKey, fetchImpl },
    );
    if (result.ok) {
      setStatus("success");
    } else {
      setFailure(result.message);
      setStatus("error");
    }
  }

  if (status === "success") {
    return (
      <div className="flex flex-col items-center gap-3 py-6 text-center" role="status">
        <CheckCircle2 className="size-10 text-viz-done" aria-hidden="true" />
        <DialogTitle>Thank you!</DialogTitle>
        <DialogDescription>
          Your feedback was sent. Every message is read, and requests help decide what gets built next.
        </DialogDescription>
        <DialogClose render={<Button size="lg" className="mt-2" />}>Close</DialogClose>
      </div>
    );
  }

  const sending = status === "sending";
  const remaining = MESSAGE_LIMITS.max - message.length;

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-4">
      <DialogHeader>
        <DialogTitle>Send feedback</DialogTitle>
        <DialogDescription>
          Found a bug, have an idea, or want an algorithm added? Tell us. No account needed.
        </DialogDescription>
      </DialogHeader>

      {!accessKey && (
        <p
          role="alert"
          className="rounded-md border border-viz-active/40 bg-viz-active/10 px-3 py-2 text-sm"
        >
          Feedback isn’t configured on this deployment yet (missing access key).
        </p>
      )}

      <fieldset className="space-y-1.5">
        <legend className="text-sm font-medium">What kind of feedback?</legend>
        <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label="Feedback type">
          {FEEDBACK_TYPES.map((t) => (
            <button
              key={t.id}
              type="button"
              role="radio"
              aria-checked={type === t.id}
              onClick={() => setType(t.id)}
              className={cn(
                "h-8 rounded-full border px-3 text-sm transition-colors",
                type === t.id
                  ? "border-primary bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:border-foreground/30 hover:text-foreground",
              )}
            >
              {t.label}
            </button>
          ))}
        </div>
      </fieldset>

      <div className="space-y-1.5">
        <label htmlFor={`${id}-message`} className="text-sm font-medium">
          Your message
        </label>
        <textarea
          id={`${id}-message`}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          rows={5}
          placeholder={typeInfo.placeholder}
          aria-invalid={Boolean(errors.message)}
          aria-describedby={`${id}-message-error ${id}-count`}
          className="min-h-28 w-full resize-y rounded-lg border border-input bg-transparent px-2.5 py-2 text-base outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive"
        />
        <div className="flex justify-between gap-3 text-xs text-muted-foreground">
          <span id={`${id}-message-error`} className="text-destructive" role={errors.message ? "alert" : undefined}>
            {errors.message}
          </span>
          <span id={`${id}-count`} className={cn(remaining < 0 && "text-destructive")}>
            {remaining} characters left
          </span>
        </div>
      </div>

      <div className="space-y-1.5">
        <label htmlFor={`${id}-email`} className="text-sm font-medium">
          Email <span className="font-normal text-muted-foreground">(optional, only if you want a reply)</span>
        </label>
        <Input
          id={`${id}-email`}
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          autoComplete="email"
          placeholder="you@example.com"
          aria-invalid={Boolean(errors.email)}
          aria-describedby={`${id}-email-error`}
        />
        <FieldError id={`${id}-email-error`} messages={errors.email ? [errors.email] : []} />
      </div>

      {contextSummary && (
        <label className="flex cursor-pointer items-start gap-2 rounded-lg border bg-surface-2/50 p-3 text-sm">
          <input
            type="checkbox"
            checked={includeContext}
            onChange={(e) => setIncludeContext(e.target.checked)}
            className="mt-0.5 size-4 accent-[var(--primary)]"
          />
          <span>
            Include what I’m looking at
            <span className="block text-xs text-muted-foreground">
              {contextSummary} and the current input are attached to help us reproduce issues.
            </span>
          </span>
        </label>
      )}

      {/* honeypot: invisible to people and screen readers, tempting to bots */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>
          Do not check this box
          <input
            type="checkbox"
            name="botcheck"
            tabIndex={-1}
            checked={trap}
            onChange={(e) => setTrap(e.target.checked)}
          />
        </label>
      </div>

      {status === "error" && <FieldError id={`${id}-failure`} messages={[failure]} />}

      <div className="flex items-center justify-between gap-3">
        <p className="text-xs text-muted-foreground">
          Sent securely via Web3Forms. We don’t track you.
        </p>
        <Button type="submit" size="lg" disabled={sending || !accessKey}>
          {sending ? (
            <Loader2 data-icon="inline-start" className="animate-spin" aria-hidden="true" />
          ) : (
            <Send data-icon="inline-start" aria-hidden="true" />
          )}
          {sending ? "Sending…" : status === "error" ? "Try again" : "Send"}
        </Button>
      </div>
    </form>
  );
}
