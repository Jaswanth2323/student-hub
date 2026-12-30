import type { CurriculumTrack } from './types';

export const JAVA_TRACK: CurriculumTrack = {
  id: 'java',
  name: 'Java',
  group: 'Languages',
  tagline: 'Platform-independent enterprise programming — JVM basics, OOP, Collections, Streams, Exceptions & Multithreading.',
  audience: 'Engineering Students, Placement Prep & Backend Developers',
  weeks: [
    {
      week: 1,
      title: 'JVM, Core Syntax, Variables & Control Flow',
      level: 'Beginner',
      goal: 'Understand how Java compiles to bytecode and write strongly-typed programs with loops and conditions.',
      lessons: [
        {
          id: 'java-w1-1',
          week: 1,
          order: 1,
          title: 'How Java Works (JDK/JRE/JVM), Types & main()',
          level: 'Beginner',
          readTime: '5 min',
          summary: 'Write Once, Run Anywhere: compiling `.java` into `.class` bytecode executed by the JVM.',
          explanation: [
            'Java compiles human-readable source code (`Main.java`) into bytecode (`Main.class`) via `javac`. The Java Virtual Machine (JVM) then runs that bytecode on Windows, macOS, or Linux without rewriting code.',
            'Java is statically typed: every variable must declare its type (`int`, `double`, `boolean`, `char`, `String`). Note that `String` is a class (starts with capital S) while primitives are lowercase.',
          ],
          analogy: 'Bytecode is like sheet music — once written, any orchestra (JVM on Windows, Linux, Mac) can play it.',
          keyPoints: [
            'Class name must match the filename (Main.java contains class Main).',
            'Execution always begins at public static void main(String[] args).',
            'Use StringBuilder instead of + inside loops for performance.',
          ],
          code: `public class Main {
    public static void main(String[] args) {
        String name = "Rohan";
        int semester = 5;
        double cgpa = 8.65;
        System.out.printf("%s | Sem %d | CGPA %.2f%n", name, semester, cgpa);
    }
}`,
          output: `Rohan | Sem 5 | CGPA 8.65`,
          commonMistakes: [
            'Comparing two Strings with `==` instead of `.equals()` (`==` compares memory addresses!).',
            'Forgetting the trailing semicolon `;` at the end of statements.',
          ],
          practicePrompt: 'Declare an int age and boolean eligible (>= 18), and print the result.',
          practiceSolution: `int age = 19;
boolean eligible = age >= 18;
System.out.println("Eligible: " + eligible);`,
        },
        {
          id: 'java-w1-2',
          week: 1,
          order: 2,
          title: 'Conditionals, Loops, Arrays & Methods',
          level: 'Beginner',
          readTime: '5 min',
          summary: 'Control execution flow with if/switch, iterate over fixed-size arrays, and organize reusable methods.',
          explanation: [
            'Java supports `if/else`, modern arrow `switch`, classic `for`, enhanced `for-each` (`for (int x : arr)`), and `while` loops.',
            'Java arrays have a fixed length once created (`int[] nums = {10, 20, 30};`). Use `nums.length` (no parentheses) for array size, and `str.length()` for String length.',
          ],
          analogy: 'An array is like an egg carton with a fixed number of slots — fast to access any slot by number, but you cannot glue on extra slots later.',
          keyPoints: [
            'Use enhanced for-each when you do not need the index.',
            'Mark helper methods `static` if called directly from `main()`.',
            'Method overloading allows multiple methods with the same name and different parameter lists.',
          ],
          code: `public class ArraysDemo {
    static int sum(int[] arr) {
        int total = 0;
        for (int n : arr) total += n;
        return total;
    }
    public static void main(String[] args) {
        int[] marks = {80, 90, 85};
        System.out.println("Total: " + sum(marks));
    }
}`,
          output: `Total: 255`,
          commonMistakes: [
            'Accessing `arr[arr.length]` causes `ArrayIndexOutOfBoundsException` (valid indices are `0` to `length - 1`).',
            'Confusing `arr.length` with `list.size()` and `str.length()`.',
          ],
          practicePrompt: 'Write a method `max(int[] arr)` returning the largest integer in a non-empty array.',
          practiceSolution: `static int max(int[] arr) {
    int m = arr[0];
    for (int n : arr) if (n > m) m = n;
    return m;
}`,
        },
      ],
    },
    {
      week: 2,
      title: 'Object-Oriented Programming (OOP) in Java',
      level: 'Intermediate',
      goal: 'Design clean classes using constructors, encapsulation, inheritance, abstract classes, and interfaces.',
      lessons: [
        {
          id: 'java-w2-1',
          week: 2,
          order: 1,
          title: 'Classes, Constructors, Encapsulation & this',
          level: 'Intermediate',
          readTime: '6 min',
          summary: 'Protect internal object state with private fields, constructors, and validated getters/setters.',
          explanation: [
            'Encapsulation means keeping fields `private` and exposing controlled methods (`public`). This prevents callers from putting your object into invalid states (like negative salary or marks > 100).',
            'Use `this.field = field` inside constructors to distinguish instance fields from parameter names.',
          ],
          analogy: 'Encapsulation is like an ATM — you cannot reach inside to grab cash directly; you go through verified buttons and PIN checks.',
          keyPoints: [
            'Always keep domain fields `private`.',
            'Override `toString()` for clear debug output.',
            'Java 16+ `record Student(String name, double gpa) {}` removes boilerplate for immutable data.',
          ],
          code: `record Student(String name, double gpa) {
    String status() {
        return gpa >= 8.5 ? "Distinction" : "Good Standing";
    }
}
public class Demo {
    public static void main(String[] args) {
        Student s = new Student("Diya", 9.1);
        System.out.println(s.name() + " -> " + s.status());
    }
}`,
          output: `Diya -> Distinction`,
          commonMistakes: [
            'Making all fields `public`, breaking encapsulation across large codebases.',
            'Forgetting that defining a custom constructor removes the automatic no-arg default constructor.',
          ],
          practicePrompt: 'Create a class `Counter` with a private `int count`, `increment()`, and `getCount()`.',
          practiceSolution: `class Counter {
    private int count = 0;
    void increment() { count++; }
    int getCount() { return count; }
}`,
        },
        {
          id: 'java-w2-2',
          week: 2,
          order: 2,
          title: 'Inheritance, Interfaces & Abstract Classes',
          level: 'Intermediate',
          readTime: '6 min',
          summary: 'Achieve clean polymorphism and decoupled enterprise code using interfaces and `extends`.',
          explanation: [
            'Java supports single class inheritance (`class Dog extends Animal`) but **multiple interface implementation** (`class Service implements Auditable, Cacheable`).',
            'Use an **interface** to define a contract ("what it can do") and an **abstract class** when subclasses share common state and partial logic.',
          ],
          analogy: 'An interface is a USB-C port standard — any device implementing it plugs right in, whether it is a phone, SSD, or charger.',
          keyPoints: [
            'Always annotate overridden methods with `@Override` so the compiler catches typos.',
            'Program to interfaces: `List<String> list = new ArrayList<>();`.',
            'Interfaces can include `default` methods since Java 8.',
          ],
          code: `interface Notifier {
    void send(String msg);
}
class EmailNotifier implements Notifier {
    @Override
    public void send(String msg) {
        System.out.println("Email sent: " + msg);
    }
}
public class Main {
    public static void main(String[] args) {
        Notifier n = new EmailNotifier();
        n.send("Exam reminder tomorrow!");
    }
}`,
          output: `Email sent: Exam reminder tomorrow!`,
          commonMistakes: [
            'Trying to instantiate an interface or abstract class directly with `new`.',
            'Skipping `@Override` and accidentally overloading instead of overriding.',
          ],
          practicePrompt: 'Create a `PaymentMethod` interface with `pay(double amount)` and implement `UpiPayment`.',
          practiceSolution: `interface PaymentMethod { void pay(double amount); }
class UpiPayment implements PaymentMethod {
    public void pay(double amount) { System.out.println("Paid ₹" + amount + " via UPI"); }
}`,
        },
      ],
    },
    {
      week: 3,
      title: 'Collections Framework, Exceptions & Streams',
      level: 'Intermediate',
      goal: 'Process real-world datasets cleanly with ArrayList, HashMap, HashSet, Streams, and safe exception handling.',
      lessons: [
        {
          id: 'java-w3-1',
          week: 3,
          order: 1,
          title: 'ArrayList, HashMap, HashSet & equals/hashCode',
          level: 'Intermediate',
          readTime: '6 min',
          summary: 'Choose the right Java collection for ordered lists, unique sets, and O(1) key-value maps.',
          explanation: [
            '`ArrayList<T>` grows dynamically. `HashSet<T>` stores unique items. `HashMap<K, V>` maps keys to values in average `O(1)` lookup time.',
            'Critical interview rule: whenever you override `equals()` on a custom class used inside `HashMap`/`HashSet`, you **must** override `hashCode()` so equal objects land in the same bucket.',
          ],
          analogy: 'HashMap is a coat-check counter: hand over your ticket number (key) and get your exact coat (value) instantly.',
          keyPoints: [
            'Use `map.getOrDefault(key, 0)` for clean frequency counting.',
            'Collections store objects, not primitives — use `Integer`, `Double`, `Boolean`.',
            'Use `LinkedHashMap` to preserve insertion order or `TreeMap` for sorted keys.',
          ],
          code: `import java.util.*;

public class MapsDemo {
    public static void main(String[] args) {
        Map<String, Integer> freq = new HashMap<>();
        for (String w : List.of("java", "sql", "java", "cloud")) {
            freq.put(w, freq.getOrDefault(w, 0) + 1);
        }
        System.out.println(freq);
    }
}`,
          output: `{java=2, sql=1, cloud=1}`,
          commonMistakes: [
            'Modifying a List directly inside a `for-each` loop triggers `ConcurrentModificationException`.',
            'Using `HashMap` expecting sorted key order (use `TreeMap` instead).',
          ],
          practicePrompt: 'Count how many unique tags exist in `List.of("dsa", "java", "dsa", "oop")` using HashSet.',
          practiceSolution: `Set<String> unique = new HashSet<>(List.of("dsa", "java", "dsa", "oop"));
System.out.println(unique.size());`,
        },
        {
          id: 'java-w3-2',
          week: 3,
          order: 2,
          title: 'Exception Handling, Optional & Stream API',
          level: 'Intermediate',
          readTime: '6 min',
          summary: 'Write concise declarative pipelines with Streams (`filter`, `map`, `collect`) and prevent `NullPointerException`.',
          explanation: [
            'Java distinguishes **checked** exceptions (must be caught or declared with `throws`, like `IOException`) from **unchecked** runtime exceptions (`NullPointerException`, `IllegalArgumentException`).',
            'The **Stream API** lets you filter, transform, sort, and summarize collections cleanly without mutating the original list.',
          ],
          analogy: 'A Stream pipeline is like a factory conveyor belt: filter bad apples → wash → pack into a box.',
          keyPoints: [
            'Use try-with-resources `try (var r = ...) {}` to auto-close files/DB connections.',
            'Return `Optional<T>` when a lookup may legitimately find nothing.',
            'Streams are lazy — nothing runs until a terminal op like `.toList()` or `.sum()`.',
          ],
          code: `import java.util.*;

public class StreamDemo {
    public static void main(String[] args) {
        List<Integer> scores = List.of(55, 88, 92, 61, 79);
        List<Integer> high = scores.stream()
            .filter(s -> s >= 75)
            .sorted()
            .toList();
        System.out.println("Top scores: " + high);
    }
}`,
          output: `Top scores: [79, 88, 92]`,
          commonMistakes: [
            'Reusing a Stream after a terminal operation throws `IllegalStateException`.',
            'Calling `optional.get()` without checking `isPresent()` or using `orElse()`.',
          ],
          practicePrompt: 'Use a Stream to convert `List.of("a", "b", "c")` to uppercase and print it.',
          practiceSolution: `System.out.println(List.of("a", "b", "c").stream().map(String::toUpperCase).toList());`,
        },
      ],
    },
    {
      week: 4,
      title: 'Concurrency & Modern Backend Architecture',
      level: 'Advanced',
      goal: 'Understand threads, synchronization, and how Spring Boot powers production Java APIs.',
      lessons: [
        {
          id: 'java-w4-1',
          week: 4,
          order: 1,
          title: 'Multithreading, ExecutorService & Thread Safety',
          level: 'Advanced',
          readTime: '7 min',
          summary: 'Run tasks in parallel safely using thread pools and atomic/synchronized primitives.',
          explanation: [
            'Creating raw `new Thread()` for every task wastes OS resources. Use `ExecutorService` thread pools (`Executors.newFixedThreadPool`) to reuse worker threads efficiently.',
            'When multiple threads mutate the same counter simultaneously, race conditions corrupt data. Protect shared state using `synchronized`, `AtomicInteger`, or `ConcurrentHashMap`.',
          ],
          analogy: 'A thread pool is like a bank with 4 tellers serving a line of 50 customers — far better than hiring and firing 50 tellers at once.',
          keyPoints: [
            'Prefer `ExecutorService` / `CompletableFuture` over raw `Thread`.',
            'Always call `executor.shutdown()` so the JVM exits cleanly.',
            'Use `AtomicInteger` for lock-free counters across threads.',
          ],
          code: `import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicInteger;

public class PoolDemo {
    public static void main(String[] args) throws Exception {
        ExecutorService pool = Executors.newFixedThreadPool(2);
        AtomicInteger done = new AtomicInteger(0);
        pool.submit(done::incrementAndGet).get();
        pool.submit(done::incrementAndGet).get();
        pool.shutdown();
        System.out.println("Completed tasks: " + done.get());
    }
}`,
          output: `Completed tasks: 2`,
          commonMistakes: [
            'Using `HashMap` across multiple writer threads instead of `ConcurrentHashMap`.',
            'Forgetting `shutdown()`, leaving background threads keeping the app alive.',
          ],
          practicePrompt: 'Why is `AtomicInteger.incrementAndGet()` safer than `count++` across 2 threads?',
          practiceSolution: '`count++` is 3 non-atomic steps (read, add, write), which can lose updates; `AtomicInteger` performs it atomically at CPU level.',
        },
        {
          id: 'java-w4-2',
          week: 4,
          order: 2,
          title: 'Spring Boot REST & Layered Architecture Overview',
          level: 'Advanced',
          readTime: '6 min',
          summary: 'Understand the Controller → Service → Repository pattern used in enterprise Java backend services.',
          explanation: [
            'Most Indian enterprise & product Java backends run **Spring Boot**. It auto-configures an embedded server, dependency injection (IoC container), JSON serialization, and database ORM (JPA/Hibernate).',
            'Clean backend layering keeps responsibilities clear: **Controller** handles HTTP requests/responses, **Service** holds business rules, and **Repository** talks to the database.',
          ],
          analogy: 'Controller = waiter taking your order, Service = chef cooking the dish, Repository = pantry storing ingredients.',
          keyPoints: [
            'Constructor injection is preferred over `@Autowired` field injection.',
            'Never return database entities directly — map them to DTOs.',
            'Handle errors globally with `@RestControllerAdvice`.',
          ],
          code: `// Typical Spring Boot layered controller snippet
@RestController
@RequestMapping("/api/tasks")
class TaskController {
    private final TaskService service;
    TaskController(TaskService service) { this.service = service; }

    @GetMapping
    List<TaskDto> list() { return service.getAll(); }
}`,
          output: `GET /api/tasks -> 200 OK [ { "id": "1", "title": "Revise Java" } ]`,
          commonMistakes: [
            'Putting SQL/business logic directly inside `@RestController` methods.',
            'Exposing sensitive columns (password hashes) directly in API JSON responses.',
          ],
          practicePrompt: 'Which layer should validate "a student cannot enroll twice in the same course"?',
          practiceSolution: 'The Service layer (business rule enforcement), backed by a UNIQUE constraint in the Repository/database.',
        },
      ],
    },
  ],
};

