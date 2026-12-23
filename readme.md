# PWA App Store

Every progressive web app by Thomas Cherickal in one place, at **https://thomascherickal.github.io/PWA-App-Store/**. Search the catalog, open any app, and get install steps for your browser. Each app stays in its own GitHub repository; the store only links to it.

## Quick start

```bash
npm install          # dev tools only; the store itself has no runtime dependencies
npm run serve        # http://localhost:4173/
npm test             # unit, integration, smoke, security and performance suites
npm run test:e2e     # Playwright on desktop and mobile
npm run add-app -- Budget-Tracker   # add a repo to the catalog
```

```mermaid
flowchart LR
  A[apps.json catalog] --> B[Store page]
  B --> C[Search and filters]
  B --> D[App details]
  D --> E[Open the app in its own repo's site]
  E --> F[Install from the app's page]
  classDef data fill:#f9dca4,stroke:#8a4a0a,color:#111827
  classDef ui fill:#cce3fd,stroke:#1e40af,color:#111827
  classDef out fill:#caecc8,stroke:#046049,color:#111827
  class A data
  class B,C,D ui
  class E,F out
```

## Features

- **Searchable cards** with instant fuzzy search across names, tags, categories and descriptions, category chips with counts, sorting and an "Installable only" switch.
- **Six looks** from Uriel: Light, Dark, Playful, Professional, Artistic and Techno. Press <kbd>T</kbd> or the ◐ button to step through them; every colour pair is contrast-tested.
- **Honest install flow**: browsers only install a PWA from its own page, so each app's details give the exact steps for Chrome, Edge, Android, Samsung Internet, iPhone, iPad and Safari.
- **The store is a PWA itself**: installable, works offline from its cache, and fetches the catalog fresh when online.
- **Favourites and "Jump back in"** for recently opened apps, kept on your device only.
- **Live health badges** from a daily check of every app's URL.
- **Feeds**: `feed.json`, `rss.xml`, `sitemap.xml` and `llms.txt` are generated from the catalog.
- **Keyboard first**: <kbd>/</kbd> or <kbd>Ctrl</kbd>+<kbd>K</kbd> search, <kbd>F</kbd> favourites, <kbd>?</kbd> help, <kbd>Esc</kbd> closes.

## How it fits together

```mermaid
flowchart TB
  subgraph Browser
    I[index.html] --> M[src/main.js]
    M --> APP[src/app.js]
    APP --> UI[src/ui/*]
    APP --> S[src/search.js]
    M --> SW[sw.js service worker]
  end
  subgraph Repo automation
    W1[Weekly discovery] --> CAT[data/apps.json]
    W2[Daily health check] --> H[data/health.json]
    CAT --> FEEDS[feeds and sitemap]
  end
  CAT --> M
  H --> M
  classDef web fill:#cce3fd,stroke:#1e40af,color:#111827
  classDef auto fill:#e4deff,stroke:#6025c0,color:#111827
  class I,M,APP,UI,S,SW web
  class W1,W2,CAT,H,FEEDS auto
```

There is no build step: the browser loads plain ES modules, and GitHub Pages serves the repository as it is. Catalog text is rendered with text nodes only, and a strict Content Security Policy blocks inline code.

## Adding an app

See [docs/adding-an-app.md](docs/adding-an-app.md). In short: `npm run add-app -- <repo>`, or let the weekly discovery workflow open a pull request for any new PWA it finds in your account.

## Quality rules

100% coverage, no code file over 100 lines, linting, duplicate detection, docs with coloured diagrams and a commit gate. See [AGENTS.md](AGENTS.md), [metrics.md](metrics.md) and [test-time-report.md](test-time-report.md).

## AI

The store uses no AI. If an AI feature is ever added, it must connect only with an API key the user provides, never with subscription usage.

## License

MIT © Thomas Cherickal.
