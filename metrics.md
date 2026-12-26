# Metrics

Project health: line counts by group and coverage. Refresh with `npm run test:coverage && npm run metrics`.

```mermaid
pie showData
  title Where the lines are
  "App code" : 45
  "Tests" : 40
  "Tooling" : 15
```

```mermaid
flowchart LR
  C[Coverage 100%] --> G[Commit gate]
  L[Max 100 lines per file] --> G
  D[0 duplicates] --> G
  classDef ok fill:#caecc8,stroke:#046049,color:#111827
  class C,L,D,G ok
```

## Lines of code

<!-- lines:start -->
_Updated 2026-12-26_

| Group | Files | Lines |
| --- | --- | --- |
| Tests: E2E (Playwright) | 7 | 220 |
| Tests: unit, integration, smoke, security, performance | 36 | 2114 |
| JavaScript: app (src) | 32 | 1160 |
| JavaScript: tooling (scripts, config) | 21 | 642 |
| CSS | 9 | 1250 |
| HTML | 2 | 130 |
| JSON and manifests | 8 | 250 |
| Markdown | 18 | 834 |
| YAML (CI) | 4 | 120 |
| **Total** | **137** | **6720** |
<!-- lines:end -->

## Coverage

<!-- coverage:start -->
_Run `npm run test:coverage` to fill this in._
<!-- coverage:end -->
