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

Launch splash: it runs once per launch for about 1.6 seconds using CSS containment and single-pass blur with only CSS transitions and timers, with no GPU work beyond the browser's own compositing of the blurred glass. It is skipped with reduced motion.

Screenshots: the 24 WebP files add about 1 MB in all (Uriel 58 KB and 31 KB, Custom Newsletter Creator 71 KB and 41 KB, and about 815 KB for the ten RECRUITED companions, none over 72 KB). They are not precached, so installing the store downloads nothing extra; each image is fetched lazily, decoded off the main thread (`decoding="async"`) and kept in the runtime cache after its first view. Width and height are set, so no layout shift.

<!-- profile:start -->
_Filled in by the first profiled run._
<!-- profile:end -->
