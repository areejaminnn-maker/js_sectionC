
## C1 — Shopping Cart System (Scenario)

**What the question was really testing:** combining everything from B4 into a realistic "this is why production broke" story, plus building a new pure function from scratch.

**My approach for Task 1 & 2 (analysis):**
I left the buggy code completely untouched (as instructed) and wrote comments directly above each problematic line explaining *exactly* what's wrong and *why* — not just "this is a bug" but the underlying memory-model reason (shared references, mutation through a passed-in object).

**My approach for Task 3 (the fix):**
- `cartB = cartA` was replaced with `structuredClone(cartA)`. I chose `structuredClone` here (rather than a manual spread) because `cartA` has a nested array of objects (`items: [{ name, price }]`) — a shallow copy would still share that array, recreating the exact same bug at one level down.
- `applyPromo` was rewritten to return a new object (`{ ...cart, total: ..., promoApplied: true }`) instead of mutating its input — same reasoning as B4's Bug 2.
- I replaced every `var` with `let`/`const` as instructed, using `const` wherever the variable itself was never reassigned (even if its *contents* changed).

**My approach for Task 4 (`addItem`):**
I wrote it as a pure function from the start — copying the cart's top-level properties, building a new `items` array with the new item appended, and recalculating `total`. To *prove* it doesn't mutate the input, I logged the cart both **before** and **after** calling `addItem`, and showed they're identical — only the returned value is different.
![c1_screenshot](images/c_1(I).png)
![c1_screenshot](images/c_1(II).png)

---



## C2 — User Registration Validator

**What the question was really testing:** writing a robust function that handles messy, real-world input without crashing, using guard-clause-style validation instead of deeply nested `if/else`.

**My approach — collect errors instead of returning on the first one:**
Rather than stopping at the first invalid field (`return` immediately), I pushed every problem I found into an `errors` array and kept checking the rest. I did this because in a real registration form, it's much more user-friendly to show *all* the problems at once ("Name is empty AND password is too short") rather than making the user fix one mistake, resubmit, and discover the next mistake.

**Why `Number(data.age)` instead of `parseInt`:**
The assignment specifically asked for `Number()`. The key difference matters here: `Number("17abc")` returns `NaN` (because the *entire* string isn't a valid number), whereas `parseInt("17abc")` would return `17` (it stops at the first non-digit). For validation, I want age `'17abc'` to be treated as completely invalid — not silently accepted as `17`. `Number()` gives me that stricter behavior, which is exactly what a validator should do.

**Why `data.role ?? 'user'` instead of `data.role || 'user'`:**
This was a deliberate choice based on the difference between `??` and `||`. `||` falls back to the default for *any* falsy value — including `0`, `false`, and `''`. `??` only falls back when the value is `null` or `undefined`. Since `role` is a string field, using `||` wouldn't actually cause a bug *here*, but `??` is the more *correct* and intention-revealing choice: it says "only use the default if role was genuinely never provided," which is exactly the rule the assignment described.

**Why the function builds a brand-new `user` object at the end instead of just returning `data`:**
The assignment required the function to be pure (never mutate `data`) and also required `age` to come back as a proper *number*, not the original string (`'25'`). So I constructed a fresh object with the cleaned-up values (`age: ageNum`, the resolved `role`, etc.) — this guarantees the output is "cleaned" data, and the original `data` object the caller passed in is left completely untouched. I proved this at the end by comparing `JSON.stringify(inputData)` before and after calling the function.
![c2_screenshot](images/c_2(I).png)
![c2_screenshot](images/c_2(II).png)

---

## C3 — Student Grade Report Generator

**What the question was really testing:** combining loops, conditionals, type coercion, and immutability into one realistic, multi-step data pipeline — the kind of thing you'd actually build in a real app.

**`getAverage` — why a manual `for...of` loop instead of `.reduce()`:**
The scores array can contain `null` values (which must be *skipped*) and strings (which must be *coerced* to numbers). I used a plain `for...of` loop with a `continue` statement to skip `null` values cleanly, and a running `sum`/`count` pair so that the average is only calculated over the *valid* scores — not divided by the total array length (which would have given a wrong answer for Ali, who has a `null` score, and Umar, who has an empty array). I specifically guarded against dividing by zero: if `count` is `0` (Umar's case — no scores at all), the function returns `0` immediately rather than producing `NaN`.

**`getGrade` — why a simple top-down `if` chain:**
Grade boundaries are naturally ordered (90+, 80+, 70+, etc.), and checking from the *highest* threshold downward means each `if` only needs to check the lower bound — by the time we reach `if (average >= 80)`, we already know it's below 90, because if it weren't, the function would have already returned `'A+'`. This is simpler and more readable than writing out full ranges like `average >= 80 && average < 90`.

**`generateReport` — why `.map()` instead of a `for` loop or `forEach`:**
The task explicitly requires returning a **new array** without touching the original `students` array. `.map()` is built exactly for this: it takes an array, runs a function on every item, and returns a brand-new array of the results — the original array is never touched. Using `forEach` would have meant manually pushing into a separate array (more code, more room for mistakes), and a `for` loop risks accidentally mutating `students` if you're not careful. `.map()` makes "don't mutate the input" the *default* behavior rather than something you have to remember.

**`getSummary` — why a loop for `topStudent` but `.reduce()` for `classAverage`:**
Finding the "maximum" requires tracking *which* item had the highest value, not just the value itself — a simple loop with two tracking variables (`topStudent`, `highestAverage`) made this clear and easy to follow. For `classAverage`, I only needed a single accumulated number (the sum of all averages), which is exactly what `.reduce()` is designed for — it's the more idiomatic tool when you just need to "boil an array down to one number."

**The final proof step:**
At the very end, I printed the entire `students` array using `JSON.stringify`. This isn't just for show — it's the actual *evidence* that `generateReport` did its job correctly: every student object still has only its original three properties (`name`, `scores`, `present`), with no `average`, `grade`, `status`, or `passed` accidentally added to them.
![c3_screenshot](images/c_3(I).png)
![c3_screenshot](images/c_3(II).png)
![c3_screenshot](images/c_3(III).png)

---
**Never modify the data you were given. Always build and return something new.**

This shows up as `{ ...obj }` and `[...arr]` for simple cases, `structuredClone()` when there are nested objects/arrays involved, and non-mutating array methods (`.map()`, `.filter()`, `.slice()`) instead of their mutating counterparts (`.push()`, `.splice()`, direct property assignment on a passed-in object). This single habit is what prevents the exact kind of bug described in C1 (the "two tabs show different data" problem) — and it's also the foundational rule behind how state works in React.
