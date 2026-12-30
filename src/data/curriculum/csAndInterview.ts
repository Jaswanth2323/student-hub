import type { CurriculumTrack } from './types';

export const DSA_TRACK: CurriculumTrack = {
  id: 'dsa',
  name: 'DSA',
  group: 'CS & Core',
  tagline: 'Crack coding rounds systematically — Big-O, arrays, two pointers, hashing, stacks, trees, graphs & dynamic programming.',
  audience: 'Students, Competitive Programmers & SDE Interview Candidates',
  weeks: [
    {
      week: 1,
      title: 'Complexity Analysis, Arrays & Two Pointers',
      level: 'Beginner',
      goal: 'Measure algorithm speed with Big-O and turn O(n²) loops into crisp O(n) scans.',
      lessons: [
        {
          id: 'dsa-w1-1',
          week: 1,
          order: 1,
          title: 'Big-O Time & Space Complexity',
          level: 'Beginner',
          readTime: '5 min',
          summary: 'Compare O(1), O(log n), O(n), O(n log n), and O(n²) growth before writing code.',
          explanation: [
            'Big-O describes how runtime or memory **grows** as input size `n` increases — dropping constants and smaller terms (e.g. `3n² + 10n` simplifies to `O(n²)`).',
            'Rule of thumb for coding interviews: computers run roughly `~10⁸` simple operations per second. So if `n = 10⁵`, `O(n²)` (`10¹⁰`) times out while `O(n log n)` or `O(n)` passes easily!',
          ],
          analogy: 'O(1) is jumping to a bookmarked page; O(log n) is splitting a dictionary in half repeatedly; O(n) is reading every page from 1 to the end.',
          keyPoints: [
            'Binary search = O(log n); Merge/TimSort = O(n log n); Hash lookup = O(1) avg.',
            'Always analyze BOTH time and auxiliary space complexity.',
            'Recursion uses O(depth) call-stack space.',
          ],
          code: `// O(n) single pass vs O(n^2) nested loops
function hasDuplicate(nums) {
  const seen = new Set(); // O(n) space
  for (const x of nums) {
    if (seen.has(x)) return true; // O(1) avg
    seen.add(x);
  }
  return false;
}
console.log(hasDuplicate([3, 1, 4, 1]));`,
          output: `true`,
          commonMistakes: [
            'Calling `.includes()` inside a loop — that secretly makes it O(n²)!',
            'Forgetting recursion stack space when stating space complexity.',
          ],
          practicePrompt: 'If `n = 10⁵`, which complexities safely pass: O(n), O(n log n), or O(n²)?',
          practiceSolution: '`O(n)` and `O(n log n)` pass comfortably; `O(n²)` (~10¹⁰ ops) will time out.',
        },
        {
          id: 'dsa-w1-2',
          week: 1,
          order: 2,
          title: 'Two Pointers & Sliding Window Pattern',
          level: 'Beginner',
          readTime: '6 min',
          summary: 'Solve subarray, palindrome, and sorted-pair problems in linear O(n) time and O(1) extra space.',
          explanation: [
            '**Two pointers** place one index at the left end and one at the right (or slow/fast) to inspect pairs without nested loops.',
            '**Sliding window** maintains a running sum/count across a contiguous window `[left..right]`, adding the incoming element and subtracting the outgoing element in `O(1)` per step.',
          ],
          analogy: 'Imagine looking at a long sentence through a cardboard cutout showing 3 letters at a time — slide it right by 1 letter instead of re-reading all 3 from scratch.',
          keyPoints: [
            'Fixed window: add `nums[i]`, subtract `nums[i - k]`.',
            'Variable window: expand `right` always; shrink `left` while invariant is violated.',
            'Sorted Two-Sum uses left/right pointers moving inward based on sum vs target.',
          ],
          code: `function maxSubarraySum(nums, k) {
  let windowSum = 0, best = -Infinity;
  for (let i = 0; i < nums.length; i++) {
    windowSum += nums[i];
    if (i >= k) windowSum -= nums[i - k];
    if (i >= k - 1) best = Math.max(best, windowSum);
  }
  return best;
}
console.log(maxSubarraySum([2, 1, 5, 1, 3, 2], 3));`,
          output: `9`,
          commonMistakes: [
            'Using sliding window when negative numbers break a variable-size "sum <= k" monotonic invariant.',
            'Off-by-one bug checking `i >= k` vs `i >= k - 1`.',
          ],
          practicePrompt: 'What is the maximum sum of 2 consecutive elements in `[4, 2, 1, 7, 3]`?',
          practiceSolution: '`7 + 3 = 10` (found in O(n) time, O(1) space).',
        },
      ],
    },
    {
      week: 2,
      title: 'Trees, Graphs & BFS / DFS',
      level: 'Intermediate',
      goal: 'Traverse hierarchical and network data cleanly without infinite loops.',
      lessons: [
        {
          id: 'dsa-w2-1',
          week: 2,
          order: 1,
          title: 'BFS (Queue) vs DFS (Recursion/Stack)',
          level: 'Intermediate',
          readTime: '6 min',
          summary: 'Choose BFS for shortest unweighted paths and DFS for exhaustive exploration & cycle detection.',
          explanation: [
            '**BFS (Breadth-First Search)** explores level by level using a FIFO Queue — guaranteeing the **shortest path** (minimum edges) in unweighted graphs.',
            '**DFS (Depth-First Search)** plunges down one branch completely using recursion/stack before backtracking — great for connected components, topological sort, and tree paths.',
          ],
          analogy: 'BFS is ripples expanding outward in a pond; DFS is walking down a maze corridor until you hit a dead end, then stepping back.',
          keyPoints: [
            'ALWAYS track a `visited` set on graphs to prevent infinite loops on cycles.',
            'Mark nodes visited when ENQUEUING in BFS (not when dequeuing) to avoid duplicates.',
            'Time complexity for adjacency-list BFS/DFS is O(V + E).',
          ],
          code: `def bfs(graph, start):
    visited, queue = {start}, [start]
    order = []
    while queue:
        node = queue.pop(0)
        order.append(node)
        for nxt in graph.get(node, []):
            if nxt not in visited:
                visited.add(nxt)
                queue.append(nxt)
    return order

g = {"A": ["B", "C"], "B": ["D"], "C": ["D"], "D": []}
print("BFS order:", bfs(g, "A"))`,
          output: `BFS order: ['A', 'B', 'C', 'D']`,
          commonMistakes: [
            'Using `queue.pop(0)` on very large Python lists (use `collections.deque.popleft()` for true O(1)!).',
            'Forgetting `visited`, causing infinite recursion on undirected cycles.',
          ],
          practicePrompt: 'Which algorithm finds the minimum number of steps in an unweighted grid maze?',
          practiceSolution: 'BFS (Breadth-First Search), because it explores states in non-decreasing distance order.',
        },
      ],
    },
    {
      week: 3,
      title: 'Dynamic Programming (DP) Patterns',
      level: 'Advanced',
      goal: 'Convert exponential brute-force recursion into fast polynomial memoized/tabulated solutions.',
      lessons: [
        {
          id: 'dsa-w3-1',
          week: 3,
          order: 1,
          title: 'Memoization, Tabulation & Space Optimization',
          level: 'Advanced',
          readTime: '7 min',
          summary: 'Break overlapping subproblems into 3 clear steps: Define State → Write Recurrence → Optimize Space.',
          explanation: [
            'DP applies whenever a problem exhibits **optimal substructure** (best answer built from best sub-answers) AND **overlapping subproblems** (same calculation repeated many times).',
            'Classic families to master: 1D DP (Climbing Stairs, House Robber), 0/1 Knapsack, Coin Change, Longest Common Subsequence (LCS), and Grid Paths.',
          ],
          analogy: 'DP is writing the answer to `7 × 8 = 56` in a notebook instead of adding 7 eight times every single time someone asks.',
          keyPoints: [
            'Start by writing the recurrence clearly (`dp[i] = dp[i-1] + dp[i-2]`).',
            'Top-down = recursion + memo dict; Bottom-up = loop filling DP array.',
            'If `dp[i]` only reads the last 2 entries, drop space from O(n) to O(1)!',
          ],
          code: `function climbStairs(n) {
  if (n <= 2) return n;
  let prev2 = 1, prev1 = 2;
  for (let i = 3; i <= n; i++) {
    [prev2, prev1] = [prev1, prev1 + prev2];
  }
  return prev1;
}
console.log("Ways for 5 stairs:", climbStairs(5));`,
          output: `Ways for 5 stairs: 8`,
          commonMistakes: [
            'Jumping straight to bottom-up 2D arrays without first confirming the base case and recurrence.',
            'Wrong loop order in Coin Change (combinations vs permutations).',
          ],
          practicePrompt: 'How many distinct ways are there to climb 4 stairs taking 1 or 2 steps at a time?',
          practiceSolution: '5 ways: (1,1,1,1), (1,1,2), (1,2,1), (2,1,1), (2,2).',
        },
      ],
    },
  ],
};

