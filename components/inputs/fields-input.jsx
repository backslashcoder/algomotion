"use client";

import { useId, useState } from "react";
import { Check, Dices, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FieldError } from "./field-error";
import { formatFields, parseFields } from "@/lib/field-parsers";

/**
 * Generic form editor driven by `definition.input.fields`:
 *   [{ key, label, kind: "text" | "int" | "int-list" | "int-pairs" | "select", placeholder?, help?, options? }]
 * Text is parsed into structured input; the definition's `validate` has the final say.
 * `definition.input.examples` ([{ label, build() }]) become example buttons.
 */
export function FieldsInput({ definition, input, onApply, onReset }) {
  const id = useId();
  const { fields, examples = [] } = definition.input;
  const [drafts, setDrafts] = useState(() => formatFields(fields, input));
  const [errors, setErrors] = useState([]);

  const [syncedInput, setSyncedInput] = useState(input);
  if (syncedInput !== input) {
    setSyncedInput(input);
    setDrafts(formatFields(fields, input));
    setErrors([]);
  }

  function submit(event) {
    event.preventDefault();
    const parsed = parseFields(fields, drafts);
    if (!parsed.ok) return setErrors(parsed.errors);
    const res = onApply(parsed.value);
    setErrors(res.ok ? [] : res.error.messages);
  }

  function applyExample(example) {
    const res = onApply(example.build());
    setErrors(res.ok ? [] : res.error.messages);
  }

  return (
    <form onSubmit={submit} className="space-y-3" noValidate>
      <div className="grid gap-3 sm:grid-cols-2">
        {fields.map((field) => {
          const fieldId = `${id}-${field.key}`;
          const wide = field.kind === "int-list" || field.kind === "int-pairs" || field.wide;
          return (
            <div key={field.key} className={wide ? "space-y-1.5 sm:col-span-2" : "space-y-1.5"}>
              <label htmlFor={fieldId} className="text-sm font-medium">
                {field.label}
              </label>
              {field.kind === "select" ? (
                <select
                  id={fieldId}
                  value={drafts[field.key]}
                  onChange={(e) => setDrafts((d) => ({ ...d, [field.key]: e.target.value }))}
                  className="h-9 w-full rounded-lg border border-input bg-background px-2.5 text-sm"
                >
                  {field.options.map((option) => (
                    <option key={option.id} value={option.id}>
                      {option.label}
                    </option>
                  ))}
                </select>
              ) : (
                <Input
                  id={fieldId}
                  value={drafts[field.key]}
                  onChange={(e) => setDrafts((d) => ({ ...d, [field.key]: e.target.value }))}
                  placeholder={field.placeholder}
                  className="font-mono"
                  autoComplete="off"
                  spellCheck={false}
                  aria-invalid={errors.length > 0}
                  aria-describedby={`${id}-error ${fieldId}-help`}
                />
              )}
              {field.help && (
                <p id={`${fieldId}-help`} className="text-xs text-muted-foreground">
                  {field.help}
                </p>
              )}
            </div>
          );
        })}
      </div>

      <div className="flex flex-wrap gap-2">
        <Button type="submit" size="lg">
          <Check data-icon="inline-start" aria-hidden="true" />
          Apply
        </Button>
        {examples.map((example, i) => (
          <Button key={example.label} type="button" variant="outline" size="lg" onClick={() => applyExample(example)}>
            {i === 0 && <Dices data-icon="inline-start" aria-hidden="true" />}
            {example.label}
          </Button>
        ))}
        <Button type="button" variant="ghost" size="lg" onClick={onReset}>
          <RotateCcw data-icon="inline-start" aria-hidden="true" />
          Default
        </Button>
      </div>
      <FieldError id={`${id}-error`} messages={errors} />
    </form>
  );
}
