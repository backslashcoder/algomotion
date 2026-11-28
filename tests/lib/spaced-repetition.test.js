import { describe, expect, it } from "vitest";
import {
  DAY_MS, INTERVAL_DAYS, MAX_STAGE, buildRevisitList, daysUntilDue, firstReview, isDue, nextReview, pruneReviews,
} from "@/lib/spaced-repetition";

const NOW = 1_700_000_000_000;

describe("spaced repetition", () => {
  it("schedules the first review one day out", () => {
    expect(firstReview(NOW)).toEqual({ stage: 0, due: NOW + DAY_MS, last: NOW });
  });

  it("climbs the ladder on 'remembered' and caps at the last rung", () => {
    let review = firstReview(NOW);
    const seen = [];
    for (let i = 0; i < 7; i++) {
      review = nextReview(review, true, NOW);
      seen.push(review.stage);
    }
    expect(seen).toEqual([1, 2, 3, 4, 4, 4, 4]);
    expect(review.due).toBe(NOW + INTERVAL_DAYS[MAX_STAGE] * DAY_MS);
  });

  it("resets to the first rung on 'forgot'", () => {
    const review = nextReview({ stage: 3, due: 0, last: 0 }, false, NOW);
    expect(review).toEqual({ stage: 0, due: NOW + DAY_MS, last: NOW });
  });

  it("treats a missing review as starting from the first rung", () => {
    expect(nextReview(undefined, true, NOW).stage).toBe(0);
  });

  it("reports due and overdue state", () => {
    const review = { stage: 0, due: NOW + 2 * DAY_MS, last: NOW };
    expect(isDue(review, NOW)).toBe(false);
    expect(isDue(review, NOW + 2 * DAY_MS)).toBe(true);
    expect(isDue(undefined, NOW)).toBe(false);
    expect(daysUntilDue(review, NOW)).toBe(2);
  });

  describe("buildRevisitList", () => {
    const questions = ["a", "b", "c", "d", "e", "f", "g"].map((slug) => ({ slug }));
    const slugsOf = (list) => list.map((x) => x.question.slug);

    it("orders due (most overdue first), then unscheduled solved, then unsolved; limit 5", () => {
      const list = buildRevisitList({
        questions,
        solved: { a: true, b: true, c: true, d: true },
        reviews: {
          a: { stage: 0, due: NOW - DAY_MS, last: 0 },
          b: { stage: 0, due: NOW - 3 * DAY_MS, last: 0 },
          c: { stage: 0, due: NOW + DAY_MS, last: 0 }, // not due
        },
        now: NOW,
      });
      expect(slugsOf(list)).toEqual(["b", "a", "d", "e", "f"]);
      expect(list.map((x) => x.reason)).toEqual(["due", "due", "solved", "unsolved", "unsolved"]);
    });

    it("is empty when everything is solved and nothing is due", () => {
      const solved = Object.fromEntries(questions.map((q) => [q.slug, true]));
      const reviews = Object.fromEntries(questions.map((q) => [q.slug, firstReview(NOW)]));
      expect(buildRevisitList({ questions, solved, reviews, now: NOW })).toEqual([]);
    });
  });

  it("prunes reviews for questions that are not solved", () => {
    expect(pruneReviews({ a: {}, b: {} }, { a: true })).toEqual({ a: {} });
  });
});