export const INTERVIEW_TRACK: CurriculumTrack = {
  id: 'interview',
  name: 'Interview Prep',
  group: 'CS & Core',
  tagline: 'Core CS & System Design — OS, DBMS, Networking, REST APIs, caching, load balancers & scalable architecture.',
  audience: 'Final-Year Students, Freshers & Experienced Engineers',
  weeks: [
    {
      week: 1,
      title: 'Operating Systems, DBMS & Networking Essentials',
      level: 'Beginner',
      goal: 'Answer the highest-frequency CS fundamentals questions clearly and concisely.',
      lessons: [
        {
          id: 'int-w1-1',
          week: 1,
          order: 1,
          title: 'OS Processes vs Threads & DBMS ACID Properties',
          level: 'Beginner',
          readTime: '6 min',
          summary: 'Master memory isolation, deadlocks, normalization, and reliable transactions.',
          explanation: [
            '**Process vs Thread:** A process has its own isolated memory space (heavy to create, safe from crashing neighbors). Threads share the process’s heap memory (lightweight, fast context switch, need locks/mutexes for shared data).',
            '**ACID Transactions:** Atomicity (all or nothing), Consistency (schema invariants preserved), Isolation (concurrent users don’t see half-written data), Durability (committed data survives crashes).',
          ],
          analogy: 'Processes are separate apartments (own kitchen, locked doors); threads are roommates sharing the same kitchen — faster to hand a plate, but you need rules so two people don’t grab the same knife.',
          keyPoints: [
            '4 Deadlock conditions (Coffman): Mutual Exclusion, Hold & Wait, No Preemption, Circular Wait.',
            'Break ANY one condition to prevent deadlock.',
            'Normalization: 1NF (atomic cells) → 2NF (no partial deps) → 3NF (no transitive deps) → BCNF.',
          ],
          code: `-- Atomic bank transfer transaction
BEGIN;
  UPDATE accounts SET balance = balance - 500 WHERE id = 'A';
  UPDATE accounts SET balance = balance + 500 WHERE id = 'B';
COMMIT; -- If step 2 fails, ROLLBACK restores step 1!`,
          output: `COMMIT (both balances updated atomically)`,
          commonMistakes: [
            'Confusing authentication (401 — who are you?) with authorization (403 — are you allowed?).',
            'Assuming threads don’t affect each other if one crashes the process.',
          ],
          practicePrompt: 'Which ACID property guarantees a ₹500 transfer never deducts money without crediting the receiver?',
          practiceSolution: 'Atomicity ("all or nothing" execution via transaction commit/rollback).',
        },
        {
          id: 'int-w1-2',
          week: 1,
          order: 2,
          title: 'HTTP/REST APIs, TCP vs UDP & DNS',
          level: 'Intermediate',
          readTime: '5 min',
          summary: 'Trace exactly what happens when you type a URL in your browser.',
          explanation: [
            'Typing a URL triggers: **DNS lookup** (domain → IP) → **TCP 3-way handshake** → **TLS handshake** (for HTTPS) → **HTTP request/response** → browser parses HTML/CSS/JS and renders pixels.',
            '**TCP** guarantees ordered, reliable delivery (web, email, databases). **UDP** skips guarantees for ultra-low latency (video calls, gaming, DNS queries).',
          ],
          analogy: 'TCP is registered courier delivery with a signed receipt; UDP is tossing postcards quickly without waiting for signatures.',
          keyPoints: [
            '200 OK · 201 Created · 400 Bad Request · 401 Unauthenticated · 403 Forbidden · 404 Not Found · 429 Rate Limited · 500 Server Error.',
            'GET/PUT/DELETE are idempotent; POST typically creates new resources.',
          ],
          code: `POST /api/tasks   -> 201 Created   (creates new task)
GET  /api/tasks   -> 200 OK        (reads list)
PUT  /api/tasks/1 -> 200 OK        (replaces task id=1)
DEL  /api/tasks/1 -> 204 No Content`,
          output: `Clean RESTful CRUD status contract`,
          commonMistakes: [
            'Returning HTTP `200 OK` with `{ "error": "Unauthorized" }` instead of `401`.',
          ],
          practicePrompt: 'Which status code should an API return when a user exceeds rate limits?',
          practiceSolution: '`429 Too Many Requests`.',
        },
      ],
    },
    {
      week: 2,
      title: 'System Design Foundations',
      level: 'Advanced',
      goal: 'Design scalable web systems step by step covering load balancing, caching, queues, and sharding.',
      lessons: [
        {
          id: 'int-w2-1',
          week: 2,
          order: 1,
          title: 'Scaling Playbook: CDN, Load Balancer, Cache & Queues',
          level: 'Advanced',
          readTime: '7 min',
          summary: 'Walk through the proven architecture blocks asked in every system design round.',
          explanation: [
            'Always open system design answers by clarifying **functional requirements**, **non-functional requirements** (latency, availability, consistency), and rough traffic estimates.',
            'Scale read-heavy traffic with **CDNs** (static assets close to users), **read replicas**, and **caches** (Redis). Scale write spikes and slow background work (emails, video encoding) using **message queues** (Kafka, RabbitMQ, SQS).',
          ],
          analogy: 'A cache is keeping your most-used textbooks right on your desk instead of walking to the college library for every sentence.',
          keyPoints: [
            'Horizontal scaling (adding more stateless servers) beats infinite vertical scaling.',
            'Always discuss trade-offs: cache invalidation / stale data vs lower latency.',
            'Database sharding splits giant tables across multiple servers by shard key (e.g. user_id).',
          ],
          code: `Users -> CDN (Static Assets)
      -> Load Balancer (Round Robin / Least Conn)
         -> Stateless API Servers
            |--> Redis Cache (Read-Through, TTL)
            |--> Message Queue -> Async Workers
            |--> Primary DB (Writes) -> Read Replicas (Reads)`,
          output: `High-availability horizontally scalable topology`,
          commonMistakes: [
            'Jumping straight into microservices and Kafka before discussing simple single-DB bottlenecks.',
            'Storing login sessions in a single server’s local RAM behind a load balancer.',
          ],
          practicePrompt: 'How do you prevent losing an email notification job if a worker server crashes?',
          practiceSolution: 'Use a persistent message queue with acknowledgements (ACK only after sending succeeds) and retry/dead-letter queues.',
        },
      ],
    },
  ],
};
