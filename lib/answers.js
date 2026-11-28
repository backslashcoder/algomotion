/**
 * Comparing a learner's answer with the expected answer.
 * Values are compared through canonical JSON, which also folds -0 into 0.
 * mode "unordered-nested": the outer list and every inner list are compared as sets of sorted rows
 * (for answers like 3Sum where order does not matter).
 */
export function canonicalAnswer(value, mode) {
  if (mode === "unordered-nested" && Array.isArray(value)) {
    return JSON.stringify(
      value
        .map((row) => (Array.isArray(row) ? [...row].sort((a, b) => a - b) : row))
        .sort((a, b) => JSON.stringify(a).localeCompare(JSON.stringify(b))),
    );
  }
  return stringify(value);
}

function stringify(value) {
  if (value === undefined) return "undefined";
  if (typeof value === "number" && !Number.isFinite(value)) return String(value);
  return JSON.stringify(value, (_, v) => {
    if (typeof v === "number" && !Number.isFinite(v)) return String(v);
    if (v instanceof Map) return { map: [...v] };
    if (v instanceof Set) return { set: [...v] };
    return v;
  });
}

export const answersMatch = (actual, expected, mode) =>
  canonicalAnswer(actual, mode) === canonicalAnswer(expected, mode);

/** Short human-readable rendering of a value for result tables. */
export function describeValue(value) {
  const text = stringify(value) ?? "undefined";
  return text.length > 160 ? `${text.slice(0, 159)}…` : text;
}
