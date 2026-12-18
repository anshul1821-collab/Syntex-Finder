# Syntax Fixer — Code Kingdom C Adventure

An interactive, offline browser game that teaches basic C syntax to students in **Classes 6–8 (ages 11–14)** through 10 story-driven missions, a custom syntax-highlighted code editor, Pointer-Events drag-and-drop, and a 3-phase final boss battle against **The Glitch**.

Built with plain **HTML5, CSS3, and vanilla JavaScript** — zero frameworks, zero build steps, zero external CDNs, and zero internet dependency.

---

## Educational Honesty

Syntax Fixer checks specific C syntax mistakes using its own lightweight, tokenizer-based **educational syntax checker** and displays static **simulated program output** when a mission is repaired.

> **It does not compile or execute C.** Real compilers such as GCC perform actual compilation and program execution. Syntax Fixer is a practice tool designed to check the mistakes in each mission.

---

## Quick Start

### Run Offline (Recommended for School Computer Labs)
1. Download or clone this repository.
2. Double-click `index.html` in Chrome, Edge, or Firefox (`file://`).
3. No server, package manager, login, or internet access is required.

### Deploy to Production (Zero Build Step)

#### Option 1: GitHub Pages (Automated via GitHub Actions)
1. Push this repository to GitHub on branch `main`.
2. Open **Settings → Pages** in your GitHub repository.
3. Under **Build and deployment**, set **Source** to **GitHub Actions**.
4. The included `.github/workflows/deploy.yml` runs all verification checks and publishes a clean static bundle (`_site/`) automatically on every push to `main`.

*(Alternatively, choose **Deploy from a branch → `main` / `(root)`** — the included `.nojekyll` file serves all files directly without Jekyll.)*

#### Option 2: Netlify
- Connect the GitHub repository in Netlify (or drag-and-drop the folder). `netlify.toml` automatically sets `publish = "."`, runs `node tests/validator.test.js` as a build gate, and applies security headers.

#### Option 3: Vercel
- Import the GitHub repository in Vercel as a static site (no framework preset or build command needed). `vercel.json` keeps `index.html#selftest` intact and applies security headers.

---

## The 10 Missions

| # | Title | Kingdom District | Mode | Bugs | Concept |
|---|---|---|---|---|---|
| 1 | The Missing Semicolon | Welcome Gate | `EDIT` | 1 | Statement-ending `;` + tutorial |
| 2 | The Broken Printer | Printer Workshop | `EDIT` | 2 | `printf` spelling & closing `)` |
| 3 | The Lost Braces | The Bridge | `DRAG` | 2 | Matching `{ }` function braces |
| 4 | The Missing Header | The Library | `DRAG` | 1 | `#include <stdio.h>` |
| 5 | The Broken Main Function | The Engine Room | `EDIT` | 3 | `main()`, `;`, and `return` |
| 6 | The Confused Variables | Variable Vault | `DRAG` | 3 | Semicolons on variable declarations |
| 7 | The Loop Disaster | Clockwork Factory | `EDIT` | 2 | `for` loop `;` and closing `}` |
| 8 | The If-Else Mystery | Crossroads Signal Tower | `EDIT` | 1 | Closing `if` block before `else` |
| 9 | The Mixed-Up Program | Academy Tower | `MIXED` | 4 | Headers, types, `;`, and braces |
| 10 | The Final Boss: The Glitch | Whole Kingdom + Castle | `MIXED` | 8 | 3-phase full-program repair |

---

## Key Features

- **13 Complete Screens**: Animated Title Screen, 5-panel Intro Story, Level 1 Coach-Mark Tutorial, Illustrated Kingdom Map, Mission Screen, Level Complete, Achievements & Badges (9 SVG badges), Case Notes (10 rules), Settings, How to Play, Final Boss Intro & Battle Arena, Victory Screen, and printable landscape Achievement Certificate.
- **Custom Code Editor** (`js/editor.js`): Transparent `<textarea>` over a syntax-highlighted `<pre>` mirror with scroll-synced line-number gutter, dynamic read-only line protection, wavy error markers, matching brace highlight, auto-indent, and undo/redo — with **no** bracket/quote auto-closing.
- **Pointer-Events Drag & Drop** (`js/dragdrop.js`): Works with mouse, touch, pen, click-to-place, and keyboard navigation (`Tab`, `Enter`/`Space`, Arrow keys, `Esc`). Includes distractor feedback.
- **Bit the Detective Robot**: Original inline SVG mascot with 5 animated expressions, typewriter speech bubbles mirrored to `aria-live="polite"`, and 5 equippable cosmetics in **Bit's Wardrobe**.
- **Difficulty Modes**: *Beginner Detective*, *Junior Detective* (default), and *Master Detective* (`×1.5` XP & coin multiplier).
- **Procedural Audio & Confetti**: Web Audio API SFX and calm background loop (pauses when the tab is hidden; separate Master Mute, Music, and SFX toggles) plus a lightweight `<canvas>` confetti burst.
- **Persistence** (`js/state.js`): Single versioned `localStorage` key (`syntaxFixer.v1`) wrapped in `try/catch` with field-by-field validation and an in-memory fallback notice when storage is unavailable.
- **Presenter Mode (`Ctrl+Shift+D` or Settings)**: Unlocks all 10 levels, displays a quick level switcher and `FILL SOLUTION` button, and runs on an isolated in-memory demo state so real student progress is never modified.

