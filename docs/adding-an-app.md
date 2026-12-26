# Adding an app

Every app stays in its own repository. Adding one only writes a new entry to `data/apps.json`; nothing is moved, copied or deleted.

```mermaid
flowchart LR
  R[New repo with GitHub Pages] --> Q{How?}
  Q -->|CLI| A[npm run add-app -- repo]
  Q -->|Weekly| B[Discovery workflow opens a PR]
  Q -->|Issue| C[Add-an-app issue form]
  A --> V[Catalog validated]
  B --> V
  C --> A
  V --> P[Pages redeploys the store]
  classDef step fill:#cce3fd,stroke:#1e40af,color:#111827
  classDef done fill:#caecc8,stroke:#046049,color:#111827
  class R,Q,A,B,C,V step
  class P done
```

## 1. With the CLI

```bash
npm run add-app -- Budget-Tracker --category Finance --tags budget,offline
npm run add-app -- my-new-app --dry-run   # preview only
npm run feeds                             # refresh feed.json, rss.xml, sitemap.xml, llms.txt
```

The script reads the repo's `index.html` and web manifest through the GitHub API. It fills in the name, description, icon and category, and marks the app as an installable PWA when it has both a manifest and a service worker. It refuses duplicates and invalid entries.

## 2. Automatically

The **Discover new PWAs** workflow runs every Monday. It scans your public repos that have GitHub Pages, and opens a pull request adding any new installable PWA. Merge it to publish.

## 3. From an issue

Open an issue with the **Add an app** form, then run the CLI with the repo it names.

## Make an app installable

An app shows as an installable PWA when its repo has:

- a `<link rel="manifest">` in `index.html` with a name, icons (192 and 512 px) and `display: standalone`;
- a service worker registered with `navigator.serviceWorker.register(...)`.

## Short and long descriptions

Each app has a one-line `tagline`, a roughly 50-word `summary` shown on its card, and a roughly 300-word write-up at `data/details/<slug>.md` that opens from **Read more**. The write-up uses headings, bullets, numbered steps, bold, italic, code and links. Raw HTML and non-web links are shown as plain text. Add the new file to `src/sw-shell.js` so it works offline.

```mermaid
flowchart LR
  A[apps.json entry] --> B[summary on the card]
  A --> C[data/details/slug.md]
  C --> D[Read more panel]
  C --> E[sw-shell.js cache list]
  style A fill:#1f4e5f,color:#ffffff
  style B fill:#3b3b58,color:#ffffff
  style C fill:#3b3b58,color:#ffffff
  style D fill:#7a4e00,color:#ffffff
  style E fill:#7a4e00,color:#ffffff
```

## Screenshots

An app can list optional `screenshots`: each item has a `src` under `screenshots/<slug>/`, an `alt` text and a `form` of `wide` (1280×800) or `narrow` (390×844). Save WebP files under about 250 KB. Do not add them to `src/sw-shell.js`: the service worker caches them the first time someone opens the app's details.

```mermaid
flowchart LR
  A[screenshots in apps.json] --> B[screenshots/slug/*.webp]
  B --> C[Details panel strip]
  C --> D[Runtime cache]
  style A fill:#1f4e5f,color:#ffffff
  style B fill:#3b3b58,color:#ffffff
  style C fill:#7a4e00,color:#ffffff
  style D fill:#046049,color:#ffffff
```
