# Syntax Fixer — Bug Report (Full Audit)

## Confirmed Bugs Fixed in This Audit Pass

### BUG-01 — Valid `#include <stdio.h> /* comment */` rejected
- **Severity:** Medium (false negative on valid C syntax)
- **File:** `js/validator.js` (`tokenize`, preprocessor loop)
- **Root Cause:** The `#` preprocessor scanner stopped at `//` line comments, but did not stop at `/*` block comments. `/* header */` was concatenated onto the `PREPROC` token, failing `isValidStdioHeader()`.
- **Fix:** Stop preprocessor scanning before either `//` or `/*` so the outer tokenizer emits the trailing block comment as a `COMMENT` token.
- **Verification:** Added regression test in `tests/validator.test.js` (`PASS`).

### BUG-02 — Stray semicolon after function header (`int main(); {`) accepted
- **Severity:** Medium (false positive on invalid C syntax)
- **File:** `js/validator.js` (structural check after `)` close)
- **Root Cause:** The stray-semicolon guard checked `ifHeader`, `forHeader`, and `whileHeader`, omitting `funcHeader`. Invalid `int main(); { ... }` passed Level 1.
- **Fix:** Added `poppedParen.kind === 'funcHeader'` when immediately followed by `;` and `{` (forward prototypes followed by non-`{` remain accepted).
- **Verification:** Added regression test in `tests/validator.test.js` (`PASS`).

### BUG-03 — Arbitrary undeclared assignment (`xyz = 123;`) accepted on Level 1
- **Severity:** Medium (false positive / validation hole)
- **File:** `js/validator.js` (step 6 identifier inspection)
- **Root Cause:** Unknown identifiers were only flagged if within Damerau-Levenshtein/Levenshtein distance `<= 2` of core keywords (`printf`, `main`, etc.). Completely unrelated names like `xyz = 123;` slipped past.
- **Fix:** Collect explicitly declared variable/function names (`int`/`float`/`double`/`char`/`void <ident>`) and reject any remaining unknown identifier that is not in `knownMap`, not a `KEYWORD_TYPO`, and not declared.
- **Verification:** `xyz = 123;` rejected (`ANCHOR_MISSING`); valid `int extra = 5;` accepted; `mian`/`man`/`retun` still emit `KEYWORD_TYPO`.

### BUG-04 — Outdated self-test count in `README.md`
- **Severity:** Low (documentation drift)
- **File:** `README.md`
- **Root Cause:** Listed `120 / 120` checks after adding 3 new regression tests.
- **Fix:** Updated to `123 / 123 checks passing`.

---

## Previously Fixed Bugs Verified Intact During Regression Audit
| ID | Summary | File(s) | Status |
|---|---|---|---|
| PREV-01 | `DRAG` mode `.drag-code-line` (`41px` pitch) drifted from `.editor-gutter` (`34px`) | `css/theme-polish.css` | Verified Fixed |
| PREV-02 | `.editor-gutter` `56px` risked 1px clipping on 2-digit error lines (L10) | `css/theme-polish.css` | Verified Fixed (`64px`) |
| PREV-03 | Tutorial `260ms` timer could fire on top of Map if user exited L1 early | `js/main.js` | Verified Fixed |
| PREV-04 | `Escape` did not close open modals or tutorial overlay | `js/main.js` | Verified Fixed |
| PREV-05 | `showToast('sky')` kept yellow background and borders | `js/main.js` | Verified Fixed |
| PREV-06 | Orphaned `.drag-ghost` remained on `setLevel()` during active drag | `js/dragdrop.js` | Verified Fixed |
| PREV-07 | `no_hints_hero` could be farmed by alternating L1 → L2 → L1 | `js/state.js` | Verified Fixed |
| PREV-08 | `syncScroll()` destroyed/recreated `.code-row-slot` DOM nodes on scroll | `js/editor.js` | Verified Fixed |
| PREV-09 | `findMatchingBracketPair()` did not skip strings/comments | `js/editor.js` | Verified Fixed |
| PREV-10 | Static SVG `<defs>` IDs collided across multi-mascot pages | `js/ui.js` | Verified Fixed |
| PREV-11 | Missing `.btn--mint` class left Wardrobe Equip button unstyled | `css/theme-polish.css` | Verified Fixed |
| PREV-12 | `Level 3` `expectedOutput` order was reversed vs real GCC output | `js/levels.js` | Verified Fixed |
| PREV-13 | `Level 10` Phase 3 highlighted line 19 instead of line 20 (`retrun 0;`) | `js/levels.js` | Verified Fixed |
| PREV-14 | `createDragCodeView()` crashed on undefined `slotOverlay` | `js/editor.js` | Verified Fixed |
| PREV-15 | `loadMissionScreen()` leaked 7 drag/drop listeners on level switch | `js/dragdrop.js`, `js/main.js` | Verified Fixed |

## Remaining Minor / Open Items
1. **Live Chrome DevTools MCP visual QA:** Blocked because `DevToolsActivePort` (`chrome://inspect/#remote-debugging`) is not enabled in this environment. Needs one quick manual pass across desktop (`1920x1080`, `1366x768`), tablet (`768px`), and print preview.
2. **Mascot naming copy mismatch (Low):** Character SVG is now **Intelli 360** (per user request), while UI copy still says `"Bit"` (`Bit's Wardrobe`, `Bit says`, etc.). Left intact intentionally to avoid unrequested text/brand rewrites.
3. **Unused distractor metadata (Trivial):** `L10` defines `distractorFeedback` for `#include <stdlib.h>`, which is not present in L10's tray (harmless).
4. **Educational validator scope (By Design):** `nonBugTokens` anchors intentionally reject alternate expressions like `++i` on L7 or `total += i * 10;` on L10 to preserve each mission's focused editing scope.

---

## Addendum: Level 10 Final Boss Deep Audit (2026-12-20)
All 7 additional Level 10 / shared-editor defects (`L10-BUG-01` through `L10-BUG-07`) — dynamic desktop flex scrolling, `scrollToLine()` + `PageUp`/`PageDown`, `ELSE_WITHOUT_IF` / `MISPLACED_BRACE` priority, duplicate `return 0;` anti-cheat, Boss Tier 2 hint alignment + Master `spotlightAfterFail`, `slotOverlay` DOM preservation + line-delta error shifting + `setRawCode()` reset, and pointer/mobile polish — are resolved and documented in [LEVEL_10_FINAL_BOSS_REPORT.md](file:///C:/Users/Anshul%20Bawane/OneDrive/Desktop/Internship/Syntax_Finder_A2/Syntex_Finder_Audit/LEVEL_10_FINAL_BOSS_REPORT.md).
- Automated validator suite updated from `123 / 123` to **`135 / 135` passing** (`0` failures), plus **`256 / 256`** Level 10 bug subsets and **`15 / 15`** DOM VM regression checks.
