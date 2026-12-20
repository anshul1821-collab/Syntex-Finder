# Syntax Fixer — Independent Level Answer Key (All 10 Levels / 27 Bugs)

Every starter program and every derived canonical solution was compiled and executed independently with **`gcc -std=c11 -Wall -Wextra -Werror`**.
- **10 / 10** starter programs fail GCC as intended.
- **10 / 10** canonical solutions compile with zero warnings and match `expectedOutput` byte-for-byte.

---

## Level 1 — The Missing Semicolon (`Welcome Gate`)
- **Mode:** `EDIT` | **Bugs:** `1` (`semiPrintf`) | **Par:** `45s` | **Read-only line:** `1`
- **Question:** Find the line that prints the welcome greeting and add the missing semicolon (`;`) at the end.
- **Buggy line:** Line 4: `printf("Hello, Kingdom!\n")`
- **Independently Verified Fix:** Add `;` after `)`.
- **Corrected Code:**
```c
#include <stdio.h>

int main() {
    printf("Hello, Kingdom!\n");
    return 0;
}
```
- **Matches Stored Key:** Yes (`canonicalCode` valid) | **Verified GCC Output:** `Hello, Kingdom!`
- **Hint Accuracy (3/3):** Accurate (line 4, after `)`).
- **Explanation:** In C, statements such as `printf(...)` must end with a semicolon (`;`) so the language knows where one instruction finishes.

---

## Level 2 — The Broken Printer (`Printer Workshop`)
- **Mode:** `EDIT` | **Bugs:** `2` (`printfTypo`, `printfParen`) | **Par:** `60s` | **Read-only line:** `1`
- **Question:** Repair both bugs: spell the print function correctly and close the missing parenthesis.
- **Buggy lines:** Line 4: `print("Printer online!\n");` | Line 5: `printf("Ink level: full!\n";`
- **Independently Verified Fixes:** `print` → `printf` (line 4); add `)` before `;` (line 5).
- **Corrected Code:**
```c
#include <stdio.h>

int main() {
    printf("Printer online!\n");
    printf("Ink level: full!\n");
    return 0;
}
```
- **Matches Stored Key:** Yes | **Verified GCC Output:**
```text
Printer online!
Ink level: full!
```
- **Hint Accuracy (3/3):** Accurate (lines 4 and 5).
- **Explanation:** Standard formatted output in C is `printf` (with an `f`), and every opening `(` must be closed by `)` before `;`.

---

## Level 3 — The Lost Braces (`The Bridge`)
- **Mode:** `DRAG` | **Bugs:** `2` (`openBrace`, `closeBrace`) | **Slots:** `open`, `close` | **Tray:** `{`, `}`, `)`, `;`, `]` | **Par:** `60s`
- **Question:** Drag the right curly braces from the symbol tray into the two glowing slots.
- **Independently Verified Answer:** Slot `open` (line 3) = `{`; Slot `close` (line 11) = `}`.
- **Corrected Code:**
```c
#include <stdio.h>

void ringBell() {
    printf("Ding-dong!\n");
}

int main() {
    printf("Bridge repaired!\n");
    ringBell();
    return 0;
}
```
- **Matches Stored Key:** Yes (also verified earlier audit fix: `expectedOutput` correctly lists `main()` output before `ringBell()`!).
- **Verified GCC Output:**
```text
Bridge repaired!
Ding-dong!
```
- **Hint Accuracy (3/3):** Accurate (lines 3 and 11).
- **Explanation:** Function bodies are enclosed inside matching `{` and `}` curly braces; `main()` executes first and calls `ringBell()` afterward.

---

## Level 4 — The Missing Header (`The Library`)
- **Mode:** `DRAG` | **Bugs:** `1` (`header`) | **Slot:** `header` (row) | **Tray:** `#include <stdio.h>`, `#include <studio.h>`, `include <stdio.h>`, `#include <stdio>` | **Par:** `45s`
- **Question:** Drag the exact `#include` line into the top slot so the program has access to `printf`.
- **Independently Verified Answer:** Slot `header` (line 1) = `#include <stdio.h>`.
- **Corrected Code:**
```c
#include <stdio.h>

int main() {
    printf("Library opened!\n");
    return 0;
}
```
- **Matches Stored Key:** Yes | **Verified GCC Output:** `Library opened!`
- **Distractors Verified:** `#include <studio.h>` (`BAD_HEADER_NAME`), `include <stdio.h>` (`BAD_HEADER_SYNTAX`), `#include <stdio>` (`BAD_HEADER_SYNTAX`).
- **Hint Accuracy (3/3):** Accurate.
- **Explanation:** `#include <stdio.h>` imports C's Standard Input/Output header, which declares `printf`.