---

## Controls & Shortcuts

| Action | Shortcut / Input |
|---|---|
| Insert 4 spaces in editor | `Tab` |
| Auto-indent (extra level after `{`) | `Enter` |
| Exit code editor for keyboard nav | `Esc` |
| Undo / Redo | `Ctrl+Z` / `Ctrl+Y` or `Ctrl+Shift+Z` |
| Select & place drag tiles | `Tab` → `Enter`/`Space` → Arrow keys → `Enter` |
| Toggle Presenter Mode | `Ctrl+Shift+D` |

---

## Project Structure

```text
Syntax_Finder_A2/
├── .github/workflows/
│   ├── ci.yml                 # Node syntax, validator test & offline compliance checks
│   └── deploy.yml             # Verified GitHub Pages auto-deployment workflow
├── .gitattributes             # Consistent LF line endings
├── .gitignore                 # Ignores OS, editor, _site/, and temp files
├── .nojekyll                  # Serves static files directly on GitHub Pages
├── netlify.toml               # Netlify publish config, test gate & security headers
├── vercel.json                # Vercel static config & security headers
├── LICENSE                    # MIT License
├── index.html                 # Main entry point (13 screens + modals + #selftest)
├── 404.html                   # Styled offline-safe fallback route for static hosts
├── DESIGN.md                  # Architecture, design tokens, validator & state schema
├── PROGRESS.md                # Development & QA checklist
├── README.md
├── css/
│   ├── tokens.css             # Palette, typography, spacing, shadows & motion tokens
│   ├── layout.css             # Responsive grids (1920x1080, 1366x768, 768px)
│   ├── components.css         # Sticker UI, editor shell, slots, terminal & modals
│   ├── animations.css         # Keyframes & prefers-reduced-motion overrides
│   ├── print.css              # Single-page landscape certificate print rules
│   └── theme-polish.css       # Pastel Code Quest visual theme overrides
├── js/
│   ├── state.js               # Persistence, scoring, ranks, badges, shop & Presenter Mode
│   ├── levels.js              # 10 mission specs (Node-compatible, zero DOM)
│   ├── validator.js           # Educational tokenizer/checker & message bank (Node-compatible)
│   ├── audio.js               # Web Audio API SFX & procedural background loop
│   ├── editor.js              # Custom highlighted editor & pure-drag code view
│   ├── dragdrop.js            # Pointer-Events drag/drop, click-to-place & keyboard slots
│   ├── ui.js                  # Inline SVG art (Bit, Glitch, Map, Badges) & confetti canvas
│   └── main.js                # Screen router, mission loop, tutorial & Presenter wiring
└── tests/
    └── validator.test.js      # Automated validator test suite (Node + #selftest route)
```

---

## Automated Self-Tests

- **Run in Node**:
  ```bash
  node tests/validator.test.js
  ```
- **Run in Browser (offline)**: Open `index.html#selftest`

GitHub Actions (`.github/workflows/ci.yml`) automatically runs `node --check`, `node tests/validator.test.js`, offline/no-CDN compliance checks, and case-sensitive asset reference verification on every push and pull request.

### Current Verification Status
- `node tests/validator.test.js`: **120 / 120 checks passing**
- `node --check` on all JavaScript files: **Passing**
- Offline / no-CDN / no-popup static checks & case-sensitive asset references: **Passing**
- Live interactive browser QA walkthrough: **Pending manual run** in Chrome, Edge, or Firefox (see [PROGRESS.md](PROGRESS.md)).

---

## License

This project is licensed under the [MIT License](LICENSE) — Copyright (c) 2026 Anshul Bawane.
