import { panelFocus, stackPanel } from "../shared/panels";

const PAIRS = { ")": "(", "]": "[", "}": "{" };
const OPENERS = new Set(Object.values(PAIRS));
const MAX_LENGTH = 16;

const stackView = (stack) =>
  stackPanel(
    "stack",
    "Stack of unmatched opening brackets",
    stack.map(({ char, index }) => ({ id: `s${index}`, label: char, sub: `i=${index}` })),
    { empty: "empty", wide: true },
  );

export const validParentheses = {
  id: "valid-parentheses",
  slug: "valid-parentheses",
  name: "Valid Parentheses (Stack)",
  category: "data-structures",
  technique: "stack",
  difficulty: "beginner",
  keywords: ["stack", "brackets", "balanced", "parentheses", "matching", "lifo"],
  shortDescription:
    "Checks that every bracket is closed by the right type in the right order, using a stack of open brackets.",
  problem:
    "Given a string containing only ( ) [ ] { }, decide whether it is valid: every opening bracket must be closed by the same type of bracket, in the correct order.",
  whenToUse:
    "Any time you need to match the most recent unfinished thing: balanced brackets, nested HTML tags, expression parsing, undo stacks. A stack gives last-in-first-out access in O(1).",
  complexity: {
    time: { best: "O(1)", average: "O(n)", worst: "O(n)" },
    space: "O(n)",
  },
  visualization: {
    type: "array",
    config: {
      mode: "cells",
      legend: ["active", "compare", "sorted"],
      legendLabels: { active: "Opening bracket", compare: "Closing bracket", sorted: "Matched" },
    },
  },
  inputEditor: "fields",
  pseudocode: [
    { id: "proc", text: "procedure isValid(s)", indent: 0 },
    { id: "init", text: "stack ← []", indent: 1 },
    { id: "for", text: "for each character c in s", indent: 1 },
    { id: "push", text: "if c opens a bracket: push(c)", indent: 2 },
    { id: "match", text: "else if stack is empty or pop() ≠ match(c): return false", indent: 2 },
    { id: "done", text: "return stack is empty", indent: 1 },
  ],
  metrics: [
    { key: "pushes", label: "Pushes", description: "Opening brackets pushed onto the stack." },
    { key: "pops", label: "Pops", description: "Opening brackets popped when a closing bracket matched." },
  ],
  input: {
    defaultValue: { text: "{[()()]}" },
    limits: { minLength: 1, maxLength: MAX_LENGTH },
    fields: [
      {
        key: "text",
        label: "Brackets",
        kind: "text",
        placeholder: "{[()]}",
        help: `1–${MAX_LENGTH} characters from ( ) [ ] { }.`,
      },
    ],
    examples: [
      { label: "Valid, nested", build: () => ({ text: "([{}])" }) },
      { label: "Wrong order", build: () => ({ text: "([)]" }) },
      { label: "Unclosed", build: () => ({ text: "((()" }) },
      { label: "Extra closer", build: () => ({ text: "())" }) },
    ],
    validate(raw) {
      const text = typeof raw?.text === "string" ? raw.text.replace(/\s+/g, "") : "";
      const errors = [];
      if (text.length < 1) errors.push("Enter at least one bracket.");
      if (text.length > MAX_LENGTH) errors.push(`Use at most ${MAX_LENGTH} brackets (you entered ${text.length}).`);
      if (/[^()[\]{}]/.test(text)) errors.push("Only the characters ( ) [ ] { } are allowed.");
      return errors.length ? { ok: false, errors } : { ok: true, value: { text } };
    },
  },
  describeInput: ({ text }) =>
    `Check whether the bracket string ${text} is balanced. Opening brackets go on the stack; each closing bracket must match the one on top.`,
  createInitialState: ({ text }) => ({
    items: [...text].map((value, i) => ({ id: `e${i}`, value })),
    sorted: [],
    panels: [stackView([])],
  }),

  run({ text }, tracer) {
    const stack = [];
    const matched = [];

    for (let i = 0; i < text.length; i += 1) {
      const char = text[i];
      if (OPENERS.has(char)) {
        stack.push({ char, index: i });
        tracer.count("pushes");
        tracer.emit({
          type: "push",
          line: "push",
          explanation: `${char} opens a bracket, so push it onto the stack.`,
          patch: { panels: [stackView(stack)] },
          focus: { active: [i], pointers: { i }, panel: panelFocus("stack", [`s${i}`], "move") },
          variables: { i, char, "stack size": stack.length },
        });
        continue;
      }

      const top = stack[stack.length - 1];
      const expected = PAIRS[char];
      if (!top || top.char !== expected) {
        tracer.emit({
          type: "mismatch",
          line: "match",
          explanation: top
            ? `${char} must close ${expected}, but the top of the stack is ${top.char} (index ${top.index}). The brackets are interleaved, so the string is invalid.`
            : `${char} closes a bracket, but the stack is empty: there is nothing to match it. The string is invalid.`,
          focus: { comparing: top ? [top.index, i] : [i], pointers: { i }, ...(top ? { panel: panelFocus("stack", [`s${top.index}`], "compare") } : {}) },
          variables: { i, char, expected, top: top?.char ?? "none" },
        });
        tracer.emit({
          type: "complete",
          line: "match",
          explanation: `Invalid: ${text} is not balanced (failed at index ${i}).`,
          annotations: { valid: false },
        });
        return false;
      }

      stack.pop();
      matched.push(top.index, i);
      tracer.count("pops");
      tracer.emit({
        type: "match",
        line: "match",
        explanation: `${char} closes ${top.char} (index ${top.index}): they match, so pop the stack.`,
        patch: { sorted: [...matched], panels: [stackView(stack)] },
        focus: { comparing: [top.index, i], pointers: { i } },
        variables: { i, char, "stack size": stack.length },
      });
    }

    const valid = stack.length === 0;
    tracer.emit({
      type: "complete",
      line: "done",
      explanation: valid
        ? `Valid: every bracket was matched and the stack is empty.`
        : `Invalid: ${stack.length} opening bracket${stack.length === 1 ? " is" : "s are"} never closed (${stack.map((s) => s.char).join(" ")}).`,
      annotations: { valid },
    });
    return valid;
  },
};
