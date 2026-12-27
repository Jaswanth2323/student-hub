import type { CodingTopic } from '../types';

export const CODING_TRACKS = [
  'All',
  'Python',
  'Java',
  'C',
  'C++',
  'JavaScript',
  'SQL',
  'DSA',
  'Interview Prep',
] as const;

export const CODING_TOPICS: CodingTopic[] = [
  {
    id: 'py-basics',
    track: 'Python',
    level: 'Beginner',
    title: 'Variables, Data Types & Control Flow',
    summary: 'Build fluency with Python dynamic typing, lists, dictionaries, loops, and list comprehensions.',
    keyPoints: [
      'Use meaningful snake_case variable names and f-strings for formatting.',
      'Prefer dict.get(key, default) to prevent KeyError exceptions.',
      'List comprehensions make simple transformations concise and readable.',
    ],
    exampleCode: `scores = [72, 85, 91, 68, 95]
passed = [s for s in scores if s >= 75]
avg = sum(passed) / len(passed)
print(f"Passed ({len(passed)}): average = {avg:.1f}")`,
    practiceUrl: 'https://docs.python.org/3/tutorial/controlflow.html',
    practiceLabel: 'Python Control Flow Docs',
  },
  {
    id: 'py-oop',
    track: 'Python',
    level: 'Intermediate',
    title: 'Functions, Modules & OOP',
    summary: 'Structure reusable code with type hints, dataclasses, classes, and clean module boundaries.',
    keyPoints: [
      'Use dataclasses to cut boilerplate for structured student/domain models.',
      'Always handle edge cases with explicit ValueError messages.',
      'Separate pure logic from file or network I/O.',
    ],
    exampleCode: `from dataclasses import dataclass

@dataclass
class Student:
    name: str
    gpa: float

    def status(self) -> str:
        return "Distinction" if self.gpa >= 8.5 else "Good Standing"`,
    practiceUrl: 'https://www.hackerrank.com/domains/python',
    practiceLabel: 'Practice on HackerRank',
  },
  {
    id: 'java-oop',
    track: 'Java',
    level: 'Beginner',
    title: 'Java Classes, Collections & Interfaces',
    summary: 'Master strongly typed object-oriented design using ArrayList, HashMap, and interfaces.',
    keyPoints: [
      'Program to interfaces (List<T>, Map<K, V>) rather than concrete classes.',
      'Understand equals() and hashCode() contracts for HashMap keys.',
      'Use try-with-resources for streams and database connections.',
    ],
    exampleCode: `Map<String, Integer> marks = new HashMap<>();
marks.put("Math", 92);
marks.put("DSA", 88);
marks.forEach((subject, score) ->
  System.out.println(subject + ": " + score)
);`,
    practiceUrl: 'https://www.geeksforgeeks.org/java/',
    practiceLabel: 'Java Guide on GFG',
  },
  {
    id: 'c-pointers',
    track: 'C',
    level: 'Intermediate',
    title: 'Pointers, Arrays & Memory Management',
    summary: 'Understand stack vs heap memory, pointer arithmetic, malloc/free, and avoiding leaks.',
    keyPoints: [
      'Always check malloc() return value for NULL before dereferencing.',
      'Array decay passes a pointer to the first element when passed to functions.',
      'Pair every heap allocation with free() to prevent memory leaks.',
    ],
    exampleCode: `#include <stdio.h>
void swap(int *a, int *b) {
    int temp = *a;
    *a = *b;
    *b = temp;
}`,
    practiceUrl: 'https://cs50.harvard.edu/',
    practiceLabel: 'CS50 C Fundamentals',
  },
  {
    id: 'cpp-stl',
    track: 'C++',
    level: 'Intermediate',
    title: 'C++ STL for Competitive Programming',
    summary: 'Use vector, unordered_map, priority_queue, and sort efficiently under strict time limits.',
    keyPoints: [
      'Use references (const auto&) in range loops to avoid unnecessary copies.',
      'Prefer std::sort (O(n log n)) and lower_bound/upper_bound on sorted arrays.',
      'Be mindful of integer overflow; use long long when sums exceed 2×10⁹.',
    ],
    exampleCode: `#include <algorithm>
#include <vector>
std::vector<int> a = {4, 1, 7, 3};
std::sort(a.begin(), a.end());
bool found = std::binary_search(a.begin(), a.end(), 3);`,
    practiceUrl: 'https://www.geeksforgeeks.org/the-c-standard-template-library-stl/',
    practiceLabel: 'STL Reference Guide',
  },
  {
    id: 'js-async',
    track: 'JavaScript',
    level: 'Intermediate',
    title: 'Modern JS, Promises & Async/Await',
    summary: 'Handle asynchronous API calls cleanly with Promises, try/catch, and array utilities.',
    keyPoints: [
      'Use Promise.all() when independent requests can run concurrently.',
      'Always check response.ok before calling response.json() on fetch().',
      'Prefer map, filter, and reduce over mutating arrays in place.',
    ],
    exampleCode: `async function fetchProfile(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(\`HTTP \${res.status}\`);
  return res.json();
}`,
    practiceUrl: 'https://developer.mozilla.org/en-US/docs/Learn/JavaScript/Asynchronous',
    practiceLabel: 'MDN Async JS Guide',
  },
  {
    id: 'sql-joins',
    track: 'SQL',
    level: 'Beginner',
    title: 'JOINs, GROUP BY & Indexing Basics',
    summary: 'Combine normalized relational tables, compute aggregates, and optimize lookups with indexes.',
    keyPoints: [
      'INNER JOIN returns matching rows; LEFT JOIN keeps all rows from the left table.',
      'Filter individual rows with WHERE; filter grouped aggregates with HAVING.',
      'Index foreign keys and columns used frequently in WHERE/ORDER BY.',
    ],
    exampleCode: `SELECT s.name, COUNT(t.id) AS completed_tasks
FROM profiles s
LEFT JOIN study_tasks t
  ON t.user_id = s.id AND t.completed = true
GROUP BY s.name
ORDER BY completed_tasks DESC;`,
    practiceUrl: 'https://sqlbolt.com/',
    practiceLabel: 'Interactive SQLBolt',
  },
  {
    id: 'dsa-arrays',
    track: 'DSA',
    level: 'Beginner',
    title: 'Arrays, Two Pointers & Sliding Window',
    summary: 'Convert O(n²) brute-force array/string loops into crisp O(n) linear scans.',
    keyPoints: [
      'Two pointers shine on sorted arrays, palindromes, and deduplication.',
      'Sliding window solves fixed/variable subarray sum and substring problems.',
      'Practice proving the window invariant before writing code.',
    ],
    exampleCode: `function maxSubarraySum(nums, k) {
  let windowSum = 0, best = -Infinity;
  for (let i = 0; i < nums.length; i++) {
    windowSum += nums[i];
    if (i >= k) windowSum -= nums[i - k];
    if (i >= k - 1) best = Math.max(best, windowSum);
  }
  return best;
}`,
    practiceUrl: 'https://leetcode.com/problemset/',
    practiceLabel: 'LeetCode Sliding Window',
  },
  {
    id: 'dsa-trees-graphs',
    track: 'DSA',
    level: 'Advanced',
    title: 'Trees, BFS/DFS & Shortest Paths',
    summary: 'Solve hierarchical and network problems with queue-based BFS, recursion, and Dijkstra.',
    keyPoints: [
      'BFS finds shortest unweighted path; DFS explores connected components and cycles.',
      'Always maintain a visited set on graphs to avoid infinite loops.',
      'Use a min-heap (priority queue) for Dijkstra on non-negative edge weights.',
    ],
    exampleCode: `def bfs(graph, start):
    visited, queue = {start}, [start]
    order = []
    while queue:
        node = queue.pop(0)
        order.append(node)
        for nxt in graph.get(node, []):
            if nxt not in visited:
                visited.add(nxt)
                queue.append(nxt)
    return order`,
    practiceUrl: 'https://www.geeksforgeeks.org/graph-data-structure-and-algorithms/',
    practiceLabel: 'Graph Algorithms on GFG',
  },
  {
    id: 'dsa-dp',
    track: 'DSA',
    level: 'Advanced',
    title: 'Dynamic Programming Patterns',
    summary: 'Identify overlapping subproblems, define state transitions, and optimize memoized tables.',
    keyPoints: [
      'Start with the recursive recurrence, then add memoization, then tabulate.',
      'Classic families: 0/1 Knapsack, LCS, Coin Change, LIS, and Grid Paths.',
      'Check if DP[i] only depends on DP[i-1] to reduce space to O(1).',
    ],
    exampleCode: `function climbStairs(n) {
  let prev = 1, curr = 1;
  for (let i = 2; i <= n; i++) {
    [prev, curr] = [curr, prev + curr];
  }
  return curr;
}`,
    practiceUrl: 'https://leetcode.com/tag/dynamic-programming/',
    practiceLabel: 'LeetCode DP Tag',
  },
  {
    id: 'int-cs-core',
    track: 'Interview Prep',
    level: 'Intermediate',
    title: 'Core CS: OS, DBMS & Networking Revision',
    summary: 'High-yield technical interview concepts asked across product and service companies.',
    keyPoints: [
      'OS: Processes vs threads, deadlocks (4 Coffman conditions), paging, virtual memory.',
      'DBMS: Normalization (1NF–BCNF), ACID properties, transactions, B-Tree indexes.',
      'Networks: TCP vs UDP, HTTP/HTTPS handshake, DNS resolution, REST status codes.',
    ],
    exampleCode: `// REST Quick Checklist
200 OK | 201 Created | 400 Bad Request
401 Unauthenticated | 403 Forbidden
404 Not Found | 429 Rate Limited | 500 Server Error`,
    practiceUrl: 'https://www.geeksforgeeks.org/last-minute-notes-operating-systems/',
    practiceLabel: 'OS Last-Minute Notes',
  },
  {
    id: 'int-system-design',
    track: 'Interview Prep',
    level: 'Advanced',
    title: 'System Design Primer for Freshers',
    summary: 'Structure clear scalability answers covering caching, load balancers, and database sharding.',
    keyPoints: [
      'Start with functional & non-functional requirements and rough traffic estimates.',
      'Use caching (Redis/CDN) for read-heavy endpoints; queues for async jobs.',
      'Explain trade-offs honestly (consistency vs availability, latency vs cost).',
    ],
    exampleCode: `Client -> CDN -> Load Balancer -> API Servers
                          |--> Cache (Read-Through)
                          |--> Primary DB + Read Replicas`,
    practiceUrl: 'https://github.com/donnemartin/system-design-primer',
    practiceLabel: 'System Design Primer',
  },
];

