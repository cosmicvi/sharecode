# ShareCode changelog and roadmap

This tracked file is the project status log. Entries use local time (`Asia/Calcutta`, UTC+05:30) and record completed work, current gaps, and planned work.

## Current status — 2026-12-05 12:32 +05:30

### Working in the UI prototype

- Responsive light/dark ShareCode shell, landing page, dashboard/search, CodeMirror editor, share settings, viewer, password gate, and approval-request screens.
- Markdown opens as a full-page rendered document. A compact source toggle switches to Markdown source. Raw HTML is disabled.
- Filename extensions and local source signatures detect Markdown, plain text, and common code languages. CodeMirror parsers load on demand for supported languages, including C/C++, Java, Go, Rust, Dart, Kotlin, Python, and Terraform/HCL.
- Plain text shows neither a preview control nor a language selector.
- HTML/CSS/JavaScript preview runs in a sandboxed browser frame; it does not execute on a server.
- Build and lint pass. This is still a local-storage UI prototype; see the incomplete items below.

### Hosting status — 2026-12-05 12:42 +05:30

- Added a GitHub Actions Pages workflow for `https://cosmicvi.github.io/sharecode/`, including a Pages-compatible SPA fallback and the correct Vite base path.
- **Still required in GitHub account settings:** open `cosmicvi/sharecode` → Settings → Pages and set the source to **GitHub Actions**. The workflow can deploy after that setting is enabled.
- At that time, the custom-domain setting and Namecheap CNAME were still pending; the workflow's project-path build was a staging configuration.

### Hosting update — 2026-12-05 14:22 +05:30

- GitHub Pages source is set to Actions; `sharecode.harsh-mishra.me` is saved as the custom domain, DNS verification is successful, and HTTPS is enforced (confirmed by the user).
- Updated the Pages workflow to build with `VITE_BASE_PATH=/` for the custom domain. The first deployment is pending the workflow push/run.

### First GitHub Pages deployment — 2026-12-05 14:30 +05:30

- Pages workflow run `47501800192` completed successfully for commit `64027c6`.
- `https://sharecode.harsh-mishra.me/` is live with HTTPS enforced.
- Checked a direct shared-code route (`/s/welcome`); the app and route render through the Pages fallback.

### Not implemented yet

- Real Google authentication, backend sessions, database persistence, or server-enforced sharing permissions.
- Production-grade password/approval flows, account deletion, quotas, abuse controls, backups, and monitoring.
- A production-hardened preview origin and security policy.
- TypeScript transpilation for runnable previews.
- AI title suggestions.

## Planned next

1. Implement backend authentication and persistence, then enforce all four access policies on the server.
2. Build and verify password and approval flows with explicit owner approval and revocation.
3. Harden browser previews, add security and abuse limits, and verify isolation before public launch.
4. Verify the first Pages build/deployment and check both the custom-domain home page and direct nested routes.
5. Investigate title suggestions as an optional client feature:
   - Count Unicode words, not punctuation or symbols; do not load any model until the content has **more than 10 words**.
   - Keep inference and input in the browser. Load the model/runtime on demand, outside the initial bundle, preferably in a worker; cache it only after the user opts in or it is actually requested.
   - No suitable open title-generation model under 10 MB has been selected. Evaluate a task-specific compact model against extractive title heuristics before adding any model download. Require explicit accept/edit; never overwrite the user's title automatically.

## History

### 2026-12-05 12:32 +05:30 — Changelog and title-model planning

- Corrected the changelog policy: this file is tracked in Git, like other project documentation. Added the title-suggestion constraints and evaluation plan.

### 2026-12-05 12:28 +05:30 — Changelog ignore rule added, then corrected

- A local-only changelog was briefly created and ignored. This was a misunderstanding; the changelog is now tracked, and the ignore rule has been removed.

### 2026-12-05 12:22 +05:30 — Short code detection improved

- Added generic detection for short assignments and function-call snippets when a specific language cannot be identified.

### 2026-12-05 12:20 +05:30 — Markdown reading and automatic language detection

- Switched shared Markdown to a full-page rendered view with a compact source toggle; disabled raw HTML rendering.
- Replaced the manual language selector with local filename/content detection and on-demand CodeMirror parsers. Plain text no longer shows preview/language controls.
- Updated the implementation plan and README to match.

### 2026-12-05 01:46 +05:30 — Initial ShareCode prototype

- Created the separate React/TypeScript/Vite app from the Stitch design system, added responsive light/dark screens and local prototype flows, and pushed the initial app to `cosmicvi/sharecode`.
