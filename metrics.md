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
_Updated 2026-12-30_

| Group | Files | Lines |
| --- | --- | --- |
| Tests: E2E (Playwright) | 7 | 220 |
| Tests: unit, integration, smoke, security, performance | 36 | 2114 |
| JavaScript: app (src) | 32 | 1170 |
| JavaScript: tooling (scripts, config) | 21 | 642 |
| CSS | 9 | 1250 |
| HTML | 2 | 130 |
| JSON and manifests | 8 | 530 |
| Markdown | 28 | 1242 |
| YAML (CI) | 4 | 120 |
| **Total** | **147** | **7418** |
<!-- lines:end -->

## Coverage

<!-- coverage:start -->
| Measure | Covered |
| --- | --- |
| statements | 100% |
| branches | 100% |
| functions | 100% |
| lines | 100% |
<!-- coverage:end -->
