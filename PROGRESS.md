# Syntax Fixer — Project Progress Checklist

## Stage 1: Inspect and Plan
- [x] Inspect workspace directory (`c:\Users\Anshul Bawane\OneDrive\Desktop\Internship\Syntax_Finder_A2`)
- [x] Write `DESIGN.md` (under 2 pages: structure, tokens, screen flow, validator, drag/drop slots, state schema)
- [x] Initialize `PROGRESS.md`

## Stage 2: Visual Foundation
- [x] `css/tokens.css` (palette, typography stacks, spacing, radii, sticker outlines/shadows, interaction states, prefers-reduced-motion)
- [x] `css/layout.css` (1366x768, 1920x1080, 768px responsive layouts, screen containers)
- [x] `css/components.css` (chunky sticker buttons, cards, badges, modals, speech bubbles, editor shell, terminal, tray, boss bar)
- [x] `css/animations.css` (Bit loops, button squish, pulsing check button, circuit shutter / sliding transitions, lab ambiance, star pop, shake/flash)
- [x] `css/print.css` (single-page landscape A4/Letter certificate with `print-color-adjust: exact`)
- [x] Bit the mascot inline SVG builder (`neutral`, `thinking`, `happy`, `worried`, `celebrating`, expressions + cosmetics + typewriter bubble + `aria-live`)
- [x] Animated coding laboratory SVG/CSS background
- [x] Screen transition system (circuit shutter / sliding panels)
- [x] Animated Title Screen (PLAY/CONTINUE, How to Play, Settings, About, Difficulty quick picker)

## Stage 3: Core Gameplay
- [x] Custom code editor (`js/editor.js`): transparent `<textarea>` + syntax-highlighted `<pre>` + scroll-synced gutter (both axes)
- [x] C tokenizer highlighter (keywords, preproc, strings, `%d` format specifiers, numbers, comments, braces, parens, ops, identifiers)
- [x] Keyboard behaviour: Tab=4 spaces, Esc exits editor, Enter auto-indent (`{` adds indent), undo/redo (`execCommand` + history fallback), NO auto-closing brackets/quotes
- [x] Current-line highlight & matching brace/paren highlight
- [x] Dynamic read-only line protection with snapshot-compare revert, shake & Bit remark
- [x] Error markers (wavy squiggle / gutter marker / tint by difficulty, clickable explanation, clear on edit) + mint repair flash
- [x] Pointer-Events drag-and-drop (`js/dragdrop.js`), inline slots (DRAG) & row slots (MIXED), click-to-place fallback, keyboard slot control, distractor feedback

## Stage 4: Validation & Automated Self-Test
- [x] `js/levels.js`: All 10 levels (starter code, mode, readOnlyLines, slots, tray, bugs[], anchors[], knownIdentifiers, allowedExtraTokens, hints[3], whyItWorks, detectiveNote, expectedOutput, parSeconds)
- [x] `js/validator.js`: Tokenizer, whitespace normalization, structural checks, Levenshtein/Damerau typo detection, anchors & anti-cheat, 17-code rotating message bank, bug tracking (`bugsFixed`/`bugsRemaining`), Node compatibility
- [x] `tests/validator.test.js`: Automated self-test for all 10 levels (Node-runnable AND `#selftest` browser route)
- [x] Verify 100% pass of `tests/validator.test.js` in Node (110/110 passing)

## Stage 5: Progression
- [x] `js/state.js`: Single versioned key `syntaxFixer.v1`, safe `try/catch`, field-by-field validation, fallback notice, reset progress
- [x] Scoring (`computeStars`, `computeXP`, coins, replays with no XP farming, ranks + XP bar, paused timer)
- [x] 9 Badges with SVG icons, unlock checks, unlock toast/sound
- [x] Cosmetic Shop ("Bit's Wardrobe": 5 items, buy/equip/unequip/persist, reflected on all Bit instances)
- [x] Kingdom Map (illustrated winding path, 10 districts visually restoring on completion, node states, Bit placement)
- [x] Case Notes screen (10 Detective's Notes + locked `???` cards)

## Stage 6: Experience
- [x] Intro Story (5 illustrated skippable comic panels)
- [x] Level 1 Coach-Mark Tutorial (3 spotlighted skippable steps, shown once)
- [x] `js/audio.js`: Web Audio API synthesis (click, hover, pickup, drop, correct, incorrect, hint, star, badge, complete, bossHit, victory + procedural background loop pausing on tab hidden + Music/SFX/Master toggles)
- [x] Canvas Confetti system (level clear, 3-star, final victory, pauses on tab hidden, respects `prefers-reduced-motion`)
- [x] 3-Tier Hint System (verbal nudge, line spotlight, exact instruction + coin rules)
- [x] Difficulty Selector (Beginner / Junior / Master Detective)
- [x] Level 10 Boss Battle (The Glitch SVG, 8-segment 3-phase HP bar synced to `bugsRemaining/8`, phase bands, background restoration, final defeat sequence)
- [x] Victory Screen & Achievement Certificate (editable detective name, stamp, Print/PDF)
- [x] How to Play, Settings, About / About the Checker modal, Custom in-game modals (zero `alert`/`confirm`/`prompt`)

## Stage 7: Presenter Mode
- [x] Toggle via Settings or `Ctrl+Shift+D`, persistent "PRESENTER MODE" ribbon
- [x] Isolated deep-copied in-memory demo state (never writes to `syntaxFixer.v1`)
- [x] All 10 levels unlocked, quick level switcher, `FILL SOLUTION` button, jump to Final Boss, Reset Demo

## Stage 8: Testing & Polish (Section 24 QA)
- [x] Static checks (`file://` compliance: no ES modules, no `fetch`, no CDN, no Google Fonts; honesty grep for `compil`/`run`)
- [ ] Run `#selftest` in browser (`file://`)
- [ ] Full browser playthrough QA across all 10 levels, drag-drop, editor behaviors, anti-cheat, hints, scoring, badges, shop, map, boss HP, persistence/corrupt data/unavailable storage, Presenter Mode, audio, responsive 1366x768 / 1920x1080 / 768px, certificate print preview
- [ ] Zero console errors & zero unhandled promise rejections
