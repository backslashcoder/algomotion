import { describe, it, expect } from "vitest";
import { QUESTIONS } from "@/data/interview";

/** Compile the exact code string that is shown to learners. */
function compile(code) {
  return new Function(`${code}\nreturn solve;`)();
}

const canonical = (value, mode) => {
  if (mode === "unordered-nested" && Array.isArray(value)) {
    return JSON.stringify(
      value.map((row) => [...row].sort((a, b) => a - b)).sort((a, b) => JSON.stringify(a).localeCompare(JSON.stringify(b))),
    );
  }
  return JSON.stringify(value); // also folds -0 into 0
};

const coding = QUESTIONS.filter((q) => q.kind === "coding");

describe("every displayed solution is correct", () => {
  it.each(coding.map((q) => [q.title, q]))("%s", (_title, q) => {
    const solve = compile(q.solution.code);
    expect(typeof solve).toBe("function");
    expect(q.solution.tests.length).toBeGreaterThanOrEqual(4);
    for (const { args, expected } of q.solution.tests) {
      const actual = solve(...structuredClone(args));
      expect(canonical(actual, q.compare), `${q.slug}(${JSON.stringify(args)})`).toBe(canonical(expected, q.compare));
    }
  });
});

// ---- brute-force cross-checks for the trickier solutions ----
function mulberry32(seed) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rnd = mulberry32(99);
const randArray = (len, lo, hi) => Array.from({ length: len }, () => lo + Math.floor(rnd() * (hi - lo + 1)));
const randLen = (max) => Math.floor(rnd() * (max + 1));
const solver = (slug) => compile(QUESTIONS.find((q) => q.slug === slug).solution.code);

