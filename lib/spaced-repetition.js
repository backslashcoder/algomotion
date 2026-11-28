/**
 * Spaced repetition for interview questions (a simple Leitner-style ladder, no account, no server).
 * A solved question is scheduled for review; "Remembered" moves it up the ladder (longer gap),
 * "Forgot" sends it back to the first rung.
 */
export const DAY_MS = 24 * 60 * 60 * 1000;
export const INTERVAL_DAYS = Object.freeze([1, 3, 7, 14, 30]);
export const MAX_STAGE = INTERVAL_DAYS.length - 1;

const dueAt = (stage, now) => now + INTERVAL_DAYS[stage] * DAY_MS;

/** First review, scheduled when a question is marked solved. */
export const firstReview = (now) => ({ stage: 0, due: dueAt(0, now), last: now });

/** The review after the learner answered "remembered" (true) or "forgot" (false). */
export function nextReview(review, remembered, now) {
  const stage = remembered ? Math.min((review?.stage ?? -1) + 1, MAX_STAGE) : 0;
  return { stage, due: dueAt(stage, now), last: now };
}

export const isDue = (review, now) => Boolean(review) && review.due <= now;

/** Days until due, rounded to the nearest day (negative when overdue). */
export const daysUntilDue = (review, now) => Math.round((review.due - now) / DAY_MS);

/**
 * Today's revisit list: due reviews first (most overdue first), then solved questions that have no
 * schedule yet (marked before reviews existed), then unsolved questions in list order.
 * Each entry carries a `reason` so the UI can say why it is suggested.
 */
export function buildRevisitList({ questions, solved, reviews, now, limit = 5 }) {
  const due = [];
  const unscheduled = [];
  const unsolved = [];
  for (const q of questions) {
    const review = reviews[q.slug];
    if (solved[q.slug]) {
      if (!review) unscheduled.push({ question: q, reason: "solved" });
      else if (isDue(review, now)) due.push({ question: q, reason: "due", due: review.due });
    } else {
      unsolved.push({ question: q, reason: "unsolved" });
    }
  }
  due.sort((a, b) => a.due - b.due);
  return [...due, ...unscheduled, ...unsolved].slice(0, limit);
}

/** Drop review entries for slugs that no longer exist or are no longer solved. */
export function pruneReviews(reviews, solved) {
  return Object.fromEntries(Object.entries(reviews ?? {}).filter(([slug]) => solved[slug]));
}
