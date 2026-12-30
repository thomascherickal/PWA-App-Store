# Test time report

Live timings for every test file, slowest first. Anything over 500 ms is flagged. The whole suite must finish within 30 minutes.

```mermaid
flowchart LR
  R[CI_REPORT=1 npm test] --> J[reports/vitest.json]
  J --> U[update-test-times.mjs]
  U --> M[This report]
  classDef s fill:#e4deff,stroke:#6025c0,color:#111827
  class R,J,U,M s
```

<!-- timings:start -->
_Updated 2026-12-30: 404 tests in 7629 ms, within the 30-minute limit._

| Test file | Tests | Time | Flag |
| --- | --- | --- | --- |
| tests/perf/perf.test.js | 3 | 2207 ms | slow |
| tests/integration/app.test.js | 6 | 1173 ms | slow |
| tests/unit/ui-views.test.js | 8 | 815 ms | slow |
| tests/integration/main.test.js | 4 | 788 ms | slow |
| tests/unit/splash.test.js | 8 | 267 ms | ok |
| tests/unit/serve.test.js | 5 | 258 ms | ok |
| tests/unit/details.test.js | 8 | 215 ms | ok |
| tests/unit/themes.test.js | 5 | 208 ms | ok |
| tests/unit/sw-strategies.test.js | 3 | 207 ms | ok |
| tests/unit/scripts-quality.test.js | 8 | 152 ms | ok |
| tests/unit/glass-contrast.test.js | 43 | 140 ms | ok |
| tests/unit/scripts-catalog.test.js | 3 | 117 ms | ok |
| tests/unit/screenshots.test.js | 14 | 109 ms | ok |
| tests/unit/sw-install.test.js | 5 | 100 ms | ok |
| tests/security/security.test.js | 5 | 87 ms | ok |
| tests/unit/ui-parts.test.js | 7 | 87 ms | ok |
| tests/unit/search.test.js | 14 | 79 ms | ok |
| tests/unit/scripts-manifest.test.js | 13 | 72 ms | ok |
| tests/integration/controls.test.js | 4 | 63 ms | ok |
| tests/unit/contrast.test.js | 145 | 59 ms | ok |
| tests/unit/scripts-feeds.test.js | 7 | 59 ms | ok |
| tests/unit/scripts-reports.test.js | 5 | 47 ms | ok |
| tests/unit/markdown.test.js | 6 | 44 ms | ok |
| tests/unit/theme-chip.test.js | 2 | 36 ms | ok |
| tests/unit/schema.test.js | 23 | 35 ms | ok |
| tests/unit/scripts-github.test.js | 7 | 34 ms | ok |
| tests/unit/scripts-cli.test.js | 6 | 33 ms | ok |
| tests/unit/storage-state.test.js | 8 | 33 ms | ok |
| tests/unit/pwa-sw.test.js | 2 | 30 ms | ok |
| tests/unit/install-load.test.js | 17 | 29 ms | ok |
| tests/smoke/shell.test.js | 5 | 28 ms | ok |
| tests/unit/router-shortcuts.test.js | 5 | 18 ms | ok |
<!-- timings:end -->

## End-to-end timings

The Playwright suite runs 53 tests across desktop, phone and tablet (portrait and landscape) in about 0.9 minutes locally, including `tests/e2e/screenshots.spec.js`, which waits for both of Uriel's screenshots to load in every look.

```mermaid
flowchart LR
  V[Vitest, about 1.3 s] --> G[Gate]
  E[Playwright, about 0.9 min] --> G
  G --> L[Well under 30 minutes]
  classDef s fill:#e4deff,stroke:#6025c0,color:#111827
  classDef ok fill:#caecc8,stroke:#046049,color:#111827
  class V,E s
  class G,L ok
```
