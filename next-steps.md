# Next steps

A reusable checklist after each commit or push, then the open follow-ups.

```mermaid
flowchart LR
  T[Tests and coverage] --> L[Lint, lines, duplicates]
  L --> P[Profile and timings]
  P --> D[Docs and metrics]
  D --> C[Commit and push]
  classDef a fill:#cce3fd,stroke:#1e40af,color:#111827
  classDef b fill:#caecc8,stroke:#046049,color:#111827
  class T,L,P,D a
  class C b
```

## After every commit

1. `npm run test:coverage`: all suites pass at 100% coverage.
2. `npm run test:e2e`: Playwright passes on desktop, phone and tablet (portrait and landscape).
3. `CI_REPORT=1 npm test && node scripts/update-test-times.mjs`: suite under 30 minutes, timings recorded.
4. `npm run lint`: ESLint, the 100-line limit and zero duplicates.
5. `npm run format:check`, `npm run validate`, `npm run check:docs`.
6. Review for faster code and dead code.
7. Update `system-profile.md` if build or test resource use changed.
8. `npm run metrics` to refresh `metrics.md`.
9. Update `README.md` and this file.
10. Commit and push.

## Open follow-ups

- Switch the repo to public (or keep a paid plan) so GitHub Pages can serve it, then enable Pages with "GitHub Actions" as the source.
- Turn the five web apps into installable PWAs by adding a manifest and service worker to each repo, then flip `pwa` to `true`.
- Add screenshots for the other apps (Uriel, the Custom Newsletter Creator and the ten RECRUITED companions have them).
- Keep the RECRUITED companions' screenshots and alt text in step with each app (last refreshed 2026-12-30 for the Sample Data tab and the always-open AI assistant).
- Optionally link the store from the main site at thomascherickal.github.io.
- Check the launch splash runs smoothly on a low-end phone.

```mermaid
flowchart LR
  S[Fresh app screenshots] --> P[screenshots/slug/desktop.webp and mobile.webp]
  P --> A[Update alt text in apps.json]
  A --> G[Gate, commit, push]
  classDef a fill:#cce3fd,stroke:#1e40af,color:#111827
  classDef b fill:#caecc8,stroke:#046049,color:#111827
  class S,P,A a
  class G b
```
