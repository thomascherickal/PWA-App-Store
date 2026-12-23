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
