# Interview question bank

`/interview` lists 50 classic interview questions for the topics AlgoMotion visualizes (sorting,
binary search, two pointers, sliding window / prefix sums, graphs & BFS). It is a hand-picked reading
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
