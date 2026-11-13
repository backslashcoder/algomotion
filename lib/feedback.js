/**
 * Feedback submission via Web3Forms (https://web3forms.com): a hosted endpoint that emails
 * submissions to the address registered with the access key. No backend of our own.
 * The access key is designed to be public, so it lives in NEXT_PUBLIC_WEB3FORMS_KEY.
 */

export const WEB3FORMS_ENDPOINT = "https://api.web3forms.com/submit";

export const FEEDBACK_TYPES = Object.freeze([
  { id: "suggestion", label: "Suggestion", placeholder: "What would make AlgoMotion better for you?" },
  { id: "bug", label: "Bug report", placeholder: "What went wrong? What did you expect to happen?" },
  { id: "algorithm", label: "Algorithm request", placeholder: "Which algorithm would you like to see, and why?" },
]);

export const MESSAGE_LIMITS = Object.freeze({ min: 10, max: 2000 });
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Returns `{ ok, errors: { message?, email?, type? } }`. */
export function validateFeedback({ type, message, email }) {
  const errors = {};
  if (!FEEDBACK_TYPES.some((t) => t.id === type)) errors.type = "Choose a feedback type.";
  const text = (message ?? "").trim();
  if (text.length < MESSAGE_LIMITS.min) {
    errors.message = `Please write at least ${MESSAGE_LIMITS.min} characters so we can act on it.`;
  } else if (text.length > MESSAGE_LIMITS.max) {
    errors.message = `Please keep it under ${MESSAGE_LIMITS.max} characters (currently ${text.length}).`;
  }
  const mail = (email ?? "").trim();
  if (mail && !EMAIL_PATTERN.test(mail)) errors.email = "That email address doesn't look right.";
  return { ok: Object.keys(errors).length === 0, errors };
}

const truncate = (text, max) => (text.length > max ? `${text.slice(0, max - 1)}…` : text);

/**
 * Build the Web3Forms JSON payload. `context` (optional) describes what the user was looking at:
 * `{ page, algorithm, step, input }`; it is only added when the user agreed to include it.
 */
export function buildFeedbackPayload({ accessKey, type, message, email, context }) {
  const typeInfo = FEEDBACK_TYPES.find((t) => t.id === type);
  const text = message.trim();
  const lines = [text];
  if (context) {
    lines.push("", "--- Context (shared by the user) ---");
    if (context.page) lines.push(`Page: ${context.page}`);
    if (context.algorithm) lines.push(`Algorithm: ${context.algorithm}`);
    if (context.step) lines.push(`Step: ${context.step}`);
    if (context.input) lines.push(`Input: ${truncate(context.input, 1000)}`);
  }
  return {
    access_key: accessKey,
    subject: `[AlgoMotion] ${typeInfo.label}: ${truncate(text.replace(/\s+/g, " "), 60)}`,
    from_name: "AlgoMotion feedback",
    type: typeInfo.label,
    message: lines.join("\n"),
    ...(email?.trim() ? { email: email.trim() } : {}),
    // honeypot: real users never fill this; Web3Forms drops submissions where it is set
    botcheck: "",
  };
}

/**
 * Send feedback. Resolves to `{ ok: true }` or `{ ok: false, reason, message }` where reason is
 * "not-configured" | "network" | "rejected". Never throws.
 */
export async function submitFeedback(values, { accessKey, fetchImpl = fetch } = {}) {
  if (!accessKey) {
    return { ok: false, reason: "not-configured", message: "Feedback isn't set up on this deployment yet." };
  }
  try {
    const response = await fetchImpl(WEB3FORMS_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(buildFeedbackPayload({ ...values, accessKey })),
    });
    const data = await response.json().catch(() => ({}));
    if (response.ok && data.success) return { ok: true };
    return {
      ok: false,
      reason: "rejected",
      message: data.message || "The feedback service rejected the message. Please try again.",
    };
  } catch {
    return {
      ok: false,
      reason: "network",
      message: "Couldn't reach the feedback service. Check your connection and try again.",
    };
  }
}
