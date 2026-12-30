import type { CurriculumTrack } from './types';

export const JAVASCRIPT_TRACK: CurriculumTrack = {
  id: 'javascript',
  name: 'JavaScript',
  group: 'Languages',
  tagline: 'The language of the web — variables, closures, DOM, Promises, async/await, event loop & clean ES6+ patterns.',
  audience: 'Web Developers, Full-Stack Learners & Freshers',
  weeks: [
    {
      week: 1,
      title: 'Modern JS Syntax, Scope & Array Methods',
      level: 'Beginner',
      goal: 'Master `let`/`const`, strict equality, arrow functions, destructuring, and immutable array transforms.',
      lessons: [
        {
          id: 'js-w1-1',
          week: 1,
          order: 1,
          title: 'let vs const, Strict Equality (===) & Destructuring',
          level: 'Beginner',
          readTime: '5 min',
          summary: 'Write predictable modern JS without legacy `var` hoisting bugs or loose coercion traps.',
          explanation: [
            'Always default to `const` (cannot be reassigned) and use `let` only when a value must change. Avoid `var` because it ignores block scope `{ }`.',
            'Always use strict equality (`===` / `!==`). Loose equality (`==`) silently coerces types (`"5" == 5` is `true`, `"" == 0` is `true`), causing subtle bugs.',
          ],
          analogy: '`const` is a locked name tag — the variable stays attached to that box (though objects inside can still have properties updated).',
          keyPoints: [
            'Destructure objects cleanly: `const { name, cgpa } = student;`.',
            'Use optional chaining `user?.profile?.name` to prevent null crashes.',
            'Use nullish coalescing `count ?? 0` so `0` is not replaced by the fallback.',
          ],
          code: `const student = { name: "Arjun", scores: [82, 91, 87] };
const { name, scores } = student;
const avg = scores.reduce((a, b) => a + b, 0) / scores.length;

console.log(\`\${name}: \${avg.toFixed(1)}\`);
console.log("5 === '5':", 5 === "5");`,
          output: `Arjun: 86.7
5 === '5': false`,
          commonMistakes: [
            'Using `||` instead of `??` when `0` or `""` are valid values.',
            'Expecting `const arr = []` to freeze array contents (`const` only prevents reassignment).',
          ],
          practicePrompt: 'Destructure `city` from `const user = { name: "Maya", address: { city: "Pune" } }`.',
          practiceSolution: `const { address: { city } } = user;
console.log(city);`,
        },
        {
          id: 'js-w1-2',
          week: 1,
          order: 2,
          title: 'map, filter, reduce & Spread Syntax',
          level: 'Beginner',
          readTime: '5 min',
          summary: 'Transform arrays cleanly without mutating originals (essential for React state!).',
          explanation: [
            '`.map()` transforms every element into a new array of the same length. `.filter()` keeps only elements passing a test. `.reduce()` folds an array into a single value (sum, count, grouped map).',
            'All three return new values without mutating the original array — the exact pattern React requires for UI re-renders.',
          ],
          analogy: '`map` paints every car on the lot blue; `filter` keeps only SUVs; `reduce` adds up all their prices.',
          keyPoints: [
            'Use spread `[...arr, newItem]` instead of `arr.push()` in React state.',
            'Use `.find()` when you only need the first matching item.',
            'Remember to pass an initial value (`0`, `{}`) to `.reduce()`.',
          ],
          code: `const tasks = [
  { title: "SQL", done: true, mins: 30 },
  { title: "DSA", done: false, mins: 60 },
  { title: "OS", done: true, mins: 45 },
];
const completedMins = tasks
  .filter(t => t.done)
  .reduce((sum, t) => sum + t.mins, 0);

console.log("Completed minutes:", completedMins);`,
          output: `Completed minutes: 75`,
          commonMistakes: [
            'Forgetting `return` inside curly-braced arrow callbacks: `arr.map(x => { x * 2 })` returns undefined!',
            'Mutating state with `.sort()` directly instead of `[...arr].sort()`.',
          ],
          practicePrompt: 'Convert `[1, 2, 3, 4]` to `[2, 4, 6, 8]` using `.map()`.',
          practiceSolution: `const doubled = [1, 2, 3, 4].map(n => n * 2);`,
        },
      ],
    },
    {
      week: 2,
      title: 'Closures, Asynchronous JS & The Event Loop',
      level: 'Intermediate',
      goal: 'Master closures, Promises, async/await, and how single-threaded JavaScript handles concurrent I/O.',
      lessons: [
        {
          id: 'js-w2-1',
          week: 2,
          order: 1,
          title: 'Closures & Higher-Order Functions',
          level: 'Intermediate',
          readTime: '6 min',
          summary: 'Understand how inner functions remember outer variables even after the outer function finishes.',
          explanation: [
            'A **closure** is created whenever a function retains access to variables from its enclosing lexical scope. This powers React hooks, private counters, debouncing, and memoization.',
          ],
          analogy: 'A closure is a backpack — the returned function carries the variables it needed from its birthplace everywhere it goes.',
          keyPoints: [
            'Closures let you keep state private without global variables.',
            'Debounce/throttle utilities in UI search bars rely on closures.',
          ],
          code: `function createCounter(start = 0) {
  let count = start;
  return () => ++count;
}
const next = createCounter(10);
console.log(next(), next(), next());`,
          output: `11 12 13`,
          commonMistakes: [
            'Stale closures inside React `useEffect` when omitting state dependencies.',
          ],
          practicePrompt: 'Write `multiplier(factor)` returning a function that multiplies any number by `factor`.',
          practiceSolution: `const multiplier = (factor) => (n) => n * factor;
console.log(multiplier(3)(5)); // 15`,
        },
        {
          id: 'js-w2-2',
          week: 2,
          order: 2,
          title: 'Promises, async/await & Event Loop',
          level: 'Intermediate',
          readTime: '6 min',
          summary: 'Handle API calls cleanly with try/catch, parallel `Promise.all`, and microtask queue ordering.',
          explanation: [
            'JavaScript runs on a single main thread, but delegates timers and network calls to the browser/Node runtime. When resolved, **microtasks** (Promises) run before **macrotasks** (`setTimeout`).',
            '`async/await` lets you write Promise code that reads linearly. Always check `res.ok` on `fetch()` because HTTP 404/500 does NOT automatically throw!',
          ],
          analogy: 'A restaurant buzzer lets one waiter take 10 orders without standing frozen at the kitchen window.',
          keyPoints: [
            'Use `Promise.all([p1, p2])` when requests are independent.',
            'Always wrap `await` network calls in `try / catch`.',
            'Microtasks (Promise.then) always run before setTimeout(..., 0).',
          ],
          code: `async function loadUser(id) {
  try {
    const data = await Promise.resolve({ id, name: "Anvi" });
    return data.name;
  } catch (err) {
    return "Fallback";
  }
}
loadUser(1).then(name => console.log("Loaded:", name));`,
          output: `Loaded: Anvi`,
          commonMistakes: [
            'Running independent fetches sequentially inside a loop instead of `Promise.all`.',
            'Ignoring `res.ok` when calling `fetch()`.',
          ],
          practicePrompt: 'What prints first: `console.log(1); setTimeout(() => console.log(2), 0); Promise.resolve().then(() => console.log(3));`?',
          practiceSolution: '`1`, then `3` (microtask queue), then `2` (macrotask timer).',
        },
      ],
    },
  ],
};

