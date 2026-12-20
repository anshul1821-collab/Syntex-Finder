# Syntax Fixer (Syntex Finder) — Project Audit

## 1. Project Overview
- **Workspace:** `Syntax_Finder_A2`
- **Product Name:** Syntax Fixer (`Code Kingdom C Adventure`, requested audit folder `Syntex_Finder_Audit/`)
- **Target Audience:** Classes 6–8 (ages 11–14), beginner-to-medium C syntax
- **Stack:** Pure HTML5, CSS3, and vanilla JavaScript (classic `<script>` tags, zero frameworks, zero build step, zero external CDNs, 100% offline `file://` safe)
- **Honesty Model:** Educational tokenizer-based syntax checker + static simulated program output. Does **not** compile or execute real C in the browser; `index.html` (`About the Checker` modal), `README.md`, and `js/validator.js` disclose this clearly.

## 2. File & Architecture Map

| Area | Files | Responsibility |
|---|---|---|
| Entry & Fallback | `index.html`, `404.html` | 13 screens, 5 custom modals, `#selftest` route, static-host fallback |
| Styling (load order) | `css/tokens.css` → `css/layout.css` → `css/components.css` → `css/animations.css` → `css/print.css` → `css/theme-polish.css` | Design tokens, responsive grids (`1920x1080`, `1366x768`, tablet, mobile), Pastel Code Quest theme, print certificate, reduced motion |
| State & Persistence | `js/state.js` | Single versioned `localStorage` key `syntaxFixer.v1`, field validation, `computeStars`, `computeXP`, coins, ranks, 9 badges, 5 Wardrobe cosmetics, Presenter Mode isolation, all 10 levels unlocked |
| Level Data | `js/levels.js` | 10 levels, 27 tracked bugs, 10 slots, 30 hints, 39 distractor feedback entries, anchors, `nonBugTokens`, `whyItWorks`, `detectiveNote`, `expectedOutput` (Node-compatible, zero DOM) |
| Validation Engine | `js/validator.js` | Tokenizer, normalization, header/`main`/brace/paren/`else`/semicolon/typo checks, undeclared-identifier guard, anchors, anti-cheat, 17-code rotating message bank (Node-compatible, zero DOM) |
| Code Editor | `js/editor.js` | Transparent `<textarea>` over syntax-highlighted `<pre>` + synced line-number gutter (`34px` / `14px`), read-only lines, `MIXED` row slots, `DRAG` read-only code view, no bracket auto-close |
| Drag & Drop | `js/dragdrop.js` | Pointer Events drag/drop, click-to-place, keyboard cycling (`Tab`/`Enter`/`Arrows`/`Esc`), distractor feedback, listener `destroy()` cleanup |
| Audio | `js/audio.js` | Web Audio API SFX + procedural music loop, created only after first user gesture, pauses on tab hidden |
| UI & Artwork | `js/ui.js` | Inline SVG generators (`buildBitSvg` — Intelli 360 character with 5 expressions & cosmetics, `buildGlitchSvg`, `buildBadgeSvg`, `buildCosmeticIconSvg`, `buildStarSvg`, `renderLabBackground`, `buildStoryIllustrationSvg`, `renderKingdomMapSvg`), `<canvas>` confetti engine |
| Controller | `js/main.js` | Screen router, shutter transition, mission loop, Boss HUD, tutorial coach-marks, Presenter Mode, `#selftest` renderer |
| Tests & CI/CD | `tests/validator.test.js`, `.github/workflows/ci.yml`, `.github/workflows/deploy.yml`, `netlify.toml`, `vercel.json` | 123 automated checks (Node + `#selftest`), GitHub Pages staging (`_site/` excludes docs/audit folder), security headers |

