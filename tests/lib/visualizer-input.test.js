import { describe, it, expect, beforeEach } from "vitest";
import { decodeInput, encodeInput, mapArgsToInput, visualizerUrl, INPUT_MAPPERS } from "@/lib/visualizer-input";
import { useWorkspaceStore } from "@/stores/workspace-store";
import { usePlaybackStore } from "@/stores/playback-store";
import { getAlgorithm } from "@/algorithms/registry";
import { QUESTIONS } from "@/data/interview";

describe("encode / decode", () => {
  it("round-trips objects including unicode and nested data", () => {
    const input = { array: [3, -1, 2], target: 2, note: "héllo → 世界" };
    expect(decodeInput(encodeInput(input))).toEqual(input);
  });

  it("produces URL-safe tokens", () => {
    const token = encodeInput({ array: Array.from({ length: 30 }, (_, i) => i * 37) });
    expect(token).toMatch(/^[A-Za-z0-9_-]+$/);
  });

  it("returns null for garbage, non-objects and arrays", () => {
    for (const bad of ["%%%", "", "abc", encodeInput([1, 2]).slice(0, -1), btoa("not json"), btoa("5"), btoa("null")]) {
      expect(decodeInput(bad), bad).toBeNull();
    }
    expect(decodeInput(encodeInput([1, 2]))).toBeNull();
  });

  it("builds workspace URLs", () => {
    const url = visualizerUrl("binary-search", { array: [1, 2], target: 2 });
    expect(url.startsWith("/algorithms/binary-search?input=")).toBe(true);
    expect(decodeInput(url.split("input=")[1])).toEqual({ array: [1, 2], target: 2 });
  });
});

describe("argument mappers", () => {
  it("maps solve() arguments to visualizer input", () => {
    expect(mapArgsToInput("array", [[1, 2], 9])).toEqual({ array: [1, 2] });
    expect(mapArgsToInput("array-target", [[1, 2], 2])).toEqual({ array: [1, 2], target: 2 });
    expect(mapArgsToInput("array-k", [[1, 2, 3], 2])).toEqual({ array: [1, 2, 3], k: 2 });
    expect(mapArgsToInput("target-array", [7, [1, 2]])).toEqual({ array: [1, 2], target: 7 });
    expect(mapArgsToInput("intervals", [[[1, 2]]])).toEqual({ intervals: [[1, 2]] });
  });

  it("returns null for unknown mappers, missing arguments and non-arrays", () => {
    expect(mapArgsToInput("nope", [[1]])).toBeNull();
    expect(mapArgsToInput("array-target", [[1]])).toBeNull();
    expect(mapArgsToInput("array", "x")).toBeNull();
    expect(Object.keys(INPUT_MAPPERS).length).toBeGreaterThanOrEqual(5);
  });

  it("every question link with a mapper maps its own first test case to an input the algorithm accepts", () => {
    let checked = 0;
    for (const q of QUESTIONS) {
      for (const link of q.visualize) {
        if (!link.input) continue;
        const { args } = q.solution.tests[0];
        const mapped = mapArgsToInput(link.input, args);
        expect(mapped, `${q.slug} -> ${link.slug}`).not.toBeNull();
        const verdict = getAlgorithm(link.slug).input.validate(mapped);
        expect(verdict.ok, `${q.slug} -> ${link.slug}: ${verdict.errors?.join(" ")}`).toBe(true);
        checked += 1;
      }
    }
    expect(checked).toBeGreaterThanOrEqual(15);
  });
});

describe("workspace store: input from a link", () => {
  const workspace = () => useWorkspaceStore.getState();
  beforeEach(() => {
    workspace().close();
    usePlaybackStore.getState().unload();
    workspace().openAlgorithm("binary-search");
  });

  it("applies a valid shared input and says so", () => {
    const result = workspace().loadSharedInput(encodeInput({ array: [1, 3, 5, 7], target: 7 }));
    expect(result.ok).toBe(true);
    expect(workspace().input).toEqual({ array: [1, 3, 5, 7], target: 7 });
    expect(workspace().notice).toEqual({ kind: "info", message: "Loaded the input from the link." });
    expect(usePlaybackStore.getState()).toMatchObject({ status: "ready", stepIndex: 0 });
  });

  it("falls back to the default and explains when the token is malformed", () => {
    const before = workspace().input;
    expect(workspace().loadSharedInput("@@@").ok).toBe(false);
    expect(workspace().input).toBe(before);
    expect(workspace().notice.kind).toBe("error");
    expect(workspace().notice.message).toMatch(/couldn't be read/);
  });

  it("falls back and shows the validation message when the input is invalid for this algorithm", () => {
    const before = workspace().input;
    workspace().loadSharedInput(encodeInput({ array: [5, 1, 3], target: 3 })); // not sorted
    expect(workspace().input).toBe(before);
    expect(workspace().notice.kind).toBe("error");
    expect(workspace().notice.message).toMatch(/sorted in ascending order/);
    expect(workspace().error).toBeNull();
  });

  it("clears the notice when another algorithm opens or the workspace closes", () => {
    workspace().loadSharedInput("@@@");
    workspace().openAlgorithm("bubble-sort");
    expect(workspace().notice).toBeNull();
    workspace().loadSharedInput("@@@");
    workspace().dismissNotice();
    expect(workspace().notice).toBeNull();
  });
});