export const TYPESCRIPT_TRACK: CurriculumTrack = {
  id: 'typescript',
  name: 'TypeScript',
  group: 'Languages',
  tagline: 'Catch bugs before users do — static types, interfaces, unions, narrowing, generics & React/API safety.',
  audience: 'Frontend, Full-Stack & Enterprise JS Developers',
  weeks: [
    {
      week: 1,
      title: 'Types, Interfaces & Union Narrowing',
      level: 'Beginner',
      goal: 'Replace fragile `any` objects with strict, self-documenting TypeScript contracts.',
      lessons: [
        {
          id: 'ts-w1-1',
          week: 1,
          order: 1,
          title: 'Interfaces, Type Aliases, Unions & Narrowing',
          level: 'Beginner',
          readTime: '6 min',
          summary: 'Model exact API shapes and status states so invalid combinations become impossible at compile time.',
          explanation: [
            'TypeScript checks types at **compile time** and erases them before emitting regular JavaScript — zero runtime overhead!',
            'Discriminated unions (like `type Result = { ok: true; data: string } | { ok: false; error: string }`) force you to handle error states before reading `data`.',
          ],
          analogy: 'TypeScript is spell-check for code logic — it catches wrong field names while you type instead of letting users crash at midnight.',
          keyPoints: [
            'Avoid `any` — use `unknown` and narrow with `typeof` / `in` checks.',
            'Enable `"strict": true` in `tsconfig.json`.',
            'Prefer union string literals (`"Low" | "Normal" | "High"`) over plain `string`.',
          ],
          code: `type Priority = "Low" | "Normal" | "High";

interface StudyTask {
  id: string;
  title: string;
  priority: Priority;
  done: boolean;
}

function badge(t: StudyTask): string {
  return \`[\${t.priority}] \${t.title}\`;
}
console.log(badge({ id: "1", title: "TS Generics", priority: "High", done: false }));`,
          output: `[High] TS Generics`,
          commonMistakes: [
            'Overusing `as MyType` casts to silence compiler errors instead of validating data.',
            'Using `any` for API responses, disabling all TypeScript protection.',
          ],
          practicePrompt: 'Define a `User` interface with `id: number`, `name: string`, and optional `bio?: string`.',
          practiceSolution: `interface User { id: number; name: string; bio?: string; }`,
        },
        {
          id: 'ts-w1-2',
          week: 1,
          order: 2,
          title: 'Generics & Built-in Utility Types',
          level: 'Intermediate',
          readTime: '6 min',
          summary: 'Build reusable type-safe functions using `<T>`, `Partial<T>`, `Pick<T>`, and `Record<K, V>`.',
          explanation: [
            'Generics let functions and interfaces preserve the caller’s exact type instead of losing information. Utility types (`Partial`, `Omit`, `Pick`, `Record`) let you derive update payloads and lookup maps cleanly without duplicating interfaces.',
          ],
          analogy: 'A generic box `Box<T>` works like a labeled container: put apples in, and TypeScript guarantees only apples come out.',
          keyPoints: [
            '`Partial<Profile>` makes all fields optional — perfect for PATCH/update forms.',
            '`Omit<User, "password">` safely drops sensitive fields.',
            '`Record<string, number>` types dictionary maps cleanly.',
          ],
          code: `function firstItem<T>(items: T[]): T | undefined {
  return items[0];
}
interface Profile { name: string; bio: string; }
type ProfilePatch = Partial<Profile>;

const patch: ProfilePatch = { bio: "Learning TypeScript" };
console.log(firstItem(["React", "TS"]), patch);`,
          output: `React { bio: 'Learning TypeScript' }`,
          commonMistakes: [
            'Forgetting `T | undefined` when indexing arrays that might be empty.',
          ],
          practicePrompt: 'Create a type `TaskPreview` with only `id` and `title` picked from `StudyTask`.',
          practiceSolution: `type TaskPreview = Pick<StudyTask, "id" | "title">;`,
        },
      ],
    },
  ],
};

