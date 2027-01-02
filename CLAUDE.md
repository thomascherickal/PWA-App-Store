# CLAUDE.md

Rules for every coding agent and contributor on the PWA App Store.

## Scope

- The store lists Thomas Cherickal's PWAs. Each app lives in its own repository. Never move, copy or delete an app's repository or code; the store only links to it.
- Do not change the `thomascherickal.github.io` repository from here.
- AI: the store uses none. Any future AI feature connects only with a user-supplied API key, never with subscription usage.

## Testing and coverage

- 100% pass rate and 100% statement, branch, function and line coverage (`npm run test:coverage`).
- Suites: unit, integration, smoke, security, performance (Vitest) and end-to-end (Playwright, desktop, phone and tablet in portrait and landscape, all six looks).
- Cover functional, edge-case and regression scenarios. The whole suite must stay under 30 minutes; keep `test-time-report.md` current.

## Code quality

- No source or test file over 100 lines (`npm run lint` checks it; markup, CSS, JSON and Markdown are exempt).
- DRY and SOLID. Zero duplicates (`jscpd`), ESLint clean, Prettier formatted.
- Render catalog text with `h()` only; never use `innerHTML`, `eval` or inline scripts. Keep the CSP strict.
- On every commit, look for faster code and remove dead code.

## Documentation

Keep these current after every commit: `README.md`, `next-steps.md`, `metrics.md`, `test-time-report.md`, `system-profile.md`. Markdown file names are lowercase kebab-case, except `README.md`, `AGENTS.md`, `CLAUDE.md`, `GEMINI.md` and `COMMERCIAL-LICENSE.md`. Every doc has one coloured Mermaid diagram per 200 words (`npm run check:docs`).

## License

Dual-licensed under SSPL v1 / Commercial (`LICENSE` and `COMMERCIAL-LICENSE.md`), © Thomas Cherickal.

## Automation

Git hooks (`.githooks/pre-commit`) and GitHub Actions (`ci.yml`) run the gate: lint, line limit, duplicates, formatting, catalog validation, docs check, 100% coverage and E2E. After each commit or push, work through `next-steps.md`.
