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

// ---- brute-force cross-checks for the second batch of questions ----
describe("brute-force agreement (trees, DP, stacks, graphs)", () => {
  it("longest increasing subsequence matches the O(n²) DP", () => {
    const solve = solver("longest-increasing-subsequence");
    for (let t = 0; t < 300; t += 1) {
      const nums = randArray(randLen(14), -4, 8);
      const dp = nums.map(() => 1);
      nums.forEach((x, i) => {
        for (let j = 0; j < i; j += 1) if (nums[j] < x) dp[i] = Math.max(dp[i], dp[j] + 1);
      });
      expect(solve(nums)).toBe(Math.max(0, ...dp));
    }
  });

  it("running median matches sorting after every insert", () => {
    const solve = solver("running-median");
    for (let t = 0; t < 200; t += 1) {
      const nums = randArray(randLen(14), -6, 9);
      const expected = nums.map((_, i) => {
        const sorted = nums.slice(0, i + 1).sort((a, b) => a - b);
        const mid = sorted.length >> 1;
        return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
      });
      expect(solve(nums)).toEqual(expected);
    }
  });

  it("merge k sorted lists matches concat + sort", () => {
    const solve = solver("merge-k-sorted-lists");
    for (let t = 0; t < 200; t += 1) {
      const lists = Array.from({ length: randLen(5) }, () => randArray(randLen(6), -5, 9).sort((a, b) => a - b));
      expect(solve(lists)).toEqual(lists.flat().sort((a, b) => a - b));
    }
  });

  it("largest rectangle matches the O(n²) scan", () => {
    const solve = solver("largest-rectangle-histogram");
    for (let t = 0; t < 300; t += 1) {
      const heights = randArray(randLen(10), 0, 7);
      let best = 0;
      for (let i = 0; i < heights.length; i += 1) {
        let min = Infinity;
        for (let j = i; j < heights.length; j += 1) {
          min = Math.min(min, heights[j]);
          best = Math.max(best, min * (j - i + 1));
        }
      }
      expect(solve(heights)).toBe(best);
    }
  });

  it("daily temperatures matches the O(n²) scan", () => {
    const solve = solver("daily-temperatures");
    for (let t = 0; t < 300; t += 1) {
      const temps = randArray(randLen(12), 0, 6);
      const expected = temps.map((x, i) => {
        const j = temps.findIndex((y, k) => k > i && y > x);
        return j === -1 ? 0 : j - i;
      });
      expect(solve(temps)).toEqual(expected);
    }
  });

  it("longest consecutive sequence matches sort-and-scan", () => {
    const solve = solver("longest-consecutive-sequence");
    for (let t = 0; t < 300; t += 1) {
      const nums = randArray(randLen(12), -4, 8);
      const sorted = [...new Set(nums)].sort((a, b) => a - b);
      let best = 0, run = 0;
      sorted.forEach((x, i) => {
        run = i > 0 && x === sorted[i - 1] + 1 ? run + 1 : 1;
        best = Math.max(best, run);
      });
      expect(solve(nums)).toBe(best);
    }
  });

  it("top k frequent respects frequency then value order", () => {
    const solve = solver("top-k-frequent-elements");
    for (let t = 0; t < 200; t += 1) {
      const nums = randArray(1 + randLen(12), 0, 5);
      const counts = new Map();
      nums.forEach((x) => counts.set(x, (counts.get(x) || 0) + 1));
      const ranked = [...counts].sort((a, b) => b[1] - a[1] || a[0] - b[0]).map(([x]) => x);
      const k = 1 + Math.floor(rnd() * ranked.length);
      expect(solve(nums, k)).toEqual(ranked.slice(0, k));
    }
  });

  it("edit distance matches the memoized recursion", () => {
    const solve = solver("edit-distance");
    const word = () => Array.from({ length: randLen(6) }, () => "abc"[Math.floor(rnd() * 3)]).join("");
    for (let t = 0; t < 200; t += 1) {
      const a = word(), b = word();
      const memo = new Map();
      const go = (i, j) => {
        if (i === a.length) return b.length - j;
        if (j === b.length) return a.length - i;
        const key = `${i},${j}`;
        if (!memo.has(key)) {
          memo.set(key, a[i] === b[j] ? go(i + 1, j + 1) : 1 + Math.min(go(i + 1, j), go(i, j + 1), go(i + 1, j + 1)));
        }
        return memo.get(key);
      };
      expect(solve(a, b)).toBe(go(0, 0));
    }
  });

  it("coin change matches brute-force enumeration", () => {
    const solve = solver("coin-change");
    for (let t = 0; t < 200; t += 1) {
      const coins = [...new Set(randArray(1 + randLen(3), 1, 6))];
      const amount = randLen(14);
      const best = (rest) => {
        if (rest === 0) return 0;
        let m = Infinity;
        for (const c of coins) if (c <= rest) m = Math.min(m, 1 + best(rest - c));
        return m;
      };
      const expected = best(amount);
      expect(solve(coins, amount)).toBe(expected === Infinity ? -1 : expected);
    }
  });

  it("network delay time matches Bellman-Ford", () => {
    const solve = solver("network-delay-time");
    for (let t = 0; t < 200; t += 1) {
      const n = 1 + randLen(5);
      const times = Array.from({ length: randLen(8) }, () => [1 + Math.floor(rnd() * n), 1 + Math.floor(rnd() * n), 1 + Math.floor(rnd() * 5)]);
      const k = 1 + Math.floor(rnd() * n);
      const dist = new Array(n + 1).fill(Infinity);
      dist[k] = 0;
      for (let round = 0; round < n; round += 1) {
        for (const [u, v, w] of times) if (dist[u] + w < dist[v]) dist[v] = dist[u] + w;
      }
      const worst = Math.max(...dist.slice(1));
      expect(solve(times, n, k)).toBe(worst === Infinity ? -1 : worst);
    }
  });

  it("number of connected components matches DFS", () => {
    const solve = solver("number-of-connected-components");
    for (let t = 0; t < 200; t += 1) {
      const n = 1 + randLen(7);
      const edges = Array.from({ length: randLen(8) }, () => [Math.floor(rnd() * n), Math.floor(rnd() * n)]);
      const adj = Array.from({ length: n }, () => []);
      edges.forEach(([a, b]) => { adj[a].push(b); adj[b].push(a); });
      const seen = new Set();
      let count = 0;
      for (let s = 0; s < n; s += 1) {
        if (seen.has(s)) continue;
        count += 1;
        const stack = [s];
        seen.add(s);
        while (stack.length) for (const next of adj[stack.pop()]) if (!seen.has(next)) { seen.add(next); stack.push(next); }
      }
      expect(solve(n, edges)).toBe(count);
    }
  });
});
