# Syntax Fixer — Design Document

## 1. Workspace Discovery & File Structure
The project folder `Syntax_Finder_A2` started empty (Node v24.16.0 available for automated tests). The deliverable runs 100% offline via `file://` with classic `<script>` tags in dependency order (`state.js` -> `levels.js` -> `validator.js` -> `audio.js` -> `editor.js` -> `dragdrop.js` -> `ui.js` -> `main.js`), zero ES modules, zero `fetch()`, zero external fonts/CDNs, inline SVG/CSS artwork, and Web Audio synthesis.

```text
Syntax_Finder_A2/
├── index.html
├── DESIGN.md / PROGRESS.md / README.md
├── css/
│   ├── tokens.css        (design tokens, accessible contrast pairs, reduced-motion overrides)
│   ├── layout.css        (screen grid, 1366x768 / 1920x1080 / 768px responsive rules)
│   ├── components.css    (sticker panels/buttons, Bit, editor, slots, tray, terminal, modals)
│   ├── animations.css    (keyframes: Bit expressions, shutter wipe, lab gears, pulses, error shakes)
│   └── print.css         (A4/Letter landscape single-page Certificate with exact colors)
├── js/
│   ├── state.js          (localStorage syntaxFixer.v1, validation, scoring, ranks, badges, Presenter isolation)
│   ├── levels.js         (10 missions, starter code, bugs[], anchors[], hints[3], notes, Node-compatible)
│   ├── validator.js      (tokenizer, structural checks, anti-cheat, message bank, Node-compatible)
│   ├── audio.js          (Web Audio API SFX + procedural calm music loop, tab visibility pause)
│   ├── editor.js         (transparent textarea + highlighted pre + synced gutter + dynamic read-only lines)
│   ├── dragdrop.js       (Pointer Events drag/drop, click-to-place, keyboard slot nav, distractor feedback)
│   ├── ui.js             (13 screens, Bit SVG builder, Kingdom Map SVG, Glitch SVG, confetti canvas, tutorial)
│   └── main.js           (app bootstrap, screen router, #selftest harness UI, global shortcuts)
└── tests/
    └── validator.test.js (Node + browser #selftest validation suite)
```

## 2. Design Tokens & Visual System
- **Palette ("Sticker Lab")**: Ink-navy base (`#131A2C`, `#1B2540`, `#253256`), warm cream (`#FFF8EB`, `#F5EBD6`), sunny yellow (`#FFD166`), mint green (`#2EE59D`), sky blue (`#4CC9F0`), coral (`#FF7B7B`), boss violet (`#9B5DE5`), dark outline ink (`#0D1220`).
- **Typography**: Headings `'Trebuchet MS', 'Segoe UI Rounded', 'Arial Rounded MT Bold', system-ui, sans-serif`; UI `'Segoe UI', system-ui, -apple-system, sans-serif`; Code `'Cascadia Mono', 'Consolas', 'Courier New', monospace` (minimum `16px` / `28px` line-height in editor).
- **Sticker Style**: `3px solid #0D1220` outlines, `16px–24px` radii, `0 5px 0 #0D1220` offset shadows. Chunky button hover (`-2px`), active squish (`+3px`), visible `3px solid #FFD166` focus ring. Respects `prefers-reduced-motion`.
- **Transitions**: Twin-panel "Circuit Shutter" wipe between screens (`0.38s cubic-bezier(0.22, 1, 0.36, 1)`).