---

## Level 5 — The Broken Main Function (`The Engine Room`)
- **Mode:** `EDIT` | **Bugs:** `3` (`mainTypo`, `semiPrintf`, `returnTypo`) | **Par:** `90s` | **Read-only line:** `1`
- **Question:** Fix all 3 bugs: repair `main`, add the missing semicolon, and fix the `return` keyword.
- **Buggy lines:** Line 3: `int mian() {` | Line 4: `printf("Starting the engine!\n")` | Line 5: `retun 0;`
- **Independently Verified Fixes:** `mian` → `main` (line 3); add `;` (line 4); `retun` → `return` (line 5).
- **Corrected Code:**
```c
#include <stdio.h>

int main() {
    printf("Starting the engine!\n");
    return 0;
}
```
- **Matches Stored Key:** Yes (also accepts `int main(void)` and `return(0);`).
- **Verified GCC Output:** `Starting the engine!`
- **Hint Accuracy (3/3):** Accurate (lines 3, 4, and 5).
- **Explanation:** C programs start at `main()`, statements end with `;`, and keywords like `return` must be spelled accurately.

---

## Level 6 — The Confused Variables (`Variable Vault`)
- **Mode:** `DRAG` | **Bugs:** `3` (`semiAge`, `semiScore`, `semiPrintf`) | **Slots:** `s1`, `s2`, `s3` | **Tray:** `;`, `;`, `;`, `:`, `,` | **Par:** `60s`
- **Question:** Place the correct punctuation tile in all 3 slots to seal the variable declarations and `printf`.
- **Independently Verified Answer:** `s1` = `;`, `s2` = `;`, `s3` = `;` (any `;` tile works in any slot).
- **Corrected Code:**
```c
#include <stdio.h>

int main() {
    int age = 12 ;
    int score = 40 ;
    printf("%d\n", age + score) ;
    return 0;
}
```
- **Matches Stored Key:** Yes | **Verified GCC Output:** `52`
- **Distractors Verified:** `:` and `,` both rejected with `MISSING_SEMI` (not `MISPLACED_BRACE`).
- **Hint Accuracy (3/3):** Accurate (lines 4, 5, and 6).
- **Explanation:** Variable declarations (`int age = 12;`) and `printf(...)` calls are complete statements and each requires `;`.

---

## Level 7 — The Loop Disaster (`Clockwork Factory`)
- **Mode:** `EDIT` | **Bugs:** `2` (`semiPrintf`, `loopClose`) | **Par:** `100s` | **Read-only line:** `1`
- **Question:** Fix the `printf` semicolon and close the `for` loop with `}` **before** `return 0;`.
- **Buggy lines:** Line 5: `printf("Count: %d\n", i)` | Line 6: missing `}` before `return 0;`
- **Independently Verified Fixes:** Add `;` on line 5; insert `}` before `return 0;` (line 6 or end of line 5).
- **Corrected Code:**
```c
#include <stdio.h>

int main() {
    for (int i = 1; i <= 3; i++) {
        printf("Count: %d\n", i);
    }
    return 0;
}
```
- **Matches Stored Key:** Yes (rejects cheat putting `return 0;` inside the loop).
- **Verified GCC Output:**
```text
Count: 1
Count: 2
Count: 3
```
- **Hint Accuracy (3/3):** Accurate (lines 4, 5, and 6).
- **Explanation:** A loop's `{` and `}` must wrap only the statements that should repeat; `return 0;` belongs outside the loop at `main` depth.

---

