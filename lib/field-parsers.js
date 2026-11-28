/**
 * Parsers / formatters for the generic `fields` input editor. Each kind turns the text a person
 * typed into a structured value (or an error message) and back again.
 */

const INT = /^-?\d+$/;

function parseIntList(text) {
  const tokens = String(text ?? "").split(/[\s,;]+/).filter(Boolean);
  const bad = tokens.find((t) => !INT.test(t));
  if (bad) return { ok: false, error: `"${bad}" is not a whole number.` };
  return { ok: true, value: tokens.map(Number) };
}

/** "[1,3] [2,6]" / "1-3, 2-6" / "1:3 2:6" → [[1,3],[2,6]] (also used for union pairs "0-1, 2-3"). */
function parseIntPairs(text) {
  const source = String(text ?? "").trim();
  if (!source) return { ok: true, value: [] };
  const pairs = [];
  const pattern = /\[?\s*(-?\d+)\s*(?:,|:|-|–|>)\s*(-?\d+)\s*\]?/g;
  let consumed = 0;
  let match;
  while ((match = pattern.exec(source)) !== null) {
    const between = source.slice(consumed, match.index);
    if (/[^\s,;]/.test(between)) return { ok: false, error: `Couldn't read "${between.trim()}". Write pairs like [1,3] [2,6].` };
    pairs.push([Number(match[1]), Number(match[2])]);
    consumed = match.index + match[0].length;
  }
  if (/[^\s,;]/.test(source.slice(consumed))) {
    return { ok: false, error: `Couldn't read "${source.slice(consumed).trim()}". Write pairs like [1,3] [2,6].` };
  }
  return { ok: true, value: pairs };
}

export const FIELD_KINDS = {
  text: {
    parse: (text) => ({ ok: true, value: String(text ?? "") }),
    format: (value) => String(value ?? ""),
  },
  int: {
    parse: (text) =>
      INT.test(String(text ?? "").trim())
        ? { ok: true, value: Number(text) }
        : { ok: false, error: "Enter a whole number." },
    format: (value) => String(value ?? ""),
  },
  "int-list": {
    parse: parseIntList,
    format: (value) => (Array.isArray(value) ? value.join(", ") : ""),
  },
  "int-pairs": {
    parse: parseIntPairs,
    format: (value) => (Array.isArray(value) ? value.map(([a, b]) => `[${a},${b}]`).join(" ") : ""),
  },
  select: {
    parse: (text) => ({ ok: true, value: text }),
    format: (value) => String(value ?? ""),
  },
};

/** Parse every field; returns `{ ok, value }` or `{ ok: false, errors: string[] }`. */
export function parseFields(fields, drafts) {
  const value = {};
  const errors = [];
  for (const field of fields) {
    const kind = FIELD_KINDS[field.kind] ?? FIELD_KINDS.text;
    const result = kind.parse(drafts[field.key]);
    if (result.ok) value[field.key] = result.value;
    else errors.push(`${field.label}: ${result.error}`);
  }
  return errors.length ? { ok: false, errors } : { ok: true, value };
}

export function formatFields(fields, input) {
  return Object.fromEntries(
    fields.map((field) => [field.key, (FIELD_KINDS[field.kind] ?? FIELD_KINDS.text).format(input?.[field.key])]),
  );
}
