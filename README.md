# DigitRoller

DigitRoller is a dependency-free, single-page number animation demo built with HTML, CSS and vanilla JavaScript. It animates digit columns while changing surrounding labels and units immediately.

## Run locally

Open `index.html` in a modern browser. No package manager, build step, or runtime dependency is needed.

## Behavior

- Extracts the first numeric run without converting it to JavaScript `Number`; long digit strings and trailing zeros are preserved.
- Keeps the surrounding prefix and suffix as ordinary text.
- Animates integer and fractional digits in separate vertical reels.
- Aligns integer digits to the right and fractional digits to the left.
- Wraps a reel through zero when the destination digit is lower.
- Shows values without numeric content as plain text instead of retaining stale digit columns.
- Supports an explicit decimal separator choice: legacy automatic mode, period, comma, or integer-only.
- Preserves the original last-separator heuristic in automatic mode for backward compatibility.
- Respects `prefers-reduced-motion` and announces the selected value once through a separate live region rather than exposing every animated digit to screen readers.
- Cancels a pending animation frame before scheduling the next target for the same reel.

## Decimal separator examples

| Input | Mode | Integer digits | Fraction |
|---|---|---:|---:|
| `1,234.50` | Period | `1234` | `50` |
| `1.234,50` | Comma | `1234` | `50` |
| `1,234,567` | Integer-only | `1234567` | — |

Automatic mode keeps the original last-dot/last-comma heuristic. Use an explicit mode when the input convention is known.

## Development and tests

The parser is a pure module and can be tested without browser globals:

```bash
npm test
npm run check
```

The test suite covers prefixes/suffixes, automatic and explicit separators, grouped integers, empty input, multiple numeric runs, long digit strings, and option validation. Browser rendering and assistive-technology integration still need manual cross-browser testing.

## Scope limitation

DigitRoller is an animation demo, not a financial calculator or precision-number formatter. It does not perform arithmetic, currency conversion, or locale-aware formatting beyond the explicitly selected separator policy.

## License

GNU General Public License v3.0. See [LICENSE](LICENSE).
