# DigitRoller

DigitRoller is a dependency-free, single-page number animation demo built with HTML, CSS and vanilla JavaScript. It animates the digits in a value while changing surrounding text immediately.

## Roadmap

See [docs/ROADMAP.md](docs/ROADMAP.md) for the parser, formatting, animation, accessibility, and testing milestones.

## Run locally

No package manager, build step or server is required.

1. Clone or download this repository.
2. Open `index.html` in a modern browser.
3. Edit **Текущее значение** and **Новое значение**.
4. Select **Анимировать** to switch the preview between the two values.

The interface and labels are currently in Russian.

## Current behavior

- Finds the first numeric run in the input and separates it from prefix/suffix text.
- Animates integer and fractional digits in independent vertical reels.
- Pads integer columns on the left and fractional columns on the right so values with different digit counts can be compared.
- Wraps a reel through 0 when a target digit is lower than its current digit.
- Changes non-numeric text, including currency and units, without digit animation.
- Uses CSS custom properties for reel dimensions, duration, easing and colors.

## Input parsing limitations

The current parser is intentionally small and is not a locale-aware number parser:

- Only the first numeric run is animated; additional numbers remain part of the suffix.
- The last `.` or `,` is treated as the decimal separator. Earlier punctuation is removed only when it matches the three-digit grouping heuristic.
- A leading sign is treated as prefix text, not as part of the numeric value.
- Digits are ASCII `0`–`9`; localized numeral systems are not normalized.
- Ambiguous values such as `1,234` cannot be interpreted reliably without an explicit locale or formatting option.

Do not use the demo as a financial or precision-number formatter.

## Quality baseline (2026-12-20)

- Repository is a static HTML/CSS/JS application with no runtime dependencies.
- No `package.json`, automated test runner, lint configuration or GitHub Actions workflow is currently present.
- The inline JavaScript passed a syntax parse using the JavaScript `Function` parser during the source audit.
- Browser interaction, cross-browser rendering, screen-reader behavior and responsive visual behavior have not yet been exercised in an automated or manual browser session.
- The next quality work should establish deterministic tests for parsing and animation-state transitions before expanding formatting behavior.

## Suggested manual smoke test

- Load the page and confirm the initial value is rendered.
- Animate from `30,00 $/month` to `300,00 $/year`, then back.
- Try values with more/fewer integer digits and fractional digits.
- Try a value with no digits and one with multiple numeric groups.
- Resize the viewport and verify controls remain usable.
- Check keyboard activation and reduced-motion behavior (currently not implemented).

## License

GNU General Public License v3.0. See [LICENSE](LICENSE).