## Level 8 — The If-Else Mystery (`Crossroads Signal Tower`)
- **Mode:** `EDIT` | **Bugs:** `1` (`ifClose`) | **Par:** `100s` | **Read-only line:** `1`
- **Question:** Close the `if` block properly before the `else` keyword.
- **Buggy line:** Line 8: `else {`
- **Independently Verified Fix:** Add `}` before `else` (`} else {` or `}` on its own line above `else`).
- **Corrected Code:**
```c
#include <stdio.h>

int main() {
    int score = 75;

    if (score >= 50) {
        printf("You passed!\n");
    } else {
        printf("Try again!\n");
    }

    return 0;
}
```
- **Matches Stored Key:** Yes (also accepts `}` on separate line and comments between `}` and `else`; rejects stray `;` in `if (...); {`).
- **Verified GCC Output:** `You passed!`
- **Hint Accuracy (3/3):** Accurate (lines 6 and 8).
- **Explanation:** An `else` clause must immediately follow a closed `if { ... }` block.

---

## Level 9 — The Mixed-Up Program (`Academy Tower`)
- **Mode:** `MIXED` | **Bugs:** `4` (`header`, `intTypo`, `semiPrintf`, `ifClose`) | **Slots:** `header`, `closeIf` | **Tray:** `#include <stdio.h>`, `#include <stdlib.h>`, `}`, `{`, `;`, `)` | **Par:** `180s`
- **Question:** Drag the right header and closing brace into the two slots, AND type fixes for the typo and missing semicolon.
- **Independently Verified Fixes:**
  - Slot `header` (line 1) = `#include <stdio.h>` (not `stdlib.h`)
  - Line 4: `inte` → `int`
  - Line 6: add `;` after `)`
  - Slot `closeIf` (line 10) = `}`
- **Corrected Code:**
```c
#include <stdio.h>

int main() {
    int coins = 5;

    printf("Coins: %d\n", coins);

    if (coins > 3) {
        printf("Rich!\n");
    }

    return 0;
}
```
- **Matches Stored Key:** Yes (`fillCode` + canonical slots verified).
- **Verified GCC Output:**
```text
Coins: 5
Rich!
```
- **Hint Accuracy (3/3):** Accurate.
- **Explanation:** Check C code in order: header → matching braces → statement semicolons → keyword spelling.

---

## Level 10 — The Final Boss: The Glitch (`Whole Kingdom + Castle`)
- **Mode:** `MIXED` | **Bugs:** `8` across 3 phases | **Slots:** `header`, `loopClose` | **Tray:** `#include <stdio.h>`, `#include <studio.h>`, `}`, `{`, `;`, `)` | **Par:** `420s`
- **Phases & Bugs:**
  - **Phase 1 — The Glitch's Shield (`lines [1, 3]`):**
    - `hdr` (line 1 slot `header`): `#include <stdio.h>`
    - `main` (line 3): `int man()` → `int main()`
  - **Phase 2 — The Glitch's Loop-Trap (`lines [9, 12, 16]`):**
    - `forParen` (line 9): `i++ {` → `i++) {`
    - `loopClose` (line 12 slot `loopClose` *or typed `}` above `if`*): `}`
    - `ifClose` (line 16): `else {` → `} else {`
  - **Phase 3 — The Glitch's Core (`lines [5, 10, 20]`):**
    - `semiTotal` (line 5): `int total = 0` → `int total = 0;`
    - `semiUpdate` (line 10): `total = total + i * 10` → `total = total + i * 10;`
    - `retKw` (line 20): `retrun 0;` → `return 0;`
- **Corrected Code:**
```c
#include <stdio.h>

int main() {
    int castles = 3;
    int total = 0;

    printf("Counting castle points...\n");

    for (int i = 1; i <= castles; i++) {
        total = total + i * 10;
        printf("Castle %d: %d points\n", i, total);
    }

    if (total >= 50) {
        printf("The kingdom is safe!\n");
    } else {
        printf("The Glitch is winning!\n");
    }

    return 0;
}
```
- **Matches Stored Key:** Yes (`fillCode` + canonical slots + typed `}` alternative all pass).
- **Verified GCC Output:**
```text
Counting castle points...
Castle 1: 10 points
Castle 2: 30 points
Castle 3: 60 points
The kingdom is safe!
```
- **Single-Bug Isolation:** Verified `8 / 8` — removing any single bug reports strictly that exact `[bugId]`.
- **Note on Unused Distractor Metadata:** `L10` includes defensive `distractorFeedback` entries for `#include <stdlib.h>` even though `#include <stdlib.h>` is not in L10's tray (harmless).