export const C_TRACK: CurriculumTrack = {
  id: 'c',
  name: 'C',
  group: 'Languages',
  tagline: 'Understand how computers really work — compilation, arrays, pointers, memory layout, structs, heap & file I/O.',
  audience: 'First-Year CS/Engineering Students, Embedded & Systems Learners',
  weeks: [
    {
      week: 1,
      title: 'Compilation, Variables, Types & Control Flow',
      level: 'Beginner',
      goal: 'Write and trace clean C programs with format specifiers, conditionals, and loops.',
      lessons: [
        {
          id: 'c-w1-1',
          week: 1,
          order: 1,
          title: 'Structure of a C Program, printf/scanf & Types',
          level: 'Beginner',
          readTime: '5 min',
          summary: 'Headers, `main()`, primitive data types (`int`, `float`, `double`, `char`), and format specifiers.',
          explanation: [
            'C is compiled directly into fast machine code (e.g. `gcc main.c -o main`). Every program starts at `int main(void)` and returns `0` to indicate success.',
            'Use `#include <stdio.h>` for `printf` and `scanf`. Format specifiers tell `printf` how to interpret raw bytes: `%d` (int), `%f` (float), `%lf` (double), `%c` (char), `%s` (string).',
          ],
          analogy: 'Format specifiers are labels on storage boxes — telling printf whether the bits inside represent a letter or a whole number.',
          keyPoints: [
            'Always pass `&var` (address) to `scanf` for primitive variables.',
            'End every statement with `;` and compile with `-Wall -Wextra` to catch bugs early.',
            'Un-initialized local variables contain random garbage memory!',
          ],
          code: `#include <stdio.h>

int main(void) {
    int marks = 88;
    float pct = 88.5f;
    char grade = 'A';
    printf("Marks: %d | Pct: %.1f%% | Grade: %c\\n", marks, pct, grade);
    return 0;
}`,
          output: `Marks: 88 | Pct: 88.5% | Grade: A`,
          commonMistakes: [
            'Writing `scanf("%d", x)` without `&` causes a crash (segmentation fault).',
            'Integer division trap: `5 / 2` equals `2`, not `2.5` (use `5.0 / 2`).',
          ],
          practicePrompt: 'Print the byte sizes of `int`, `double`, and `char` using `sizeof`.',
          practiceSolution: `#include <stdio.h>
int main(void) {
    printf("int=%zu double=%zu char=%zu\\n", sizeof(int), sizeof(double), sizeof(char));
    return 0;
}`,
        },
        {
          id: 'c-w1-2',
          week: 1,
          order: 2,
          title: 'Functions, Arrays & Loops',
          level: 'Beginner',
          readTime: '5 min',
          summary: 'Decompose logic into functions and process contiguous arrays safely.',
          explanation: [
            'Functions in C must be declared (prototyped) before they are called. Arrays store elements of the same type right next to each other in memory — making indexing `O(1)`.',
            'C does NOT perform bounds checking on arrays: reading `arr[10]` on a 5-element array silently reads unrelated memory (undefined behavior).',
          ],
          analogy: 'A C array is a row of numbered lockers welded together — knowing locker #0’s address lets you calculate locker #3 instantly.',
          keyPoints: [
            'Always pass array length `int n` alongside the array to functions.',
            'Initialize accumulators like `int sum = 0;` explicitly.',
            'Remember: strings in C are char arrays ending with the null byte `\\0`.',
          ],
          code: `#include <stdio.h>

int array_sum(const int arr[], int n) {
    int sum = 0;
    for (int i = 0; i < n; i++) sum += arr[i];
    return sum;
}

int main(void) {
    int nums[] = {10, 20, 30, 40};
    printf("Sum = %d\\n", array_sum(nums, 4));
    return 0;
}`,
          output: `Sum = 100`,
          commonMistakes: [
            'Using `sizeof(arr) / sizeof(arr[0])` inside a function parameter — inside functions arrays decay to pointers!',
            'Forgetting the null terminator `\\0` when building C strings manually.',
          ],
          practicePrompt: 'Write a loop printing the first 5 multiples of 3.',
          practiceSolution: `for (int i = 1; i <= 5; i++) printf("%d ", i * 3);`,
        },
      ],
    },
    {
      week: 2,
      title: 'Pointers, Strings & Memory Intuition',
      level: 'Intermediate',
      goal: 'Master pointers — the single most important concept in C — cleanly without fear.',
      lessons: [
        {
          id: 'c-w2-1',
          week: 2,
          order: 1,
          title: 'Pointers, Addresses (&) & Dereferencing (*)',
          level: 'Intermediate',
          readTime: '6 min',
          summary: 'Read and mutate variables indirectly using memory addresses and pass-by-pointer.',
          explanation: [
            'A **pointer** (`int *p`) is simply a variable whose value is the **memory address** of another variable. `&x` means "address of x", and `*p` means "the value stored at address p".',
            'Because C passes arguments by value (copies them), functions like `swap(int *a, int *b)` need pointers to modify the caller’s original variables.',
          ],
          analogy: 'A normal variable is a house; a pointer is a piece of paper with that house’s GPS address written on it.',
          keyPoints: [
            'Always initialize unused pointers to `NULL` and check before dereferencing.',
            '`p + 1` moves forward by `sizeof(*p)` bytes, NOT 1 byte.',
            'Pass pointers (`const T *`) to avoid copying large structs.',
          ],
          code: `#include <stdio.h>

void swap(int *a, int *b) {
    int temp = *a;
    *a = *b;
    *b = temp;
}

int main(void) {
    int x = 5, y = 12;
    swap(&x, &y);
    printf("x=%d, y=%d\\n", x, y);
    return 0;
}`,
          output: `x=12, y=5`,
          commonMistakes: [
            'Dereferencing an uninitialized or `NULL` pointer causes immediate segmentation fault.',
            'Returning the address of a local stack variable (it becomes invalid when the function returns!).',
          ],
          practicePrompt: 'Write `void triple(int *n)` that multiplies the pointed integer by 3 in place.',
          practiceSolution: `void triple(int *n) { if (n != NULL) *n *= 3; }`,
        },
      ],
    },
    {
      week: 3,
      title: 'Structs & Dynamic Memory (Heap)',
      level: 'Advanced',
      goal: 'Create custom records with `struct` and safely allocate/free heap memory with `malloc`/`free`.',
      lessons: [
        {
          id: 'c-w3-1',
          week: 3,
          order: 1,
          title: 'Structs, malloc(), calloc() & free()',
          level: 'Advanced',
          readTime: '6 min',
          summary: 'Manage runtime-sized memory cleanly on the heap without leaks or dangling pointers.',
          explanation: [
            'Stack memory is fast and automatic, but small and fixed to function lifetime. **Heap memory** (`malloc`, `calloc`, `realloc`) lives until you explicitly call `free()`.',
            'Always check if `malloc()` returned `NULL` (out of memory), and set pointers to `NULL` after freeing them to avoid accidental use-after-free bugs.',
          ],
          analogy: 'Stack memory is a whiteboard erased when you leave the room; heap memory is a rented storage locker you must explicitly check out (`free`) when finished.',
          keyPoints: [
            'Pair every `malloc` / `calloc` with exactly one `free`.',
            'Use `->` to access struct fields through a pointer (`s->gpa`).',
            'Compile with `-fsanitize=address` during practice to catch leaks and overflows instantly.',
          ],
          code: `#include <stdio.h>
#include <stdlib.h>

typedef struct { int id; float gpa; } Student;

int main(void) {
    Student *s = malloc(sizeof(Student));
    if (!s) return 1;
    s->id = 101;
    s->gpa = 9.0f;
    printf("Student %d: GPA %.1f\\n", s->id, s->gpa);
    free(s);
    s = NULL;
    return 0;
}`,
          output: `Student 101: GPA 9.0`,
          commonMistakes: [
            'Forgetting `free(ptr)` creates memory leaks in long-running systems.',
            'Calling `free(ptr)` twice (double free) corrupts heap allocator metadata.',
          ],
          practicePrompt: 'Allocate an array of 5 ints with `calloc`, set index 2 to 42, print it, and free it.',
          practiceSolution: `int *a = calloc(5, sizeof(int));
if (a) { a[2] = 42; printf("%d\\n", a[2]); free(a); }`,
        },
      ],
    },
  ],
};

