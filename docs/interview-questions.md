# Interview question bank

`/interview` lists 87 classic interview questions for the topics AlgoMotion visualizes (sorting,
binary search, two pointers, sliding window / prefix sums, graphs & BFS, trees & heaps, recursion & DP,
stacks & hashing, and graph algorithms such as DFS, Dijkstra and Union-Find). It is a hand-picked reading
list, not a ranking by any company's statistics.

Each question has a page at `/interview/[slug]` with the statement and examples, progressive hints,
the approach, a reference JavaScript solution, pitfalls, follow-ups, and links to the visualizations
that explain the core idea. Concept questions have a short answer and key points instead. Learners can
mark questions solved; progress lives only in `localStorage` (`stores/progress-store.js`).

## Where things live

| Path | What |
|---|---|
| `data/interview/*.js` | Question data, one file per topic. |
| `data/interview/index.js` | Registry, schema comment, lookup helpers (`getQuestion`, `questionsForAlgorithm`…). |
| `data/interview/meta.js` | Topic / difficulty / kind metadata, safe to import from client components. |
| `components/interview/` | Explorer, hint reveal, code block, solved toggle. |
| `app/interview/` | List page and statically generated detail pages. |
| `tests/interview/` | Data integrity and solution tests. |

## Adding a question

1. Add an object to the right file in `data/interview/` (see the schema comment in `index.js`).
   `slug` must be unique, lowercase and hyphenated.
2. `visualize` links the question to existing algorithms by their slug (`algorithms/registry.js`);
   use `[]` if there is no visualization yet (the page says so). Every `note` should say *what to look at*.
3. For coding questions the solution `code` must define `function solve(...)` and be self-contained.
   Add at least four `tests` (`{ args, expected }`) including edge cases (empty input, single element…).
   For answers whose order does not matter set `compare: "unordered-nested"`.
4. Run `npm test`. `tests/interview/solutions.test.js` compiles the exact code shown to learners and
   runs it against your tests, and compares trickier solutions with brute force. A wrong solution
   cannot be published.
5. If you add a new topic, add it to `data/interview/meta.js` and update the expected distribution in
   `tests/interview/data.test.js`.

The sitemap, landing page, footer and the "Interview questions that use this" section on algorithm
pages are generated from this data.

## Practice features

### Try it (run your own code)

Every coding question has a "Try it in your browser" editor (`components/interview/try-it.jsx`).

* Your code runs in a **Web Worker** created from a Blob (`lib/sandbox.js`), never on the page itself, with a 3 second
  time limit. On timeout the worker is terminated, so an infinite loop cannot freeze the tab.
* The worker removes `fetch`, `XMLHttpRequest`, `WebSocket` and similar from its global scope. This is **best-effort
  isolation, not a security boundary**: the code only ever runs in the visitor's own browser, on their own input.
* Tests (`solution.tests`) are sent to the client and compared with `lib/answers.js` (honours `compare: "unordered-nested"`).
  The reference solution is already shown on the page, so shipping the tests reveals nothing new.
* "Try your own input" takes the arguments of `solve` as a JSON array and shows the result. When a question's
  `visualize` link has an `input` mapper id, it also offers "Watch this input in ..." which opens
  `/algorithms/<slug>?input=<token>`. The workspace validates the token like typed input; a bad one shows a notice and
  falls back to the default example.
* Drafts are saved in `localStorage` (`algomotion:drafts`).

Mapper ids live in `lib/visualizer-input.js` (`array`, `array-target`, `array-k`, `target-array`, `intervals`). To link a
new question, add `input: "<mapper>"` to its `visualize` entry; `tests/lib/visualizer-input.test.js` checks the mappers.

### Spaced repetition

`lib/spaced-repetition.js` is a small Leitner ladder: a solved question comes back after 1, 3, 7, 14 and 30 days.
"Remembered" moves up a rung, "Forgot" returns to the first. State is `reviews` in `stores/progress-store.js`
(`algomotion:progress`, version 2; version 1 data migrates with its solved marks intact). `/interview` shows
"Revisit these 5": due reviews first, then solved questions with no schedule, then unsolved ones. It is all local to
the browser; there are no reminders or notifications outside the page.

### Study paths

`data/interview/paths.js` defines ordered day-by-day plans (a one-week crash course and one path per topic).
`tests/interview/paths.test.js` checks that every slug exists, none repeats in a path, and the topic paths cover the
whole bank. Pages: `/interview/paths` and `/interview/paths/[id]`.