## 3. Exact Inventory Discovered From Source
- **Missions / Levels:** `10` (5 `EDIT`, 3 `DRAG`, 2 `MIXED` including 3-phase Final Boss L10)
- **Individual Bugs / Challenges:** `27` (`1 + 2 + 2 + 1 + 3 + 3 + 2 + 1 + 4 + 8`)
- **Interactive Slots:** `10` (`L3: 2`, `L4: 1`, `L6: 3`, `L9: 2`, `L10: 2`)
- **Hints:** `30` (`3` tiers × `10` levels) + `27` per-bug `targetHint` messages
- **Distractor Rules:** `39` defined (`37` reachable from active tray items + `2` defensive extra entries for `#include <stdlib.h>` on L10)
- **Badges:** `9` (`first_fix`, `semicolon_hunter`, `brace_master`, `header_hero`, `no_hints_hero`, `speedy_sleuth`, `perfectionist`, `boss_slayer`, `case_collector`)
- **Wardrobe Cosmetics:** `5` (`mint_cap`, `round_glasses`, `golden_cap`, `star_scarf`, `rainbow_antenna`)
- **Screens:** `13` (`title`, `story`, `map`, `boss-intro`, `mission`, `complete`, `achievements`, `notes`, `settings`, `howto`, `victory`, `certificate`, `selftest`)
- **External Dependencies:** `0` (offline `file://` safe)
- **Lives System:** Intentionally **not implemented** (`No lives, no game over`).

## 4. Problems Identified & Fixes Implemented Across This Audit
- **Git baseline:** Clean commit history through `8b5976a level unlocked`; `js/ui.js` carries the updated Intelli 360 inline SVG character design requested by the user.
- **Confirmed bugs fixed in this audit pass:**
  1. `js/validator.js` — `PREPROC` tokenizer only stopped at `//`, causing valid `#include <stdio.h> /* comment */` to fail with `BAD_HEADER_SYNTAX`. Now stops at both `//` and `/*`.
  2. `js/validator.js` — Stray semicolon check covered `if`/`for`/`while` headers but missed `funcHeader`, allowing invalid `int main(); { ... }` to pass Level 1. Now catches `funcHeader` stray semicolons directly before `{` (without falsely rejecting real forward prototypes).
  3. `js/validator.js` — Arbitrary undeclared identifiers such as `xyz = 123;` passed Level 1 because typo detection only flagged identifiers within edit distance `<= 2` of known keywords. Now rejects undeclared identifiers not declared by a type keyword, not in `knownIdentifiers`/`allowedExtraTokens`, and not already flagged as `KEYWORD_TYPO`.
  4. `tests/validator.test.js` — Added 3 regression tests covering all 3 fixes (`120` → `123` checks).
  5. `README.md` — Updated test count badge (`120 / 120` → `123 / 123`).
- **Previously resolved issues verified intact:**
  - All 10 levels unlocked immediately (`isLevelUnlocked()` and `renderKingdomMapSvg()`).
  - `DRAG`-mode `.drag-code-line` height synced to `34px` / `gap: 0` matching `.editor-gutter` (`64px` wide).
  - `syncScroll()` preserves `.code-row-slot` DOM nodes and `findMatchingBracketPair()` skips strings/comments.
  - `no_hints_hero` prevents alternating-level farming via `noHintLevelIds`.
  - `tutorialTimer` cancellation, `Escape` closing open modals/tutorial, sky toast colors, `drag-ghost` cleanup on `setLevel()`, `.btn--mint` styling, unique SVG `<defs>` gradient IDs.
- **Intentional design trade-offs (not bugs):**
  - `nonBugTokens` anchors intentionally reject expression rewrites such as `++i`, `i = i + 1`, `i += 1`, `score + age`, and `total += i * 10;` to keep each level focused on repairing the given bugs without bypassing the lesson.
  - No lives/hearts feature exists by design.
  - UI copy still uses the name `"Bit"` (`Bit's Wardrobe`, `Bit says`) while the rendered character graphic is the requested **Intelli 360** inline SVG.

## 5. Modified Files in Final Audit Pass
- `js/validator.js`
- `tests/validator.test.js`
- `README.md`
- `js/ui.js` (Intelli 360 mascot graphic from prior step, re-verified in this pass)
- Documentation generated in `Syntex_Finder_Audit/` (`PROJECT_AUDIT.md`, `LEVEL_ANSWER_KEY.md`, `TEST_REPORT.md`, `BUG_REPORT.md`, `FINAL_REPORT.md`).
