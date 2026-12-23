# System profile

CPU and memory use of the build, tests and the running store. The store has no build step and no GPU work, so the GPU column is always zero.

```mermaid
flowchart LR
  T[Test run] --> P[time and peak memory]
  B[Browser page] --> L[Lighthouse-style budgets in tests/perf]
  P --> R[This file]
  L --> R
  classDef p fill:#f9dca4,stroke:#8a4a0a,color:#111827
  class T,P,B,L,R p
```

Launch splash: it runs once per launch for about 3 seconds and uses only CSS transitions and timers, with no GPU work beyond the browser's own compositing of the blurred glass. It is skipped with reduced motion.

<!-- profile:start -->
_Filled in by the first profiled run._
<!-- profile:end -->
