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
_Updated 2026-12-23: 320 tests in 1155 ms, within the 30-minute limit._

| Test file | Tests | Time | Flag |
| --- | --- | --- | --- |
| tests/perf/perf.test.js | 3 | 318 ms | ok |
| tests/integration/app.test.js | 6 | 193 ms | ok |
| tests/integration/main.test.js | 3 | 106 ms | ok |
| tests/unit/ui-views.test.js | 8 | 73 ms | ok |
| tests/unit/scripts-quality.test.js | 8 | 60 ms | ok |
| tests/unit/themes.test.js | 5 | 56 ms | ok |
| tests/unit/serve.test.js | 5 | 47 ms | ok |
| tests/integration/controls.test.js | 4 | 31 ms | ok |
| tests/unit/scripts-reports.test.js | 5 | 28 ms | ok |
| tests/unit/scripts-feeds.test.js | 7 | 26 ms | ok |
| tests/unit/ui-parts.test.js | 7 | 26 ms | ok |
| tests/unit/sw-strategies.test.js | 3 | 21 ms | ok |
| tests/security/security.test.js | 5 | 19 ms | ok |
| tests/unit/contrast.test.js | 145 | 18 ms | ok |
| tests/unit/schema.test.js | 21 | 18 ms | ok |
| tests/unit/sw-install.test.js | 5 | 17 ms | ok |
| tests/unit/search.test.js | 14 | 16 ms | ok |
| tests/unit/scripts-catalog.test.js | 3 | 13 ms | ok |
| tests/unit/scripts-cli.test.js | 6 | 11 ms | ok |
| tests/unit/install-load.test.js | 17 | 10 ms | ok |
| tests/unit/router-shortcuts.test.js | 5 | 9 ms | ok |
| tests/unit/scripts-github.test.js | 7 | 9 ms | ok |
| tests/unit/pwa-sw.test.js | 2 | 8 ms | ok |
| tests/unit/scripts-manifest.test.js | 13 | 8 ms | ok |
| tests/unit/storage-state.test.js | 8 | 8 ms | ok |
| tests/smoke/shell.test.js | 5 | 6 ms | ok |
<!-- timings:end -->
