import { describe, expect, it } from "vitest";
import { QUESTIONS, getQuestion } from "@/data/interview";
import { STUDY_PATHS, getStudyPath, pathQuestionSlugs } from "@/data/interview/paths";

describe("study paths", () => {
  it("has unique ids and a one-week plan with 7 days", () => {
    const ids = STUDY_PATHS.map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(getStudyPath("one-week").days).toHaveLength(7);
  });

  it.each(STUDY_PATHS.map((p) => [p.id, p]))("%s only references real questions, with no repeats", (_id, path) => {
    const slugs = pathQuestionSlugs(path);
    for (const slug of slugs) expect(getQuestion(slug), slug).toBeDefined();
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const day of path.days) {
      expect(day.title).toBeTruthy();
      expect(day.focus).toBeTruthy();
      expect(day.questions.length).toBeGreaterThan(0);
    }
  });

  it("topic paths together cover every question in the bank", () => {
    const covered = new Set(STUDY_PATHS.filter((p) => p.id !== "one-week").flatMap(pathQuestionSlugs));
    expect(QUESTIONS.filter((q) => !covered.has(q.slug)).map((q) => q.slug)).toEqual([]);
  });
});
