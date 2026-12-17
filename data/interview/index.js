import { sortingQuestions } from "./sorting";
import { searchingQuestions } from "./searching";
import { twoPointerQuestions } from "./two-pointers";
import { slidingWindowQuestions } from "./sliding-window";
import { graphQuestions } from "./graphs";
import { treeHeapQuestions } from "./trees-heaps";
import { dpQuestions } from "./dp";
import { stackHashQuestions } from "./stacks-hashing";
import { graphAlgorithmQuestions } from "./graph-algorithms";

/**
 * Interview question bank
 * -----------------------
 * A curated set of classic interview questions for the topics AlgoMotion visualizes.
 * It is a reading list of well-known problems, not a ranking by any company's statistics.
 *
 * Question schema (plain data, so it can be passed to client components):
 *   slug, title, kind: "coding" | "concept", topic, difficulty: "easy" | "medium" | "hard",
 *   pattern, summary, visualize: [{ slug, note }]   // slug of an algorithm in algorithms/registry.js
 *   concept: answer: { short, points[] }
 *   coding:  statement, examples[{ input, output, note? }], hints[], approach[], complexity{ time, space },
 *            pitfalls[], followUps[], solution: { code, tests: [{ args, expected }] }
 *            (every solution's code must define `solve(...)`; tests/interview/solutions.test.js executes it)
 *   optional: compare: "unordered-nested" for answers whose order is not significant.
 */

export { TOPICS, QUESTION_DIFFICULTIES, QUESTION_KINDS } from "./meta";

export const QUESTIONS = Object.freeze([
  ...sortingQuestions,
  ...searchingQuestions,
  ...twoPointerQuestions,
  ...slidingWindowQuestions,
  ...graphQuestions,
  ...treeHeapQuestions,
  ...dpQuestions,
  ...stackHashQuestions,
  ...graphAlgorithmQuestions,
]);

const bySlug = new Map();
for (const question of QUESTIONS) {
  if (bySlug.has(question.slug)) throw new Error(`Duplicate interview question slug: ${question.slug}`);
  bySlug.set(question.slug, question);
}

export function getQuestion(slug) {
  return bySlug.get(slug) ?? null;
}

export function listQuestionSlugs() {
  return QUESTIONS.map((q) => q.slug);
}

/** Previous / next question in the bank (null at the ends). */
export function getNeighbours(slug) {
  const index = QUESTIONS.findIndex((q) => q.slug === slug);
  return {
    prev: index > 0 ? QUESTIONS[index - 1] : null,
    next: index >= 0 && index < QUESTIONS.length - 1 ? QUESTIONS[index + 1] : null,
  };
}

/** Questions whose explanation is linked to the algorithm with this slug (for the algorithm page). */
export function questionsForAlgorithm(algorithmSlug) {
  return QUESTIONS.filter((q) => q.visualize.some((v) => v.slug === algorithmSlug));
}

/** The parts of a question that are safe and useful to ship to the browser (no test data). */
export function toClientQuestion(question) {
  const { solution, ...rest } = question;
  return solution ? { ...rest, solution: { code: solution.code } } : rest;
}

/** Lightweight list entries for the explorer (no long text). */
export function toListEntry(q) {
  return {
    slug: q.slug,
    title: q.title,
    kind: q.kind,
    topic: q.topic,
    difficulty: q.difficulty,
    pattern: q.pattern,
    summary: q.summary,
    hasVisualizer: q.visualize.length > 0,
  };
}