describe("brute-force agreement", () => {
  it("kth largest", () => {
    const solve = solver("kth-largest-element");
    for (let t = 0; t < 300; t += 1) {
      const nums = randArray(1 + randLen(12), -5, 9);
      const k = 1 + Math.floor(rnd() * nums.length);
      expect(solve(nums, k)).toBe([...nums].sort((a, b) => b - a)[k - 1]);
    }
  });

  it("count inversions", () => {
    const solve = solver("count-inversions");
    for (let t = 0; t < 300; t += 1) {
      const nums = randArray(randLen(14), 0, 6);
      let expected = 0;
      for (let i = 0; i < nums.length; i += 1) for (let j = i + 1; j < nums.length; j += 1) if (nums[i] > nums[j]) expected += 1;
      expect(solve(nums)).toBe(expected);
    }
  });

  it("merge intervals covers the same points as the input", () => {
    const solve = solver("merge-intervals");
    for (let t = 0; t < 300; t += 1) {
      const intervals = Array.from({ length: randLen(6) }, () => {
        const a = randArray(1, 0, 20)[0];
        return [a, a + randArray(1, 0, 6)[0]];
      });
      const merged = solve(intervals);
      for (let i = 1; i < merged.length; i += 1) expect(merged[i][0]).toBeGreaterThan(merged[i - 1][1]);
      for (let x = 0; x <= 27; x += 1) {
        const inInput = intervals.some(([s, e]) => s <= x && x <= e);
        const inMerged = merged.some(([s, e]) => s <= x && x <= e);
        expect(inMerged).toBe(inInput);
      }
    }
  });

  it("3Sum finds exactly the unique zero-sum triplets", () => {
    const solve = solver("three-sum");
    for (let t = 0; t < 300; t += 1) {
      const nums = randArray(randLen(10), -4, 4);
      const expected = new Set();
      for (let i = 0; i < nums.length; i += 1)
        for (let j = i + 1; j < nums.length; j += 1)
          for (let k = j + 1; k < nums.length; k += 1)
            if (nums[i] + nums[j] + nums[k] === 0) expected.add(JSON.stringify([nums[i], nums[j], nums[k]].sort((a, b) => a - b)));
      const actual = solve(nums).map((row) => JSON.stringify([...row].sort((a, b) => a - b)));
      expect(new Set(actual).size).toBe(actual.length);
      expect(new Set(actual)).toEqual(expected);
    }
  });

  it("container with most water, trapping rain water", () => {
    const water = solver("container-with-most-water");
    const rain = solver("trapping-rain-water");
    for (let t = 0; t < 300; t += 1) {
      const h = randArray(2 + randLen(8), 0, 9);
      let best = 0;
      for (let i = 0; i < h.length; i += 1) for (let j = i + 1; j < h.length; j += 1) best = Math.max(best, (j - i) * Math.min(h[i], h[j]));
      expect(water(h)).toBe(best);
      let trapped = 0;
      for (let i = 0; i < h.length; i += 1) {
        trapped += Math.max(0, Math.min(Math.max(...h.slice(0, i + 1)), Math.max(...h.slice(i))) - h[i]);
      }
      expect(rain(h)).toBe(trapped);
    }
  });

  it("maximum subarray, subarray sum equals k, product except self", () => {
    const kadane = solver("maximum-subarray");
    const subSum = solver("subarray-sum-equals-k");
    const product = solver("product-except-self");
    for (let t = 0; t < 300; t += 1) {
      const nums = randArray(1 + randLen(9), -6, 6);
      let max = -Infinity;
      let equalK = 0;
      const k = randArray(1, -5, 5)[0];
      for (let s = 0; s < nums.length; s += 1) {
        let sum = 0;
        for (let e = s; e < nums.length; e += 1) {
          sum += nums[e];
          max = Math.max(max, sum);
          if (sum === k) equalK += 1;
        }
      }
      expect(kadane(nums)).toBe(max);
      expect(subSum(nums, k)).toBe(equalK);
      const expected = nums.map((_, i) => nums.reduce((p, x, j) => (j === i ? p : p * x), 1));
      expect(JSON.stringify(product(nums))).toBe(JSON.stringify(expected));
    }
  });

  it("minimum size subarray sum, sliding window maximum, max average", () => {
    const minLen = solver("minimum-size-subarray-sum");
    const windowMax = solver("sliding-window-maximum");
    const maxAvg = solver("maximum-average-subarray");
    for (let t = 0; t < 300; t += 1) {
      const nums = randArray(1 + randLen(10), 1, 8);
      const target = 1 + Math.floor(rnd() * 30);
      let best = 0;
      for (let s = 0; s < nums.length; s += 1) {
        let sum = 0;
        for (let e = s; e < nums.length; e += 1) {
          sum += nums[e];
          if (sum >= target) {
            if (best === 0 || e - s + 1 < best) best = e - s + 1;
            break;
          }
        }
      }
      expect(minLen(target, nums)).toBe(best);

      const k = 1 + Math.floor(rnd() * nums.length);
      const maxes = [];
      let bestSum = -Infinity;
      for (let s = 0; s + k <= nums.length; s += 1) {
        const window = nums.slice(s, s + k);
        maxes.push(Math.max(...window));
        bestSum = Math.max(bestSum, window.reduce((a, b) => a + b, 0));
      }
      expect(windowMax(nums, k)).toEqual(maxes);
      expect(maxAvg(nums, k)).toBeCloseTo(bestSum / k, 10);
    }
  });

  it("string windows", () => {
    const longest = solver("longest-substring-without-repeating");
    const replace = solver("longest-repeating-character-replacement");
    const perm = solver("permutation-in-string");
    const letters = (len, alphabet) => Array.from({ length: len }, () => alphabet[Math.floor(rnd() * alphabet.length)]).join("");
    for (let t = 0; t < 300; t += 1) {
      const s = letters(randLen(10), "abc");
      let best = 0;
      for (let i = 0; i < s.length; i += 1)
        for (let j = i + 1; j <= s.length; j += 1) if (new Set(s.slice(i, j)).size === j - i) best = Math.max(best, j - i);
      expect(longest(s)).toBe(best);

      const u = letters(randLen(9), "ABC");
      const k = Math.floor(rnd() * 3);
      let bestReplace = 0;
      for (let i = 0; i < u.length; i += 1) {
        for (let j = i + 1; j <= u.length; j += 1) {
          const sub = u.slice(i, j);
          const top = Math.max(...["A", "B", "C"].map((c) => sub.split(c).length - 1));
          if (sub.length - top <= k) bestReplace = Math.max(bestReplace, sub.length);
        }
      }
      expect(replace(u, k)).toBe(bestReplace);

      const s1 = letters(1 + randLen(3), "abc");
      const s2 = letters(randLen(8), "abc");
      const sorted = (x) => [...x].sort().join("");
      let found = false;
      for (let i = 0; i + s1.length <= s2.length; i += 1) if (sorted(s2.slice(i, i + s1.length)) === sorted(s1)) found = true;
      expect(perm(s1, s2)).toBe(found);
    }
  });

  it("binary search variants", () => {
    const searchInsert = solver("search-insert-position");
    const firstLast = solver("first-last-position");
    const rotated = solver("search-rotated-sorted-array");
    const minRotated = solver("find-minimum-rotated");
    const peak = solver("find-peak-element");
    const sqrt = solver("sqrt-x");
    const koko = solver("koko-eating-bananas");
    const median = solver("median-two-sorted-arrays");
    for (let t = 0; t < 300; t += 1) {
      const sortedArr = randArray(randLen(10), 0, 12).sort((a, b) => a - b);
      const target = randArray(1, -1, 14)[0];
      const lower = sortedArr.findIndex((v) => v >= target);
      expect(searchInsert(sortedArr, target)).toBe(lower === -1 ? sortedArr.length : lower);
      const first = sortedArr.indexOf(target);
      expect(firstLast(sortedArr, target)).toEqual(first === -1 ? [-1, -1] : [first, sortedArr.lastIndexOf(target)]);

      const distinct = [...new Set(sortedArr)];
      if (distinct.length > 0) {
        const shift = Math.floor(rnd() * distinct.length);
        const rot = [...distinct.slice(shift), ...distinct.slice(0, shift)];
        expect(rotated(rot, target)).toBe(rot.indexOf(target));
        expect(minRotated(rot)).toBe(Math.min(...rot));
      }

      const noEqual = randArray(1 + randLen(8), 0, 20).filter((v, i, arr) => i === 0 || v !== arr[i - 1]);
      const p = peak(noEqual);
      expect(noEqual[p] > (noEqual[p - 1] ?? -Infinity) && noEqual[p] > (noEqual[p + 1] ?? -Infinity)).toBe(true);

      const x = Math.floor(rnd() * 5000);
      expect(sqrt(x)).toBe(Math.floor(Math.sqrt(x)));

      const piles = randArray(1 + randLen(5), 1, 20);
      const h = piles.length + Math.floor(rnd() * 20);
      let minK = 1;
      while (piles.reduce((s, pile) => s + Math.ceil(pile / minK), 0) > h) minK += 1;
      expect(koko(piles, h)).toBe(minK);

      const a = randArray(randLen(6), -9, 9).sort((p1, p2) => p1 - p2);
      const b = randArray(randLen(6), -9, 9).sort((p1, p2) => p1 - p2);
      if (a.length + b.length > 0) {
        const merged = [...a, ...b].sort((p1, p2) => p1 - p2);
        const mid = merged.length >> 1;
        const expected = merged.length % 2 ? merged[mid] : (merged[mid - 1] + merged[mid]) / 2;
        expect(median(a, b)).toBe(expected);
      }
    }
  });

  it("graph questions agree with simple references", () => {
    const islands = solver("number-of-islands");
    const bipartite = solver("is-graph-bipartite");
    const schedule = solver("course-schedule");
    for (let t = 0; t < 200; t += 1) {
      const rows = 1 + randLen(4);
      const cols = 1 + randLen(4);
      const grid = Array.from({ length: rows }, () => Array.from({ length: cols }, () => (rnd() < 0.5 ? "1" : "0")));
      // reference: union-find
      const parent = Array.from({ length: rows * cols }, (_, i) => i);
      const find = (i) => (parent[i] === i ? i : (parent[i] = find(parent[i])));
      for (let r = 0; r < rows; r += 1)
        for (let c = 0; c < cols; c += 1) {
          if (grid[r][c] !== "1") continue;
          if (r + 1 < rows && grid[r + 1][c] === "1") parent[find(r * cols + c)] = find((r + 1) * cols + c);
          if (c + 1 < cols && grid[r][c + 1] === "1") parent[find(r * cols + c)] = find(r * cols + c + 1);
        }
      const roots = new Set();
      for (let r = 0; r < rows; r += 1) for (let c = 0; c < cols; c += 1) if (grid[r][c] === "1") roots.add(find(r * cols + c));
      expect(islands(grid)).toBe(roots.size);

      const n = 1 + randLen(6);
      const adj = Array.from({ length: n }, () => []);
      for (let u = 0; u < n; u += 1)
        for (let v = u + 1; v < n; v += 1)
          if (rnd() < 0.3) {
            adj[u].push(v);
            adj[v].push(u);
          }
      // reference: try all 2-colourings
      let ok = false;
      for (let mask = 0; mask < 1 << n && !ok; mask += 1) {
        ok = adj.every((list, u) => list.every((v) => ((mask >> u) & 1) !== ((mask >> v) & 1)));
      }
      expect(bipartite(adj)).toBe(ok);

      const edges = [];
      for (let u = 0; u < n; u += 1) for (let v = 0; v < n; v += 1) if (u !== v && rnd() < 0.2) edges.push([u, v]);
      // reference: repeatedly remove nodes with no prerequisites
      const remaining = new Set(Array.from({ length: n }, (_, i) => i));
      let progress = true;
      while (progress) {
        progress = false;
        for (const node of [...remaining]) {
          if (!edges.some(([course, pre]) => course === node && remaining.has(pre))) {
            remaining.delete(node);
            progress = true;
          }
        }
      }
      expect(schedule(n, edges)).toBe(remaining.size === 0);
    }
  });
});
