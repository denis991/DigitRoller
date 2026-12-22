# Project roadmap — DigitRoller

**Repository:** [denis991/DigitRoller](https://github.com/denis991/DigitRoller)  
**Current stage:** Dependency-free single-page HTML/CSS/JavaScript demo. Core behavior is present; parser and interaction quality need a stronger test baseline.

## Product goal

Provide a small, reusable number-transition component that animates numeric digits while leaving units, currency symbols, and surrounding text readable and stable.

## Current baseline

- The application is a single `index.html` containing markup, styles, parsing, and animation logic.
- It has no runtime dependencies, package manifest, test runner, lint setup, or CI workflow.
- The current parser selects the first numeric run, treats the last dot or comma as the decimal separator, and applies a three-digit grouping heuristic.
- A leading sign is treated as prefix text. Digits are ASCII only.
- Browser, screen-reader, reduced-motion, and responsive behavior have not yet been verified.
- The existing README documents these limitations and records a JavaScript syntax-parse baseline.

## Roadmap

### P0 — Preserve and specify current behavior

- Capture representative examples for integer, fractional, grouped, signed, unit-bearing, and no-number inputs.
- Define the exact current parsing behavior before changing it.
- Identify the DOM and animation responsibilities that should remain separate from parsing.
- Add a lightweight test entry point that does not require a heavy build system.

**Exit criteria:** parsing behavior is documented and reproducible from fixtures; a baseline test command runs locally.

### P1 — Extract a pure number parser

- Move the current number-run extraction and separator heuristic into a pure module.
- Define a typed result for prefix, numeric content, suffix, integer digits, fractional digits, and separator.
- Preserve existing behavior during extraction; keep locale interpretation out of this change.
- Add edge-case tests for signs, grouping separators, decimals, units, empty strings, absent numeric runs, and multiple numeric runs.

**Exit criteria:** parser tests run without DOM/browser globals; the existing animation examples behave the same before and after extraction.

### P1 — Add explicit formatting modes

- Support explicit locale or formatting options so ambiguous inputs such as `1,234` are never silently guessed.
- Define whether grouping and decimal separators are preserved in output or normalized internally.
- Handle negative values, leading/trailing zeros, and fractional-width changes deliberately.
- Keep arbitrary-precision financial formatting out of scope unless the implementation adopts a decimal library and documents its guarantees.

**Exit criteria:** each input is parsed under an explicit documented policy; ambiguous inputs produce a deterministic result or a clear validation error.

### P1 — Improve animation behavior

- Respect `prefers-reduced-motion` with an immediate or non-animated transition.
- Define what happens when a new target arrives during an active animation.
- Handle digit growth/shrinkage, wraparound, and non-numeric characters without layout jumps.
- Provide accessible announcements without forcing screen readers to read every animated digit.
- Keep duration and easing configurable through CSS custom properties.

**Exit criteria:** animation state changes are predictable; reduced-motion and keyboard behavior are tested; the result remains legible at narrow widths.

### P2 — Ship a maintainable small utility

- Add browser-level smoke tests for value changes, keyboard activation, responsive layout, and accessible announcements.
- Add CI only after the test runner is selected and can run reproducibly.
- Improve the README with real screenshots or a live demo only after verifying them.
- Consider extracting the roller into a reusable module only if another real project needs it.

## Non-goals

- Not a financial calculator or precision-number formatter.
- No implicit locale guessing.
- No unnecessary framework or package-manager migration.
- No performance claims without a measured baseline.

## Next execution milestones

1. Extract the current parser without changing its semantics.
2. Add deterministic parser fixtures and tests.
3. Introduce explicit locale/format options as a separate milestone.
4. Add reduced-motion and accessible animation behavior.
5. Add browser smoke tests and a verified demo.
