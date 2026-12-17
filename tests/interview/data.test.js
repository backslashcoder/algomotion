import { describe, it, expect } from "vitest";
import {
  QUESTIONS,
  TOPICS,
  getNeighbours,
  getQuestion,
  listQuestionSlugs,
  questionsForAlgorithm,
  toClientQuestion,
  toListEntry,
} from "@/data/interview";
import { getAlgorithm } from "@/algorithms/registry";

describe("interview question bank", () => {
  it("contains unique slugs and titles", () => {
    expect(QUESTIONS.length).toBeGreaterThanOrEqual(87);
    expect(new Set(listQuestionSlugs()).size).toBe(QUESTIONS.length);
    expect(new Set(QUESTIONS.map((q) => q.title)).size).toBe(QUESTIONS.length);
  });

  it("covers every topic with the planned distribution", () => {
    const counts = {};
    for (const q of QUESTIONS) counts[q.topic] = (counts[q.topic] ?? 0) + 1;
    expect(counts).toEqual({
      sorting: 12,
      searching: 10,
      "two-pointers": 10,
      "sliding-window": 10,
      graphs: 8,
      "trees-heaps": 10,
      "dynamic-programming": 10,
      "stacks-hashing": 8,
      "graph-algorithms": 9,
    });
    Object.keys(counts).forEach((topic) => expect(TOPICS[topic]).toBeDefined());
    expect(Object.keys(TOPICS).sort()).toEqual(Object.keys(counts).sort());
  });

  it("mixes concept and coding questions across all difficulties", () => {
    const concepts = QUESTIONS.filter((q) => q.kind === "concept").length;
    expect(concepts).toBe(12);
    expect(QUESTIONS.filter((q) => q.kind === "coding")).toHaveLength(QUESTIONS.length - concepts);
    for (const level of ["easy", "medium", "hard"]) {
      expect(QUESTIONS.some((q) => q.difficulty === level)).toBe(true);
    }
  });

  it.each(QUESTIONS.map((q) => [q.slug, q]))("%s has the fields its kind requires", (_slug, q) => {
    for (const key of ["slug", "title", "kind", "topic", "difficulty", "pattern", "summary", "visualize"]) {
      expect(q[key], key).toBeDefined();
    }
    expect(q.slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
    expect(["easy", "medium", "hard"]).toContain(q.difficulty);
    expect(q.summary.length).toBeGreaterThan(20);
    expect(q.followUps?.length ?? 0).toBeGreaterThanOrEqual(1);

    if (q.kind === "concept") {
      expect(q.answer.short.length).toBeGreaterThan(60);
      expect(q.answer.points.length).toBeGreaterThanOrEqual(3);
      expect(q.visualize.length).toBeGreaterThanOrEqual(1);
      expect(q.solution).toBeUndefined();
    } else {
      expect(q.statement.length).toBeGreaterThan(40);
      expect(q.examples.length).toBeGreaterThanOrEqual(1);
      q.examples.forEach((e) => {
        expect(e.input).toBeTruthy();
        expect(e.output).toBeTruthy();
      });
      expect(q.hints.length).toBeGreaterThanOrEqual(2);
      expect(q.approach.length).toBeGreaterThanOrEqual(2);
      expect(q.pitfalls.length).toBeGreaterThanOrEqual(1);
      expect(q.complexity.time).toBeTruthy();
      expect(q.complexity.space).toBeTruthy();
      expect(q.solution.code).toMatch(/function solve\(/);
      expect(q.solution.tests.length).toBeGreaterThanOrEqual(4);
    }
  });

  it("every visualizer link points at a real algorithm and has a note", () => {
    for (const q of QUESTIONS) {
      for (const link of q.visualize) {
        expect(getAlgorithm(link.slug), `${q.slug} -> ${link.slug}`).not.toBeNull();
        expect(link.note.length).toBeGreaterThan(10);
      }
    }
  });

  it("the original interview topics are all linked to a visualization", () => {
    const linked = new Set(QUESTIONS.flatMap((q) => q.visualize.map((v) => v.slug)));
    for (const slug of [
      "bubble-sort", "insertion-sort", "merge-sort", "quick-sort", "binary-search", "lower-bound",
      "two-sum-sorted", "remove-duplicates", "dutch-national-flag", "sliding-window-max-sum",
      "min-size-subarray-sum", "kadane", "breadth-first-search",
    ]) {
      expect(linked.has(slug), slug).toBe(true);
      expect(questionsForAlgorithm(slug).length).toBeGreaterThanOrEqual(1);
    }
  });

  it("every question is linked to at least one visualization", () => {
    for (const q of QUESTIONS) expect(q.visualize.length, q.slug).toBeGreaterThanOrEqual(1);
  });

  it("lookup helpers work", () => {
    expect(getQuestion("two-sum-hash-map").title).toBe("Two Sum");
    expect(getQuestion("nope")).toBeNull();
    expect(getNeighbours(QUESTIONS[0].slug).prev).toBeNull();
    expect(getNeighbours(QUESTIONS[0].slug).next.slug).toBe(QUESTIONS[1].slug);
    expect(getNeighbours(QUESTIONS.at(-1).slug).next).toBeNull();
    expect(getNeighbours("nope")).toEqual({ prev: null, next: null });
  });

  it("client payloads never include test data and list entries are small", () => {
    const coding = QUESTIONS.find((q) => q.kind === "coding");
    expect(toClientQuestion(coding).solution).toEqual({ code: coding.solution.code });
    expect(toClientQuestion(QUESTIONS.find((q) => q.kind === "concept"))).not.toHaveProperty("solution");
    const entry = toListEntry(coding);
    expect(Object.keys(entry).sort()).toEqual(
      ["difficulty", "hasVisualizer", "kind", "pattern", "slug", "summary", "title", "topic"],
    );
  });
});
