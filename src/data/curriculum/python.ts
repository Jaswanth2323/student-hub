import type { CurriculumTrack } from './types';

export const PYTHON_TRACK: CurriculumTrack = {
  id: 'python',
  name: 'Python',
  group: 'Languages',
  tagline: 'Complete zero-to-advanced Python — syntax, data structures, files, OOP, decorators, async & real-world tooling.',
  audience: 'Beginners, Students, Data/AI Learners & IT Professionals',
  weeks: [
    {
      week: 1,
      title: 'Foundations: Setup, Variables, Types & Input/Output',
      level: 'Beginner',
      goal: 'Read and write your first Python programs confidently with variables, core data types, operators, and string formatting.',
      lessons: [
        {
          id: 'py-w1-1',
          week: 1,
          order: 1,
          title: 'Your First Program, Comments & Indentation',
          level: 'Beginner',
          readTime: '4 min',
          summary: 'How Python executes top-to-bottom, prints output, ignores comments, and uses indentation instead of curly braces.',
          explanation: [
            'Python is an interpreted, beginner-friendly language designed to read close to plain English. You run a `.py` file and Python executes lines from top to bottom without needing a separate compilation step or a `main()` boilerplate.',
            'Unlike C, C++, or Java which use `{ }` braces to group code blocks, Python uses indentation (4 spaces by convention). Consistent indentation is required — mixing spaces and tabs causes an `IndentationError`.',
            'Use `#` for single-line comments to explain why a piece of code exists. Python ignores everything after `#` on that line.',
          ],
          analogy: 'Think of indentation like bullet nesting in a notebook: every sub-point shifted right belongs inside the heading above it.',
          keyPoints: [
            'print() displays text or values to the console and adds a new line automatically.',
            'Use 4 spaces per indentation level; never mix tabs and spaces.',
            'Comments start with # and help teammates (and future you) understand intent.',
          ],
          code: `# My first Python program
print("Welcome to Student Hub!")
print("Python", 3, "is easy to read", sep=" - ")

# Comments are ignored by Python
name = "Ananya"
print("Hello,", name)`,
          output: `Welcome to Student Hub!
Python - 3 - is easy to read
Hello, Ananya`,
          commonMistakes: [
            'Writing Print() with a capital P — Python is case-sensitive (it must be print()).',
            'Forgetting quotes around text strings: print(Hello) causes a NameError.',
          ],
          practicePrompt: 'Print your name, college/school, and your goal on three separate lines using print().',
          practiceSolution: `print("Name: Aarav")
print("College: NIT Trichy")
print("Goal: Become a full-stack & AI engineer")`,
        },
        {
          id: 'py-w1-2',
          week: 1,
          order: 2,
          title: 'Variables, Core Data Types & Type Conversion',
          level: 'Beginner',
          readTime: '5 min',
          summary: 'Store numbers, text, booleans, and empty values using dynamic typing and convert safely between types.',
          explanation: [
            'A variable is simply a named label pointing to a value stored in memory. In Python you do not declare types explicitly — Python figures out the type at runtime (dynamic typing).',
            'The five foundational types you will use every day are `int` (whole numbers), `float` (decimals), `str` (text), `bool` (`True` or `False`), and `None` (represents "no value yet").',
            'User input from `input()` is always a `str`. To do math with it, explicitly convert it using `int()`, `float()`, or check the type with `type(value)`.',
          ],
          analogy: 'A variable is like a sticky note placed on a jar — you can peel the note off a jar of sugar and stick it on a jar of rice.',
          keyPoints: [
            'Use snake_case names like total_marks and user_age (never start with a digit).',
            'Check any variable’s type using type(x).',
            'True, False, and None must start with capital letters.',
          ],
          code: `student_name = "Karthik"   # str
semester = 4               # int
cgpa = 8.75                # float
is_placed = False          # bool
internship = None          # NoneType

print(type(student_name), type(cgpa))

# Explicit type conversion
marks_text = "92"
marks_num = int(marks_text)
print("Next score:", marks_num + 5)`,
          output: `<class 'str'> <class 'float'>
Next score: 97`,
          commonMistakes: [
            'Adding a string and number directly: "Marks: " + 90 raises TypeError — use f"Marks: {90}" or str(90).',
            'Calling int("8.5") directly raises ValueError — convert via int(float("8.5")) first.',
          ],
          practicePrompt: 'Take two string numbers "15" and "2.5", convert them to numbers, add them, and print the result with its type.',
          practiceSolution: `a = int("15")
b = float("2.5")
total = a + b
print(total, type(total))`,
        },
        {
          id: 'py-w1-3',
          week: 1,
          order: 3,
          title: 'Operators, Expressions & f-Strings',
          level: 'Beginner',
          readTime: '5 min',
          summary: 'Arithmetic, comparison, logical operators, and clean modern formatting using f-strings.',
          explanation: [
            'Arithmetic operators cover `+`, `-`, `*`, `/` (always returns float), `//` (floor integer division), `%` (remainder/modulo), and `**` (exponent/power).',
            'Comparison operators (`==`, `!=`, `<`, `<=`, `>`, `>=`) always return a `bool`. Combine conditions using English keywords `and`, `or`, and `not`.',
            'f-strings (`f"Hello {name}"`) are the cleanest, fastest way to embed expressions and format decimals (like `{cgpa:.2f}`) inside strings.',
          ],
          analogy: 'Think of `//` as counting how many full 5-rupee coins fit in ₹17 (3 coins), while `%` is the leftover ₹2.',
          keyPoints: [
            'Single `=` assigns a value; double `==` checks equality.',
            'Use `% 2 == 0` to test whether a number is even.',
            'Use f"{value:.2f}" to display numbers rounded to 2 decimal places.',
          ],
          code: `total_classes = 45
attended = 35
pct = (attended / total_classes) * 100
eligible = pct >= 75 and attended > 20

print(f"Attendance: {pct:.2f}%")
print(f"Floor div 17 // 5 = {17 // 5}, Remainder 17 % 5 = {17 % 5}")
print(f"2^5 = {2 ** 5}, Exam eligible: {eligible}")`,
          output: `Attendance: 77.78%
Floor div 17 // 5 = 3, Remainder 17 % 5 = 2
2^5 = 32, Exam eligible: True`,
          commonMistakes: [
            'Writing `=` instead of `==` inside an if condition (causes SyntaxError).',
            'Using `&&` or `||` from Java/C — Python uses `and`, `or`, `not`.',
          ],
          practicePrompt: 'Compute the percentage for 418 marks out of 500 and print it formatted to 1 decimal place with an f-string.',
          practiceSolution: `obtained, total = 418, 500
pct = (obtained / total) * 100
print(f"Percentage: {pct:.1f}%")`,
        },
        {
          id: 'py-w1-4',
          week: 1,
          order: 4,
          title: 'Conditionals: if, elif, else & Match-Case',
          level: 'Beginner',
          readTime: '5 min',
          summary: 'Make smart branching decisions based on user inputs, scores, and rules.',
          explanation: [
            '`if`, `elif` (else if), and `else` evaluate conditions top to bottom and run ONLY the first branch whose condition is `True`.',
            'Python also supports ternary expressions (`"Pass" if score >= 40 else "Fail"`) for short inline choices, and structural `match/case` (Python 3.10+) as a cleaner alternative to long `elif` chains.',
            'Truthiness rule: empty values (`0`, `""`, `[]`, `{}`, `None`) evaluate to `False` in an `if` check; non-empty values evaluate to `True`.',
          ],
          analogy: 'Like a railway junction switch — the train takes the first open track that matches its destination.',
          keyPoints: [
            'Order overlapping conditions from strictest (highest) to broadest (lowest).',
            'Use `if not items:` to check cleanly if a list or string is empty.',
            'End every if/elif/else/case header with a colon `:`.',
          ],
          code: `score = 84

if score >= 90:
    grade = "O (Outstanding)"
elif score >= 80:
    grade = "A+ (Excellent)"
elif score >= 60:
    grade = "B (Good)"
else:
    grade = "Needs Practice"

status = "Pass" if score >= 40 else "Fail"
print(f"Score {score} -> {grade} | {status}")`,
          output: `Score 84 -> A+ (Excellent) | Pass`,
          commonMistakes: [
            'Checking `score >= 60` before `score >= 90` — then 95 would match 60 first!',
            'Forgetting the trailing colon `:` after `if condition`.',
          ],
          practicePrompt: 'Write an if/elif/else block that classifies a number as Positive, Negative, or Zero.',
          practiceSolution: `num = -7
if num > 0:
    print("Positive")
elif num < 0:
    print("Negative")
else:
    print("Zero")`,
        },
      ],
    },
    {
      week: 2,
      title: 'Loops, Strings & Core Data Structures',
      level: 'Beginner',
      goal: 'Automate repetition with loops and organize real data with strings, lists, tuples, sets, and dictionaries.',
      lessons: [
        {
          id: 'py-w2-1',
          week: 2,
          order: 1,
          title: 'for Loops, while Loops, range() & Control Statements',
          level: 'Beginner',
          readTime: '6 min',
          summary: 'Iterate cleanly over sequences, repeat until a condition changes, and control loops with break/continue.',
          explanation: [
            'Use a `for` loop when you know what you are looping over (a list, string, or `range(start, stop, step)`). Note that `range(1, 5)` produces `1, 2, 3, 4` — the stop value is always excluded.',
            'Use a `while` loop when you repeat until a condition becomes `False` (for example, prompting until a user enters valid input). Always update the loop condition inside `while` to avoid infinite loops.',
            '`break` exits the loop immediately, `continue` skips the rest of the current iteration, and `enumerate()` gives you both the index and value together cleanly.',
          ],
          analogy: 'A `for` loop reads every page of a fixed chapter; a `while` loop keeps studying until you feel ready.',
          keyPoints: [
            'range(5) yields 0, 1, 2, 3, 4 (5 items, stops before 5).',
            'Use enumerate(items, start=1) instead of manual index counters.',
            'break stops the entire loop; continue jumps to the next round.',
          ],
          code: `subjects = ["Math", "DBMS", "DSA", "OS"]
for i, sub in enumerate(subjects, start=1):
    print(f"{i}. {sub}")

total = 0
for n in range(1, 6):
    if n == 3:
        continue  # skip 3
    total += n
print("Sum skipping 3:", total)`,
          output: `1. Math
2. DBMS
3. DSA
4. OS
Sum skipping 3: 12`,
          commonMistakes: [
            'Forgetting to increment the counter inside a `while` loop, creating an infinite loop.',
            'Expecting range(1, 10) to include 10 — it ends at 9.',
          ],
          practicePrompt: 'Print all even numbers from 2 to 10 using a for loop with range().',
          practiceSolution: `for n in range(2, 11, 2):
    print(n)`,
        },
        {
          id: 'py-w2-2',
          week: 2,
          order: 2,
          title: 'Strings: Indexing, Slicing & Essential Methods',
          level: 'Beginner',
          readTime: '5 min',
          summary: 'Inspect, slice, clean, search, split, and join text safely (strings are immutable).',
          explanation: [
            'Strings are ordered sequences of characters. Index `0` is the first character and index `-1` is the last character.',
            'Slicing uses `text[start:stop:step]`. A classic Python trick is `text[::-1]` to reverse a string in one expression.',
            'Strings are **immutable** — methods like `.strip()`, `.lower()`, `.replace()`, `.split()`, and `.join()` always return a new string rather than modifying the original in place.',
          ],
          analogy: 'A string is like a printed receipt: you can photocopy a modified version, but you cannot erase ink off the original.',
          keyPoints: [
            'text.strip() removes accidental leading/trailing whitespace.',
            '",".join(list_of_strings) combines a list cleanly back into text.',
            'Use `"sub" in text` to check substring membership.',
          ],
          code: `raw = "  Python, Java, SQL  "
cleaned = raw.strip().lower()
skills = [s.strip() for s in cleaned.split(",")]

print("Skills:", skills)
print("Joined:", " | ".join(skills).upper())
print("Reverse 'code':", "code"[::-1])`,
          output: `Skills: ['python', 'java', 'sql']
Joined: PYTHON | JAVA | SQL
Reverse 'code': edoc`,
          commonMistakes: [
            'Doing `text[0] = "H"` — raises TypeError because strings cannot be mutated.',
            'Calling `text.lower()` without storing the returned string.',
          ],
          practicePrompt: 'Given email = "  User@Example.COM ", normalize it to lowercase without spaces and extract the domain after "@".',
          practiceSolution: `email = "  User@Example.COM ".strip().lower()
domain = email.split("@")[1]
print(domain)`,
        },
        {
          id: 'py-w2-3',
          week: 2,
          order: 3,
          title: 'Lists, Tuples & Sets — When to Use Which',
          level: 'Beginner',
          readTime: '6 min',
          summary: 'Compare Python’s three sequential/unique collections by mutability, order, duplicates, and speed.',
          explanation: [
            '**List (`[]`)**: Ordered, mutable, allows duplicates. Use for dynamic items like tasks, scores, or shopping carts (`.append()`, `.pop()`, `.sort()`).',
            '**Tuple (`()`)**: Ordered, **immutable**, allows duplicates. Ideal for fixed records like `(lat, lng)` coordinates or returning multiple values from a function.',
            '**Set (`{}`)**: Unordered, mutable, **unique values only**. Lookup (`x in my_set`) is `O(1)` average time — dramatically faster than scanning a list for membership or deduplicating!',
          ],
          analogy: 'List = editable to-do sheet, Tuple = laminated ID card, Set = guest badge list where no duplicate name is allowed.',
          keyPoints: [
            'Use a set to deduplicate items or test fast membership with `in`.',
            'Single-item tuple needs a trailing comma: `(42,)`, otherwise it is just an int.',
            'Use `list.copy()` or `items[:]` to avoid mutating the original list accidentally.',
          ],
          code: `scores = [85, 92, 85, 78, 92]
scores.append(95)

unique_scores = set(scores)
point = (17.38, 78.48)  # immutable tuple
lat, lng = point        # unpacking

print("Sorted:", sorted(scores, reverse=True))
print("Unique count:", len(unique_scores), unique_scores)
print(f"Location: {lat}, {lng}")`,
          output: `Sorted: [95, 92, 92, 85, 85, 78]
Unique count: 4 {92, 85, 78, 95}
Location: 17.38, 78.48`,
          commonMistakes: [
            'Using `{}` to create an empty set — `{}` makes an empty dict! Always use `set()`.',
            'Calling `b = a` expecting a copy; both names point to the SAME list unless you use `a.copy()`.',
          ],
          practicePrompt: 'Remove duplicates from ["py", "js", "py", "sql", "js"] and print the sorted unique languages.',
          practiceSolution: `langs = ["py", "js", "py", "sql", "js"]
print(sorted(set(langs)))`,
        },
        {
          id: 'py-w2-4',
          week: 2,
          order: 4,
          title: 'Dictionaries & Comprehensions',
          level: 'Beginner',
          readTime: '6 min',
          summary: 'Store key-value pairs with O(1) lookup and transform collections concisely using comprehensions.',
          explanation: [
            'Dictionaries (`{key: value}`) map unique immutable keys (like strings or numbers) to any value. Access safely using `.get(key, default)` to avoid crashing with `KeyError`.',
            'Loop over both keys and values cleanly with `for key, value in d.items():`.',
            'List and dictionary comprehensions let you build transformed or filtered collections in one readable line: `[expr for item in items if condition]`.',
          ],
          analogy: 'A dictionary works like your phone’s contact list — you look up a friend’s name directly instead of reading every phone number from the top.',
          keyPoints: [
            'Always prefer `d.get(key, 0)` over `d[key]` when a key might be missing.',
            'Comprehensions are great for short transforms; use normal loops for complex multi-step logic.',
            'Nested dicts model JSON API responses naturally.',
          ],
          code: `marks = {"Math": 92, "Physics": 78, "DSA": 95}
print("English:", marks.get("English", "Not taken"))

# Count word frequencies
words = ["python", "sql", "python", "ai", "sql", "python"]
freq = {}
for w in words:
    freq[w] = freq.get(w, 0) + 1
print("Frequencies:", freq)

# List & dict comprehensions
top = {k: v for k, v in marks.items() if v >= 85}
squares = [n * n for n in range(1, 6)]
print("Top subjects:", top, "| Squares:", squares)`,
          output: `English: Not taken
Frequencies: {'python': 3, 'sql': 2, 'ai': 1}
Top subjects: {'Math': 92, 'DSA': 95} | Squares: [1, 4, 9, 16, 25]`,
          commonMistakes: [
            'Using a mutable list as a dict key (`{[1, 2]: "a"}`) raises TypeError: unhashable type.',
            'Forgetting `.items()` when unpacking key and value in a for loop.',
          ],
          practicePrompt: 'Using a list comprehension, create a list of words longer than 3 letters from ["ai", "code", "db", "python", "sql"].',
          practiceSolution: `words = ["ai", "code", "db", "python", "sql"]
long_words = [w for w in words if len(w) > 3]
print(long_words)`,
        },
      ],
    },
    {
      week: 3,
      title: 'Functions, Modules, Scope & Functional Tools',
      level: 'Intermediate',
      goal: 'Break complex problems into reusable functions, understand variable scope, and organize code across modules.',
      lessons: [
        {
          id: 'py-w3-1',
          week: 3,
          order: 1,
          title: 'Functions, Default Arguments, *args & **kwargs',
          level: 'Intermediate',
          readTime: '6 min',
          summary: 'Write clean, documented functions with flexible positional and keyword arguments.',
          explanation: [
            'Functions avoid repeating code and let you test logic independently. Use `def func_name(params):` and `return` to send a result back (if omitted, Python returns `None`).',
            'Default parameters (`def greet(name="Student")`) make arguments optional. `*args` collects extra positional arguments as a tuple, and `**kwargs` collects extra keyword arguments as a dict.',
            'Never use a mutable value like `items=[]` as a default argument — Python creates it only ONCE when defining the function, causing bugs across calls! Use `items=None` instead.',
          ],
          analogy: 'A function is like a coffee machine: you give inputs (beans + water), press start, and get a predictable output (espresso) every time.',
          keyPoints: [
            'return sends a value to the caller; print only displays on screen.',
            'Use items=None instead of items=[] for default list/dict parameters.',
            'Add type hints like `(a: int, b: int) -> int` for clarity.',
          ],
          code: `def add_task(title: str, tags: list[str] | None = None, **meta) -> dict:
    return {"title": title, "tags": tags or [], "meta": meta}

def average(*nums: float) -> float:
    return sum(nums) / len(nums) if nums else 0.0

print(add_task("Revise SQL", priority="High", due="Mon"))
print(f"Average: {average(80, 90, 95):.2f}")`,
          output: `{'title': 'Revise SQL', 'tags': [], 'meta': {'priority': 'High', 'due': 'Mon'}}
Average: 88.33`,
          commonMistakes: [
            'Forgetting `return`, so the caller unexpectedly receives `None`.',
            'Using `def f(x=[]):` which leaks list items between separate calls.',
          ],
          practicePrompt: 'Write a function `is_palindrome(text: str) -> bool` that ignores case and spaces.',
          practiceSolution: `def is_palindrome(text: str) -> bool:
    cleaned = "".join(ch.lower() for ch in text if ch.isalnum())
    return cleaned == cleaned[::-1]

print(is_palindrome("Race car"))`,
        },
        {
          id: 'py-w3-2',
          week: 3,
          order: 2,
          title: 'Variable Scope (LEGB), Recursion & Lambda Functions',
          level: 'Intermediate',
          readTime: '6 min',
          summary: 'Understand how Python resolves variable names, write clean recursive base cases, and use lambdas for sorting.',
          explanation: [
            'Python looks up names in **LEGB** order: Local → Enclosing (outer function) → Global (module) → Built-in (`len`, `sum`). Passing values via parameters and `return` is much safer than mutating globals.',
            'A **lambda** is a tiny anonymous one-line function: `lambda x: x[1]`. It shines as a `key=` argument in `sorted()`, `min()`, or `max()`.',
            '**Recursion** happens when a function calls itself on a smaller subproblem. Always define a **base case** first so it stops cleanly.',
          ],
          analogy: 'Recursion is like Russian nesting dolls — you open smaller dolls until you hit the solid smallest one (base case).',
          keyPoints: [
            'Avoid mutating global variables; pass inputs explicitly.',
            'Every recursive function MUST have a reachable base case.',
            'Use sorted(items, key=lambda x: ...) for custom ordering.',
          ],
          code: `students = [("Riya", 8.9), ("Dev", 7.6), ("Meera", 9.4)]
ranked = sorted(students, key=lambda s: s[1], reverse=True)
print("Ranked:", ranked)

def factorial(n: int) -> int:
    if n <= 1:
        return 1  # base case
    return n * factorial(n - 1)

print("5! =", factorial(5))`,
          output: `Ranked: [('Meera', 9.4), ('Riya', 8.9), ('Dev', 7.6)]
5! = 120`,
          commonMistakes: [
            'Missing the base case in recursion causes `RecursionError: maximum recursion depth exceeded`.',
            'Overusing complex nested lambdas where a named `def` would be far clearer.',
          ],
          practicePrompt: 'Sort [("pen", 10), ("notebook", 80), ("eraser", 5)] by price ascending using lambda.',
          practiceSolution: `items = [("pen", 10), ("notebook", 80), ("eraser", 5)]
print(sorted(items, key=lambda item: item[1]))`,
        },
        {
          id: 'py-w3-3',
          week: 3,
          order: 3,
          title: 'Modules, Packages, Virtual Environments & pip',
          level: 'Intermediate',
          readTime: '5 min',
          summary: 'Reuse Python’s rich standard library, install packages cleanly, and isolate project dependencies with venv.',
          explanation: [
            'Any `.py` file is a module you can import into another file. A folder containing modules is a package. Python ships with "batteries included" standard modules like `math`, `datetime`, `pathlib`, `json`, `collections`, and `random`.',
            'Always create an isolated virtual environment (`python -m venv .venv`) per project so Package A needing Django 4 never conflicts with Package B needing Django 5.',
            'Use `if __name__ == "__main__":` so test/demo code runs only when executing that file directly, NOT when another module imports it.',
          ],
          analogy: 'A virtual environment is like a separate toolbox for each project — changing a wrench for your bike will not mess up your laptop repair kit.',
          keyPoints: [
            'Use `pip freeze > requirements.txt` to share exact dependencies.',
            'Never name your file `random.py` or `json.py` — it shadows the standard library!',
            'Prefer specific imports like `from pathlib import Path` over `from x import *`.',
          ],
          code: `from collections import Counter
from datetime import date

logs = ["login", "quiz", "login", "planner", "login"]
print("Top actions:", Counter(logs).most_common(2))
print("Today:", date.today().isoformat())

if __name__ == "__main__":
    print("Running directly as main script")`,
          output: `Top actions: [('login', 3), ('quiz', 1)]
Today: 2026-12-30
Running directly as main script`,
          commonMistakes: [
            'Installing packages globally instead of activating `.venv` first.',
            'Naming a script `math.py` and then hitting AttributeError when importing `math.sqrt`.',
          ],
          practicePrompt: 'Import Counter from collections and find the most common letter in "banana".',
          practiceSolution: `from collections import Counter
print(Counter("banana").most_common(1))`,
        },
      ],
    },
    {
      week: 4,
      title: 'Files, JSON, Error Handling & Debugging',
      level: 'Intermediate',
      goal: 'Persist data safely to disk, parse structured JSON, handle unexpected failures gracefully, and validate assumptions.',
      lessons: [
        {
          id: 'py-w4-1',
          week: 4,
          order: 1,
          title: 'Exception Handling: try, except, else, finally & raise',
          level: 'Intermediate',
          readTime: '6 min',
          summary: 'Prevent crashes by catching specific exceptions, cleaning up resources, and raising clear domain errors.',
          explanation: [
            'Runtime errors like dividing by zero (`ZeroDivisionError`), missing dict keys (`KeyError`), or bad conversions (`ValueError`) crash your program unless caught inside a `try / except` block.',
            'Always catch **specific** exceptions rather than bare `except:`, which hides real bugs. Use `else` for code that runs only if no error occurred, and `finally` for cleanup that must always run.',
            'Use `raise ValueError("...")` inside your functions to reject invalid input loudly and clearly.',
          ],
          analogy: 'Think of `try/except` as a safety net under a trapeze — it prevents a fatal fall while letting you log exactly what slipped.',
          keyPoints: [
            'Catch specific exception classes (ValueError, FileNotFoundError, KeyError).',
            'Never swallow errors silently with `except: pass`.',
            'raise explicit ValueError/TypeError messages to make debugging effortless.',
          ],
          code: `def divide(a: float, b: float) -> float:
    if b == 0:
        raise ValueError("Denominator cannot be zero")
    return a / b

for x, y in [(10, 2), (10, 0)]:
    try:
        res = divide(x, y)
    except ValueError as err:
        print("Handled error:", err)
    else:
        print(f"{x} / {y} = {res}")`,
          output: `10 / 2 = 5.0
Handled error: Denominator cannot be zero`,
          commonMistakes: [
            'Wrapping 100 lines inside one broad `try/except Exception:` block.',
            'Forgetting that `finally` runs even when there is a `return` inside `try`.',
          ],
          practicePrompt: 'Write a safe `parse_age(text)` function returning an int if valid (0–120) or raising ValueError otherwise.',
          practiceSolution: `def parse_age(text: str) -> int:
    age = int(text)
    if not (0 <= age <= 120):
        raise ValueError("Age must be between 0 and 120")
    return age`,
        },
        {
          id: 'py-w4-2',
          week: 4,
          order: 2,
          title: 'File Handling (with open), pathlib & JSON',
          level: 'Intermediate',
          readTime: '6 min',
          summary: 'Read and write text/JSON files reliably with context managers and cross-platform paths.',
          explanation: [
            'Always open files using the `with` statement (context manager) so Python automatically closes the file handle even if an exception occurs mid-read.',
            'Prefer `pathlib.Path` over manual string path concatenation — it works cleanly across Windows, macOS, and Linux.',
            'The `json` module serializes Python dicts/lists to JSON text (`json.dumps` / `json.dump`) and loads them back (`json.loads` / `json.load`) — essential for APIs and config files.',
          ],
          analogy: '`with open(...)` is like an automatic library check-in chute — you never forget to return the book when done.',
          keyPoints: [
            'Always specify `encoding="utf-8"` when reading/writing text files.',
            'Modes: "r" read, "w" overwrite, "a" append.',
            'json.dumps(obj, indent=2) creates readable formatted JSON.',
          ],
          code: `import json

student = {"name": "Sneha", "skills": ["Python", "SQL"], "cgpa": 9.1}
json_text = json.dumps(student, indent=2)
print(json_text)

# Parse JSON back into a Python dict
parsed = json.loads(json_text)
print("First skill:", parsed["skills"][0])`,
          output: `{
  "name": "Sneha",
  "skills": [
    "Python",
    "SQL"
  ],
  "cgpa": 9.1
}
First skill: Python`,
          commonMistakes: [
            'Opening a file with `"w"` mode accidentally erases its previous contents.',
            'Forgetting `with` leaves file descriptors open and leaks resources.',
          ],
          practicePrompt: 'Convert {"course": "DSA", "weeks": 12} to a JSON string and parse the "weeks" value back.',
          practiceSolution: `import json
raw = json.dumps({"course": "DSA", "weeks": 12})
print(json.loads(raw)["weeks"])`,
        },
        {
          id: 'py-w4-3',
          week: 4,
          order: 3,
          title: 'Regular Expressions (re) & Logging',
          level: 'Intermediate',
          readTime: '5 min',
          summary: 'Extract patterns from text with raw regex strings and replace print-debugging with structured logging.',
          explanation: [
            'Regular expressions (`re`) find, validate, and extract patterns like emails, phone numbers, dates, or order IDs. Always prefix regex patterns with `r"..."` (raw string) so backslashes like `\\d` are not treated as Python escapes.',
            'In production scripts, replace scattered `print()` calls with Python’s `logging` module so you can control severity levels (`DEBUG`, `INFO`, `WARNING`, `ERROR`) and timestamps.',
          ],
          analogy: 'Regex is like a smart Ctrl+F that can match "any 10 digits" instead of one fixed word.',
          keyPoints: [
            '\\d matches digits, \\w matches word chars, + means one or more.',
            'Use re.findall() for all matches; re.fullmatch() to validate an entire string.',
            'Use logging.warning() / logging.error() in real applications.',
          ],
          code: `import re

note = "Contact help@studenthub.in or backup 9876543210 before 2026-12-31."
emails = re.findall(r"[\\w.-]+@[\\w.-]+", note)
dates = re.findall(r"\\d{4}-\\d{2}-\\d{2}", note)
print("Emails:", emails)
print("Dates:", dates)`,
          output: `Emails: ['help@studenthub.in']
Dates: ['2026-12-31']`,
          commonMistakes: [
            'Forgetting the `r` prefix before regex strings.',
            'Writing overly complex regex where simple `.split()` or `in` works better.',
          ],
          practicePrompt: 'Use re.findall() to extract all integers from "Scores: 78, 84, and 95".',
          practiceSolution: `import re
print(re.findall(r"\\d+", "Scores: 78, 84, and 95"))`,
        },
      ],
    },
    {
      week: 5,
      title: 'Object-Oriented Programming (OOP) & Dataclasses',
      level: 'Intermediate',
      goal: 'Model real-world entities cleanly using classes, inheritance, encapsulation, dunder methods, and dataclasses.',
      lessons: [
        {
          id: 'py-w5-1',
          week: 5,
          order: 1,
          title: 'Classes, Objects, __init__ & Instance Methods',
          level: 'Intermediate',
          readTime: '6 min',
          summary: 'Bundle related data and behavior together using blueprints (classes) and instances (objects).',
          explanation: [
            'A **class** is a blueprint describing attributes (data) and methods (actions). An **object** is a specific instance created from that blueprint.',
            '`__init__` runs automatically when an object is created to initialize attributes. The first parameter `self` always refers to that specific instance.',
            'Class attributes are shared by all instances, whereas `self.attr` belongs uniquely to each object.',
          ],
          analogy: 'A class is an architectural floor plan; each house built from that plan is an object with its own paint color and address.',
          keyPoints: [
            'Class names use PascalCase (BankAccount, StudyTask).',
            'Always assign per-object fields inside __init__ using self.',
            'Methods keep validation rules right next to the data they protect.',
          ],
          code: `class BankAccount:
    def __init__(self, owner: str, balance: float = 0.0):
        self.owner = owner
        self.balance = balance

    def deposit(self, amount: float) -> None:
        if amount <= 0:
            raise ValueError("Deposit must be positive")
        self.balance += amount

acc = BankAccount("Priya", 1000)
acc.deposit(500)
print(f"{acc.owner}: ₹{acc.balance:.2f}")`,
          output: `Priya: ₹1500.00`,
          commonMistakes: [
            'Forgetting `self` as the first parameter of instance methods.',
            'Putting mutable lists directly on the class body instead of inside `__init__`.',
          ],
          practicePrompt: 'Add a `withdraw(amount)` method to BankAccount that raises ValueError if amount > balance.',
          practiceSolution: `def withdraw(self, amount: float) -> None:
    if amount > self.balance:
        raise ValueError("Insufficient balance")
    self.balance -= amount`,
        },
        {
          id: 'py-w5-2',
          week: 5,
          order: 2,
          title: 'Inheritance, Polymorphism, Encapsulation & super()',
          level: 'Intermediate',
          readTime: '6 min',
          summary: 'Reuse and specialize behavior across class hierarchies cleanly using OOP’s core pillars.',
          explanation: [
            '**Inheritance** lets a child class (`EngineeringStudent`) extend a parent class (`Student`), calling `super().__init__(...)` to reuse setup logic.',
            '**Polymorphism** means different subclasses can implement the same method name (`summary()`) differently, so callers treat them uniformly.',
            '**Encapsulation** protects internal state using a leading underscore convention (`_balance`) and `@property` getters/setters for validation.',
          ],
          analogy: 'A generic "Vehicle" class knows how to move; "ElectricCar" and "Bicycle" inherit that idea and define their own specific way of moving.',
          keyPoints: [
            'Prefer composition ("has-a") when classes don’t have a true "is-a" relationship.',
            'Call super() when extending a parent method.',
            'Use @property to add validation without changing attribute syntax.',
          ],
          code: `class Student:
    def __init__(self, name: str):
        self.name = name
    def role(self) -> str:
        return f"{self.name} — Student"

class EngineeringStudent(Student):
    def __init__(self, name: str, branch: str):
        super().__init__(name)
        self.branch = branch
    def role(self) -> str:
        return f"{self.name} — B.Tech {self.branch}"

people = [Student("Kiran"), EngineeringStudent("Neha", "CSE")]
for p in people:
    print(p.role())`,
          output: `Kiran — Student
Neha — B.Tech CSE`,
          commonMistakes: [
            'Forgetting to call `super().__init__()` in the subclass, leaving parent attributes unset.',
            'Creating deep 6-level inheritance trees that become hard to understand.',
          ],
          practicePrompt: 'Create a `Shape` base class with `area()` and override it in `Rectangle(w, h)`.',
          practiceSolution: `class Shape:
    def area(self) -> float:
        return 0.0

class Rectangle(Shape):
    def __init__(self, w: float, h: float):
        self.w, self.h = w, h
    def area(self) -> float:
        return self.w * self.h`,
        },
        {
          id: 'py-w5-3',
          week: 5,
          order: 3,
          title: 'Dataclasses & Magic (Dunder) Methods',
          level: 'Intermediate',
          readTime: '5 min',
          summary: 'Write concise data models with @dataclass and customize printing, equality, and length via dunder methods.',
          explanation: [
            'Dunder ("double underscore") methods like `__str__`, `__repr__`, `__eq__`, and `__len__` let your custom objects integrate naturally with `print()`, `==`, and `len()`.',
            'Python’s `@dataclass` decorator automatically generates `__init__`, `__repr__`, and `__eq__` for you — cutting 80% of boilerplate in real backend and ML projects.',
          ],
          analogy: '`@dataclass` is like having a personal assistant write the repetitive constructor and print formatting for every data model automatically.',
          keyPoints: [
            'Use `@dataclass(frozen=True)` for immutable value objects.',
            'Implement `__repr__` so debugging logs show meaningful values instead of `<Obj at 0x104>`.',
            'Dataclasses pair wonderfully with type hints.',
          ],
          code: `from dataclasses import dataclass

@dataclass(frozen=True)
class Course:
    code: str
    credits: int
    title: str

c1 = Course("CS201", 4, "Data Structures")
c2 = Course("CS201", 4, "Data Structures")
print(c1)
print("Equal?", c1 == c2)`,
          output: `Course(code='CS201', credits=4, title='Data Structures')
Equal? True`,
          commonMistakes: [
            'Trying to mutate a field on a `frozen=True` dataclass raises FrozenInstanceError.',
            'Forgetting `field(default_factory=list)` for list fields inside a dataclass.',
          ],
          practicePrompt: 'Define a `@dataclass` called `Book` with title, author, and pages, and print an instance.',
          practiceSolution: `from dataclasses import dataclass
@dataclass
class Book:
    title: str
    author: str
    pages: int
print(Book("Clean Code", "R. Martin", 464))`,
        },
      ],
    },
    {
      week: 6,
      title: 'Advanced Python: Decorators, Generators, Async & Testing',
      level: 'Advanced',
      goal: 'Master idiomatic production Python used in APIs, data engineering, automation, and AI pipelines.',
      lessons: [
        {
          id: 'py-w6-1',
          week: 6,
          order: 1,
          title: 'Decorators & Closures',
          level: 'Advanced',
          readTime: '7 min',
          summary: 'Wrap functions cleanly to add timing, logging, caching, or authentication without duplicating logic.',
          explanation: [
            'Because functions are first-class objects in Python, you can pass a function into another function and return a new wrapped function (**closure**).',
            'A **decorator** (`@timer`) applies that wrapper cleanly above any function definition. Frameworks like FastAPI (`@app.get`), Flask, and pytest (`@pytest.fixture`) rely heavily on decorators.',
            'Always include `@functools.wraps(fn)` on your wrapper so the original function keeps its name and docstring.',
          ],
          analogy: 'A decorator is like gift-wrapping a box — the gift inside stays untouched, while the wrapper adds extra polish or tracking around it.',
          keyPoints: [
            'Use `*args, **kwargs` in the wrapper so it works for any function signature.',
            'Apply `@wraps(fn)` from `functools` to preserve metadata.',
            'Great for retries, timing, rate limiting, and access checks.',
          ],
          code: `from functools import wraps
import time

def timed(fn):
    @wraps(fn)
    def wrapper(*args, **kwargs):
        start = time.perf_counter()
        result = fn(*args, **kwargs)
        ms = (time.perf_counter() - start) * 1000
        print(f"{fn.__name__} took {ms:.2f} ms")
        return result
    return wrapper

@timed
def sum_squares(n: int) -> int:
    return sum(i * i for i in range(n))

print("Result:", sum_squares(10_000))`,
          output: `sum_squares took 0.68 ms
Result: 333283335000`,
          commonMistakes: [
            'Forgetting to `return result` inside the wrapper, causing decorated functions to return None.',
            'Omitting `@wraps(fn)`, which replaces the function name with `"wrapper"`.',
          ],
          practicePrompt: 'Write a `@shout` decorator that converts a function’s string return value to uppercase.',
          practiceSolution: `def shout(fn):
    def wrapper(*args, **kwargs):
        return fn(*args, **kwargs).upper()
    return wrapper`,
        },
        {
          id: 'py-w6-2',
          week: 6,
          order: 2,
          title: 'Iterators, Generators (yield) & Memory Efficiency',
          level: 'Advanced',
          readTime: '6 min',
          summary: 'Process massive datasets lazily one item at a time instead of loading gigabytes into RAM.',
          explanation: [
            'A normal function builds a full list in memory and returns it all at once. A **generator** uses `yield` to pause and emit one item at a time on demand.',
            'Generator expressions use parentheses `(x * x for x in range(10**9))` instead of brackets `[]`, consuming near-zero constant memory even for millions of rows.',
          ],
          analogy: 'A list is downloading a whole 10-hour movie before watching; a generator is streaming one second at a time.',
          keyPoints: [
            'A generator can only be iterated ONCE before it is exhausted.',
            'Use `next(gen)` to pull the next item manually.',
            'Ideal for reading huge log files, CSV exports, and AI training batches.',
          ],
          code: `def countdown(n: int):
    while n > 0:
        yield n
        n -= 1

print("List from generator:", list(countdown(5)))

# Constant memory generator expression
total = sum(x * x for x in range(1, 101))
print("Sum of squares 1..100:", total)`,
          output: `List from generator: [5, 4, 3, 2, 1]
Sum of squares 1..100: 338350`,
          commonMistakes: [
            'Iterating over the same generator object twice and wondering why the second loop is empty.',
            'Mixing `yield` and returning a value expecting a list directly.',
          ],
          practicePrompt: 'Write a generator `evens(limit)` that yields even numbers from 0 up to limit.',
          practiceSolution: `def evens(limit: int):
    for n in range(0, limit + 1, 2):
        yield n
print(list(evens(8)))`,
        },
        {
          id: 'py-w6-3',
          week: 6,
          order: 3,
          title: 'Async/Await Concurrency & Unit Testing Basics',
          level: 'Advanced',
          readTime: '7 min',
          summary: 'Run multiple I/O-bound network calls concurrently with asyncio and verify code automatically with assert/pytest.',
          explanation: [
            'Use `asyncio` (`async def` + `await`) when your app waits on many network/database requests (APIs, LLM calls, scraping). `asyncio.gather()` runs independent coroutines concurrently on one thread.',
            'For CPU-heavy math (video encoding, matrix crunching), use `multiprocessing` instead of `asyncio` because of Python’s GIL.',
            'Automated tests (via `pytest` or built-in `unittest`) verify behavior in milliseconds whenever you refactor code — preventing regressions before shipping.',
          ],
          analogy: 'Synchronous code cooks dish 1 completely, then starts dish 2. Async code puts dish 1 in the oven and chops vegetables for dish 2 while waiting.',
          keyPoints: [
            'Always `await` coroutines inside an `async def` function.',
            'Use `asyncio.gather()` for concurrent API requests.',
            'Write small focused tests checking both normal cases and edge cases (empty, zero, invalid).',
          ],
          code: `import asyncio

async def fetch_score(name: str, delay: float) -> str:
    await asyncio.sleep(delay)
    return f"{name}: ready"

async def main():
    results = await asyncio.gather(
        fetch_score("Quiz", 0.1),
        fetch_score("Planner", 0.1),
    )
    print(results)

asyncio.run(main())`,
          output: `['Quiz: ready', 'Planner: ready']`,
          commonMistakes: [
            'Calling `time.sleep()` inside an async function — it blocks the entire event loop! Use `await asyncio.sleep()`.',
            'Calling an `async def` function without `await`, which returns a coroutine object instead of the result.',
          ],
          practicePrompt: 'Write a simple unit test assertion checking that `sum([1, 2, 3]) == 6` and `max([4, 9, 2]) == 9`.',
          practiceSolution: `def test_builtins():
    assert sum([1, 2, 3]) == 6
    assert max([4, 9, 2]) == 9
test_builtins()
print("All assertions passed!")`,
        },
      ],
    },
  ],
};
