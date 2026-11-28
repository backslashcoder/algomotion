/**
 * Passing an input to an algorithm workspace through the URL: /algorithms/<slug>?input=<token>
 * The token is URL-safe base64 of the input JSON. The workspace validates it exactly like typed input,
 * so a bad or hand-edited token just shows a friendly message and falls back to the default example.
 */

export function encodeInput(input) {
  const json = JSON.stringify(input);
  const bytes = new TextEncoder().encode(json);
  let binary = "";
  bytes.forEach((b) => {
    binary += String.fromCharCode(b);
  });
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

/** Returns the decoded object, or null when the token is malformed. */
export function decodeInput(token) {
  try {
    const padded = String(token).replace(/-/g, "+").replace(/_/g, "/");
    const binary = atob(padded + "=".repeat((4 - (padded.length % 4)) % 4));
    const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
    const value = JSON.parse(new TextDecoder().decode(bytes));
    return value !== null && typeof value === "object" && !Array.isArray(value) ? value : null;
  } catch {
    return null;
  }
}

/**
 * Convert the argument list of a question's `solve(...)` into a visualizer input.
 * Mapper ids are referenced from data/interview (`visualize[].input`).
 */
export const INPUT_MAPPERS = Object.freeze({
  array: ([array]) => ({ array }),
  "array-target": ([array, target]) => ({ array, target }),
  "array-k": ([array, k]) => ({ array, k }),
  "target-array": ([target, array]) => ({ array, target }),
  intervals: ([intervals]) => ({ intervals }),
});

export function mapArgsToInput(mapperId, args) {
  const mapper = INPUT_MAPPERS[mapperId];
  if (!mapper || !Array.isArray(args)) return null;
  try {
    const input = mapper(args);
    return Object.values(input).some((v) => v === undefined) ? null : input;
  } catch {
    return null;
  }
}

export const visualizerUrl = (slug, input) => `/algorithms/${slug}?input=${encodeInput(input)}`;