export const CPP_TRACK: CurriculumTrack = {
  id: 'cpp',
  name: 'C++',
  group: 'Languages',
  tagline: 'High-performance software & competitive programming — modern C++, references, OOP, STL & smart pointers.',
  audience: 'Competitive Programmers, Game/Systems Devs & Placement Prep',
  weeks: [
    {
      week: 1,
      title: 'Modern C++ Basics, References & I/O',
      level: 'Beginner',
      goal: 'Write clean modern C++ using `cin`/`cout`, `auto`, references, and range-based loops.',
      lessons: [
        {
          id: 'cpp-w1-1',
          week: 1,
          order: 1,
          title: 'Fast I/O, References (&) & Range-Based Loops',
          level: 'Beginner',
          readTime: '5 min',
          summary: 'Prefer references over raw pointers and avoid unnecessary copies with `const auto&`.',
          explanation: [
            'C++ extends C with classes, templates, exceptions, and the Standard Template Library (STL). A **reference** (`int& ref = x`) acts as a safe alias to an existing variable without pointer syntax.',
            'In competitive programming, add `ios::sync_with_stdio(false); cin.tie(nullptr);` and use `"\\n"` instead of `std::endl` to avoid slow buffer flushes.',
          ],
          analogy: 'A reference is a nickname for the exact same person — changing what the nickname wears changes what the person wears.',
          keyPoints: [
            'Use `const auto&` inside range loops to avoid copying strings/vectors.',
            'Prefer `long long` when sums can exceed `2 × 10⁹`.',
            'Use `"\\n"` instead of `endl` in tight output loops.',
          ],
          code: `#include <iostream>
#include <vector>

int main() {
    std::vector<int> scores = {75, 88, 94};
    for (const auto& s : scores) {
        std::cout << s << " ";
    }
    std::cout << "\\n";
}`,
          output: `75 88 94`,
          commonMistakes: [
            'Modifying a copy (`for (auto x : vec) x *= 2;`) instead of a reference (`for (auto& x : vec)`).',
            'Integer overflow in `int` when multiplying two numbers up to `10⁵` (use `1LL * a * b`).',
          ],
          practicePrompt: 'Double every element of `std::vector<int> v = {1, 2, 3}` in place using a reference loop.',
          practiceSolution: `for (auto& x : v) x *= 2;`,
        },
      ],
    },
    {
      week: 2,
      title: 'STL Containers, Algorithms & Smart Pointers',
      level: 'Intermediate',
      goal: 'Solve coding rounds faster with `vector`, `unordered_map`, `priority_queue`, `sort`, and RAII.',
      lessons: [
        {
          id: 'cpp-w2-1',
          week: 2,
          order: 1,
          title: 'STL Essentials: vector, map, set, sort & binary_search',
          level: 'Intermediate',
          readTime: '6 min',
          summary: 'Leverage battle-tested `O(n log n)` and `O(1)` STL tools cleanly under interview time limits.',
          explanation: [
            '`std::vector` replaces raw dynamic arrays. `std::unordered_map` gives average `O(1)` hashing; `std::map` keeps keys sorted in `O(log n)`.',
            '`std::priority_queue<int>` is a max-heap by default. Pass `greater<int>` for a min-heap (essential for Dijkstra and Top-K problems).',
          ],
          analogy: 'STL is a Swiss Army knife — instead of forging a new sorting blade every contest, you pull out `std::sort` and focus on the algorithm.',
          keyPoints: [
            'Sort in descending order: `sort(a.begin(), a.end(), greater<int>())`.',
            '`lower_bound` returns the first iterator `>= target` on a sorted range.',
            'Always reserve vector capacity (`v.reserve(n)`) if size is known upfront.',
          ],
          code: `#include <algorithm>
#include <iostream>
#include <vector>

int main() {
    std::vector<int> a = {9, 2, 7, 4, 2};
    std::sort(a.begin(), a.end());
    bool found = std::binary_search(a.begin(), a.end(), 7);
    std::cout << "Found 7? " << (found ? "Yes" : "No") << "\\n";
}`,
          output: `Found 7? Yes`,
          commonMistakes: [
            'Calling `binary_search` or `lower_bound` on an **unsorted** vector.',
            'Using `mp[key]` merely to check existence — it inserts a default `0`! Use `mp.count(key)` or `mp.find(key)`.',
          ],
          practicePrompt: 'Sort a vector and print its smallest and largest elements.',
          practiceSolution: `std::sort(a.begin(), a.end());
std::cout << a.front() << " " << a.back() << "\\n";`,
        },
        {
          id: 'cpp-w2-2',
          week: 2,
          order: 2,
          title: 'RAII & Smart Pointers (unique_ptr / shared_ptr)',
          level: 'Advanced',
          readTime: '6 min',
          summary: 'Eliminate manual `new`/`delete` memory leaks with deterministic C++ ownership semantics.',
          explanation: [
            '**RAII** (Resource Acquisition Is Initialization) ties memory/file lifetimes directly to object scope: when an object leaves `{ }`, its destructor frees resources automatically.',
            'Modern C++ prefers `std::unique_ptr` (single owner, zero overhead) over raw `new`/`delete`. Use `std::shared_ptr` only when multiple owners truly share lifetime.',
          ],
          analogy: '`unique_ptr` is like a smart lamp that automatically turns itself off the moment you leave the room.',
          keyPoints: [
            'Create smart pointers with `std::make_unique<T>(...)`.',
            'Never mix manual `delete` with smart pointers.',
            'Zero-cost abstraction: `unique_ptr` compiles down to the speed of a raw pointer.',
          ],
          code: `#include <iostream>
#include <memory>
#include <string>

int main() {
    auto msg = std::make_unique<std::string>("Safe C++ ownership");
    std::cout << *msg << "\\n";
} // msg automatically freed here`,
          output: `Safe C++ ownership`,
          commonMistakes: [
            'Trying to copy a `unique_ptr` — it must be moved with `std::move(ptr)`.',
            'Creating cyclic references between two `shared_ptr`s (use `weak_ptr` to break cycles).',
          ],
          practicePrompt: 'Why is `std::make_unique` safer than writing `new` directly?',
          practiceSolution: 'It guarantees automatic deallocation on scope exit or exception, preventing memory leaks cleanly.',
        },
      ],
    },
  ],
};