## 3. Screen Flow (13 Screens)
1. **Title Screen** (`PLAY` / `CONTINUE`, quick Difficulty pill, `How to Play`, `Settings`, `About`) -> 1st-time player reaches Level 1 in <= 3 clicks (`PLAY` -> optional Difficulty / `Skip Intro` -> Level 1).
2. **Intro Story** (5 skippable comic panels narrated by Bit).
3. **Kingdom Map** (illustrated winding path across 10 districts; each level completion visibly restores its district; houses Wardrobe, Achievements, Case Notes, Settings, Rank/XP bar).
4. **Mission Screen** (L1–L9) & **Quick Tutorial** (3 spotlight coach-marks inside L1, once).
5. **Final Boss Screen** (L10: animated Glitch, 8-segment 3-phase HP bar synced to `bugsRemaining.length / 8`, phase highlights & background shifts).
6. **Level Complete** (star-pop, XP/coin count-up, `whyItWorks`, Detective's Note unlock).
7. **Victory Screen** & **Achievement Certificate** (name input, Bit stamp, `print.css` single-page print/PDF).
8. Supporting screens: **Achievements & Badges**, **Case Notes**, **Settings**, **How to Play**, plus **Bit's Wardrobe** shop modal & **About the Checker** modal.

## 4. Validator Architecture (`validator.js`, pure & DOM-free)
1. **Tokenization**: Tracks `line`, `col`, `PREPROC`, `COMMENT`, `STRING`, `CHAR`, `NUMBER`, `KEYWORD`, `IDENTIFIER`, `OP`, `PUNCT`, `UNCLOSED_STRING`. Ignores strings/comments during structural analysis.
2. **Structural Pipeline**: Empty/comment-only check -> Header validation (`MISSING_HEADER`, `BAD_HEADER_NAME`, `BAD_HEADER_SYNTAX`) -> `main` declaration (`BAD_MAIN`) -> Stack-based `()` / `{}` balance (`UNBALANCED_LBRACE`, `UNMATCHED_RBRACE`, `MISSING_RPAREN`) -> `else` attachment (`ELSE_WITHOUT_IF`) -> `parenDepth === 0` semicolon check (`MISSING_SEMI`, exempting headers, `for(;;)`, braces, `else`, and typo'd declaration heads) -> Damerau-Levenshtein `KEYWORD_TYPO` (`knownIdentifiers` exempted).
3. **Anchors & Per-Level Bugs**: Non-bug canonical tokens checked as ordered subsequence (`ANCHOR_MISSING` / `CODE_COMMENTED_OUT`); structural anchors assert `{ text, depth, parentKind }` (`MISPLACED_BRACE`). Independent `bugs[]` detectors compute `bugsFixed[]` and `bugsRemaining[]`. Priority order: header -> main -> braces -> statements/semicolons -> typos. Rotating child-friendly message bank (17 codes, >= 2 variants each). Never claims to compile or run C.

## 5. Editor & Slot/Drag Architecture
- **EDIT (L1, L2, L5, L7, L8)**: Transparent `<textarea>` over `<pre>` mirror + gutter synced on `scrollTop`/`scrollLeft`. Uses `document.execCommand('insertText')` (+ fallback history stack) for Tab (4 spaces) and Enter auto-indent, `Esc` blurs editor, no auto-closing brackets. Protected `readOnlyLines` tracked dynamically by text identity and guarded via `beforeinput` + `input` snapshot revert.
- **DRAG (L3, L4, L6)**: Read-only syntax-highlighted code view with inline or row `{{slot:id}}` widgets—zero caret alignment issues.
- **MIXED (L9, L10)**: Full editor where `{{slot:id}}` occupies whole read-only lines; an aligned `.slot-overlay-layer` renders full-line drop-zone widgets over those lines while remaining lines pass pointer events to `<textarea>`.
- **Slot & Tray Interaction (`dragdrop.js`)**: Pointer Events drag with floating chip, click-to-place, keyboard cycling (`Tab`/`Enter`/`Arrows`/`Esc`), immediate distractor feedback, and unified submission by substituting slot text before calling `validate()`.

## 6. State Schema (`localStorage` key: `syntaxFixer.v1`)
```json
{
  "version": 1,
  "playerName": "Detective",
  "difficulty": "junior",
  "xp": 0,
  "coins": 0,
  "totalScore": 0,
  "noHintStreak": 0,
  "levels": {
    "1": { "completed": false, "bestStars": 0, "bestXp": 0, "bestTimeSec": null }
  },
  "badges": [],
  "caseNotes": [],
  "ownedCosmetics": [],
  "equippedCosmetics": { "cap": null, "glasses": null, "scarf": null, "antenna": null },
  "settings": { "masterMute": false, "musicEnabled": true, "sfxEnabled": true },
  "flags": { "introSeen": false, "tutorialSeen": false, "difficultyPicked": false }
}
```
Presenter Mode (`Ctrl+Shift+D` / Settings toggle) deep-copies real state into an isolated in-memory `demoState` and blocks all writes to `syntaxFixer.v1` until exited.