export const SQL_TRACK: CurriculumTrack = {
  id: 'sql',
  name: 'SQL',
  group: 'Languages',
  tagline: 'Master relational databases — querying, JOINs, aggregations, CTEs, window functions, indexing & ACID transactions.',
  audience: 'Students, Backend Engineers, Data Analysts & IT Professionals',
  weeks: [
    {
      week: 1,
      title: 'Core Querying: SELECT, WHERE & Sorting',
      level: 'Beginner',
      goal: 'Read, filter, deduplicate, and paginate relational table data cleanly.',
      lessons: [
        {
          id: 'sql-w1-1',
          week: 1,
          order: 1,
          title: 'SELECT, WHERE, ORDER BY, LIMIT & NULL Safety',
          level: 'Beginner',
          readTime: '5 min',
          summary: 'Write clear queries using `IS NULL`, `ILIKE`, `IN`, and pagination.',
          explanation: [
            'SQL describes **what** data you want, not **how** to loop over rows. Always select explicit column names instead of `SELECT *` in production.',
            'Crucial rule: `NULL` means "unknown", so `col = NULL` never matches! Always use `IS NULL` or `IS NOT NULL`.',
          ],
          analogy: 'SQL is like asking a librarian: "Bring me the top 5 CSE books published after 2022, sorted by rating."',
          keyPoints: [
            'Logical execution order: FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY → LIMIT.',
            'Use `COALESCE(col, default)` to substitute missing NULL values.',
            'Always parameterize user inputs (`$1`, `?`) to prevent SQL Injection!',
          ],
          code: `SELECT title, priority, due_date
FROM study_tasks
WHERE completed = false
  AND priority IN ('High', 'Normal')
  AND due_date IS NOT NULL
ORDER BY due_date ASC
LIMIT 5;`,
          output: `title         | priority | due_date
--------------|----------|-----------
Revise DBMS   | High     | 2026-12-31
SQL Practice  | Normal   | 2027-01-02`,
          commonMistakes: [
            'Writing `WHERE due_date = NULL` instead of `IS NULL`.',
            'Concatenating user input strings into SQL (opens SQL Injection vulnerabilities!).',
          ],
          practicePrompt: 'Select distinct subject names from `study_tasks` sorted alphabetically.',
          practiceSolution: `SELECT DISTINCT subject_name FROM study_tasks ORDER BY subject_name ASC;`,
        },
      ],
    },
    {
      week: 2,
      title: 'JOINs, GROUP BY & HAVING',
      level: 'Intermediate',
      goal: 'Combine normalized tables accurately and summarize insights with aggregates.',
      lessons: [
        {
          id: 'sql-w2-1',
          week: 2,
          order: 1,
          title: 'INNER vs LEFT JOIN & GROUP BY vs HAVING',
          level: 'Intermediate',
          readTime: '6 min',
          summary: 'Join related tables without accidentally dropping unmatched records.',
          explanation: [
            '**INNER JOIN** returns only rows that match in both tables. **LEFT JOIN** keeps ALL rows from the left table and fills unmatched right columns with `NULL` (ideal for finding students with 0 completed tasks!).',
            'Use **WHERE** to filter raw rows *before* grouping, and **HAVING** to filter aggregated groups *after* `GROUP BY`.',
          ],
          analogy: 'LEFT JOIN = attendance sheet of every enrolled student with blank scores for anyone absent.',
          keyPoints: [
            'Always put right-table filter conditions inside the `ON` clause for LEFT JOINs (otherwise WHERE turns it into an INNER JOIN!).',
            'Every non-aggregated column in SELECT must appear in GROUP BY.',
          ],
          code: `SELECT s.name, COUNT(t.id) AS done_count
FROM profiles s
LEFT JOIN study_tasks t
  ON t.user_id = s.id AND t.completed = true
GROUP BY s.id, s.name
HAVING COUNT(t.id) >= 1
ORDER BY done_count DESC;`,
          output: `name    | done_count
--------|-----------
Ananya  | 14
Karthik | 9`,
          commonMistakes: [
            'Filtering an aggregated `COUNT(*)` inside `WHERE` instead of `HAVING`.',
            'Forgetting `t.completed = true` inside `ON`, accidentally dropping students with 0 completed tasks.',
          ],
          practicePrompt: 'Find each subject’s total number of pending tasks.',
          practiceSolution: `SELECT subject_name, COUNT(*) AS pending
FROM study_tasks
WHERE completed = false
GROUP BY subject_name;`,
        },
      ],
    },
    {
      week: 3,
      title: 'CTEs, Window Functions, Indexing & ACID',
      level: 'Advanced',
      goal: 'Write analytical queries with `RANK()`/`ROW_NUMBER()` and optimize production tables cleanly.',
      lessons: [
        {
          id: 'sql-w3-1',
          week: 3,
          order: 1,
          title: 'CTEs (WITH) & Window Functions',
          level: 'Advanced',
          readTime: '6 min',
          summary: 'Compute running totals, rankings, and top-N-per-group cleanly without collapsing rows.',
          explanation: [
            'A **CTE** (`WITH cte AS (...)`) breaks nested subqueries into named, readable steps. **Window functions** (`OVER (PARTITION BY ... ORDER BY ...)`) compute rankings or running sums while keeping every individual row intact.',
          ],
          analogy: 'GROUP BY merges students into class averages; Window functions keep every student row and write their class rank next to their name.',
          keyPoints: [
            '`ROW_NUMBER()` assigns unique 1,2,3; `RANK()` leaves gaps after ties; `DENSE_RANK()` leaves no gaps.',
            'Use `EXPLAIN ANALYZE` to check whether queries use an index scan or slow sequential scan.',
            'Index foreign keys and frequently filtered columns — remember indexes speed up reads but slightly slow writes.',
          ],
          code: `WITH ranked AS (
  SELECT
    user_id,
    category,
    score_percent,
    DENSE_RANK() OVER (PARTITION BY category ORDER BY score_percent DESC) AS rnk
  FROM quiz_attempts
)
SELECT * FROM ranked WHERE rnk = 1;`,
          output: `user_id | category | score_percent | rnk
--------|----------|---------------|----
u1      | UPSC     | 92            | 1
u4      | SQL      | 100           | 1`,
          commonMistakes: [
            'Putting a window function directly inside `WHERE` — wrap it in a CTE or subquery first.',
            'Adding indexes to every single column blindly.',
          ],
          practicePrompt: 'Which window function assigns ranks `1, 2, 2, 3` without skipping 3?',
          practiceSolution: '`DENSE_RANK()` assigns consecutive ranks without gaps after ties.',
        },
      ],
    },
  ],
};