export const ROADMAPS = [
  {
    id: 'rm-dsa',
    title: 'DSA & Placement Roadmap (12 Weeks)',
    steps: [
      'Weeks 1–2: Time/space complexity, arrays, strings, hashing',
      'Weeks 3–4: Two pointers, sliding window, binary search',
      'Weeks 5–6: Linked lists, stacks, queues, recursion',
      'Weeks 7–8: Binary trees, BST, heaps, tries',
      'Weeks 9–10: Graphs (BFS/DFS, topo sort, Dijkstra)',
      'Weeks 11–12: Dynamic programming, greedy, timed mocks',
    ],
  },
  {
    id: 'rm-fullstack',
    title: 'Full-Stack Web Roadmap',
    steps: [
      'Phase 1: Semantic HTML, responsive CSS, Flexbox/Grid',
      'Phase 2: Modern JavaScript (ES6+), DOM, async/await',
      'Phase 3: TypeScript, React components, state & hooks',
      'Phase 4: REST APIs, PostgreSQL/Supabase, Auth & RLS',
      'Phase 5: Automated testing, CI/CD, accessibility & deployment',
    ],
  },
  {
    id: 'rm-data',
    title: 'Data & AI Engineering Foundations',
    steps: [
      'Step 1: Python, NumPy, Pandas, data cleaning',
      'Step 2: SQL analytics, joins, window functions',
      'Step 3: Statistics, probability, exploratory visualization',
      'Step 4: Core ML algorithms (regression, trees, clustering)',
      'Step 5: Model evaluation, Git, and portfolio case studies',
    ],
  },
];
