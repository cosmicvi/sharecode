# ShareCode implementation plan

**Status:** Finalized for implementation planning  
**Product host:** `sharecode.harsh-mishra.me`  
**Repository:** Separate repository, created when implementation begins  
**Primary constraint:** Fast interaction and low idle/runtime resource use

## 1. Product definition

ShareCode is a small, browser-first service for creating and sharing source snippets and Markdown. A signed-in owner can create, edit, revoke, and manage shares. Viewers see only what the selected sharing policy permits.

Initial content types:

- Code snippets with automatic content/language detection and syntax highlighting; plain text stays plain text.
- Markdown shown as a full-page rendered document by default, with a small toggle to reveal source. Raw HTML is disabled.
- Small HTML/CSS/JavaScript projects that can be previewed in the viewer's browser after an explicit Run action.
- TypeScript preview only after a client-side transpiler has passed the size and performance budget. It is not executed on the server.

Do not include collaboration, arbitrary file uploads, server-side code execution, package installation, external network access from previews, or custom domains per share in the first release.

## 2. Decisions to carry into implementation

1. Build ShareCode in a separate repository. Keep the portfolio as a small link/entry point only if that is later wanted.
2. Deploy one app at `sharecode.harsh-mishra.me`; keep the API same-origin under `/api/*` to avoid extra CORS configuration.
3. Use a static frontend plus Cloudflare Pages Functions and D1 for the first production design. This gives static asset delivery, request-driven backend work, and SQL persistence without running an always-on server. Verify current plan limits and costs before production; keep the API portable behind a small storage/auth boundary.
4. Require Google sign-in to create and manage snippets. The first two public viewing modes do not require a viewer account. Approved-only viewing requires Google sign-in.
5. Use host-only, `Secure`, `HttpOnly`, `SameSite` session cookies. Never store Google tokens or session secrets in browser storage.
6. Do not run submitted code on the server. Preview only in a sandboxed browser frame with restrictive CSP and no same-origin access.
7. Treat Zed reuse as a feasibility and licensing gate, not an assumed dependency. Zed identifies its source as primarily GPL-3.0-or-later with specific Apache-2.0 components; inspect the exact files/crates and their licenses before copying or shipping any Zed code. A credit page alone does not satisfy license obligations. If a suitable Zed component is not independently reusable in a browser within the project's license and bundle budgets, use a modular browser editor and reproduce the desired visual theme without copying Zed code.

## 3. Proposed architecture

```text
Viewer / owner browser
  ├─ Static app shell and lazy-loaded editor
  ├─ Same-origin API: /api/*
  │    ├─ Google identity verification and app sessions
  │    ├─ Share authorization on every read/write
  │    └─ D1: users, snippets, policies, approvals
  └─ Preview iframe: opaque sandboxed origin, client-side only
```

### Frontend

- TypeScript + Vite, deployed as static assets.
- Use CodeMirror 6 as the initial editor candidate: load only the core and the detected language package when the editor route opens. Keep its UI and theme visually close to the requested Zed experience without using Zed branding.
- Infer content kind and language from the filename and source. Support explicit extension hints plus local source signatures for common languages, including C/C++, Java, Go, Rust, Dart/Flutter, Kotlin, Python, and Terraform/HCL. Show a detected-language badge for code; show no language or preview control for plain text.
- Load parsers and formatters only when the detected language or user action needs them. Load the Markdown renderer only on Markdown pages.
- Render Markdown as a full-page reading surface with a compact source toggle. Keep raw HTML disabled and do not auto-load remote images, embeds, or URL previews.
- Split the public viewer, sign-in/dashboard, editor, formatters, language support, Markdown preview, and preview runner into separate lazy chunks.
- Keep public read pages usable before the editor bundle loads. Prefer plain text/code fallback over blocking the page on syntax coloring.

### Backend and persistence

- Cloudflare Pages Functions for the same-origin API; D1 for relational metadata and small text bodies.
- Start with one D1 database and tables for `users`, `snippets`, `share_links`, `approved_viewers`, and (if needed) `share_requests`.
- Store stable Google `sub` as the account identifier; treat email as display/contact data, not the authorization key.
- Store snippet source as text. Set hard limits for source bytes, number of files per preview project, and total stored bytes per account. Do not store generated preview output.
- Keep uploaded binary assets out of MVP. If a later use case needs images or other blobs, evaluate object storage separately.
- Add database indexes for owner lookup, opaque share ID lookup, and approval lookup. Use prepared/bound SQL statements and bounded result sets.
- Set private/owner/approved responses to `Cache-Control: no-store`. Public link content may use a short cache only after revocation behavior is designed and tested.

### Google sign-in and sessions

- Use Google Identity Services for sign-in, requesting identity scopes only (`openid`, profile/email as needed); ShareCode does not need access to the user's Google Drive or other APIs.
- Send the credential to the backend over HTTPS. Verify signature, issuer, audience, expiry, and nonce/state as applicable before accepting it. Create or find the account by verified `sub`.
- Issue an opaque random app session in a `Secure; HttpOnly; SameSite=Lax` host-only cookie. Rotate it at sign-in, expire/revoke it on logout, and protect state-changing requests against CSRF.
- Keep OAuth client configuration and secrets out of source control. Configure exact production and development origins in Google Cloud Console.

## 4. Sharing policy and authorization rules

Represent access as a server-enforced enum. Never rely on obscuring or hiding UI controls to protect data.

| Mode | Viewer requirement | Required behavior |
| --- | --- | --- |
| Anyone with link | Link only | Use a cryptographically random, unguessable share ID. Explain that anyone receiving the link can forward it. |
| Link + password | Link and password | Store only a modern password hash; rate-limit guesses, add progressive delays, and allow owner rotation/revocation. Never put the password in a URL. |
| Link + owner approval | Link, Google sign-in, approval | Viewer can request access; owner approves/revokes a Google `sub`. Verify approval on every content read. Do not reveal private content in request/notification responses. |
| Nobody / owner only | Owner's Google session | Do not create a public share grant. Only the owning account may read or edit. Return a non-revealing not-found/denied response to others. |

All modes need owner checks for edit/delete, access checks on every API read, random identifiers, request size limits, rate limits, and audit-safe error messages. Revoking a link must immediately make future API reads fail. Never place source text, passwords, session IDs, or Google credentials in URLs or logs.

Password hashing is a platform gate: benchmark a current password KDF on the chosen runtime and confirm it fits its CPU budget. If it does not, adjust the backend/runtime or use a reviewed design that preserves a strong password hash; do not silently downgrade to fast raw SHA hashing.

## 5. Preview isolation and safety boundary

- Construct a dedicated iframe document only from the snippet files. Set `sandbox="allow-scripts"`; do not grant `allow-same-origin`, forms, popups, downloads, or top navigation.
- Apply a restrictive Content Security Policy: default deny; permit inline script/style only as required by the generated preview; deny `connect-src`, workers, forms, objects, and external frames. Permit only local/data/blob assets if the product supports them.
- Keep the app session cookie host-only. Do not expose the API or parent DOM through `postMessage`; validate message origin/source and use a narrow message schema for resize/error reporting.
- Never evaluate preview source in the app page or on the backend. Do not provide Node APIs, filesystem, package installation, network fetch, secrets, or access to app storage.
- Preview only after an explicit user action. Provide reset/stop and a clear warning that code runs in the viewer's browser.
- Set source/project size ceilings and debounce preview rebuilds. A frame can still consume the viewer's CPU or memory; sandboxing limits access, not resource use. A hard CPU guarantee is outside this browser-only design.
- TypeScript needs a client-side transform. Defer its WASM/transformer payload until selected, cap input size, and benchmark on mid-range mobile devices. Keep it out of the initial page bundle.

## 6. Zed component feasibility gate

Before adopting any Zed code:

1. Identify the exact syntax-coloring, grammar, theme, or parser files/crates that would be reused; “Zed components” is too broad to license or size as one unit.
2. Record each component's own license, notices, source location, browser/WASM compatibility, dependency tree, and shipped bundle size. Zed's repository license summary distinguishes GPL-licensed project code from specifically marked Apache components.
3. Determine whether the resulting browser bundle and repository can meet the applicable license conditions. Publish required notices and corresponding source where required; do not assume a credit page is sufficient. Get legal review if the license boundary is uncertain.
4. Prototype only the narrow coloring path and compare cold load, memory, language coverage, and mobile editing responsiveness against CodeMirror's language packages.
5. Decision rule: reuse a Zed part only if it is technically browser-compatible, materially improves the experience, fits the measured budgets, and the project accepts its license obligations. Otherwise use CodeMirror and a Zed-inspired theme. Do not port the native editor or GPUI as part of the MVP.

## 7. Performance and resource budgets

These are initial release budgets to measure in CI and on a representative mid-range mobile device; adjust only with recorded evidence.

- Static viewer route initial JavaScript: **≤ 120 KB gzip**, excluding explicitly lazy editor/preview chunks.
- Editor route JavaScript before optional formatters/languages: **≤ 250 KB gzip**.
- Optional formatter, TypeScript transform, and language grammar load only on demand; no unrelated language packs in the initial bundle.
- Avoid polling and background refresh. Fetch content on navigation or explicit user action; use a modest session check and no always-running timers.
- Set a bounded API response/source size and avoid redundant database queries. Measure p50/p95 API latency and worker CPU per request on staging.
- No server-side preview compilation or persistent compute process. Static assets are CDN-served; backend work runs only for requests.
- Define supported mobile and desktop browsers before release. Keep editor startup responsive on mid-range mobile; syntax highlighting must not block rendering the page shell.
- Add per-account quotas, per-IP rate limits on login/share password endpoints, and platform spending/usage alerts before public launch.

## 8. Repository, environments, and deployment

- Create a separate GitHub repository for ShareCode with its own README, license decision, changelog, issue list, CI, and deployment workflow.
- Keep the app source, Cloudflare Pages Functions, D1 schema/migrations, security headers, and tests together in that repo. Never place ShareCode implementation under the portfolio's deployable `public/` folder.
- Use local development bindings/database; separate staging and production D1 databases and OAuth client configuration. Do not use production data in local development.
- Deploy preview builds to the platform's preview hostname. Production is `sharecode.harsh-mishra.me`.
- At Namecheap, add a CNAME for host `sharecode` to the Pages hostname selected during setup, then associate/verify the custom domain in the Pages project. The apex portfolio DNS stays as-is. If a separate preview hostname is used, configure it separately and ensure no app cookies are shared with it.
- Set exact allowed OAuth origins and callback URLs; add security headers (`Content-Security-Policy`, `Referrer-Policy`, `X-Content-Type-Options`, and suitable frame policy) and verify they do not break the preview iframe.
- Keep secrets in the provider's secret store, not GitHub source, build output, or client variables.

## 9. Delivery phases and completion gates

### Phase 0 — prototype and scope gate

- Create the separate repository and document the license choice.
- Build a tiny browser prototype for editor loading, Markdown rendering, iframe preview isolation, and optional Zed component comparison.
- Measure bundle sizes and mobile responsiveness; decide the exact initial supported languages and whether TypeScript preview makes the release.
- Exit when the Zed/license decision, preview security model, hosting limits, and MVP scope are written down.

### Phase 1 — private snippet MVP

- Implement Google sign-in, session lifecycle, owner dashboard, code/Markdown editing, formatting, save/update/delete, and owner-only access.
- Add schema migrations, quotas, rate limiting, security headers, and private no-store behavior.
- Exit when account boundaries and owner-only access are verified in staging.

### Phase 2 — share policies

- Implement random public link, password-protected link, access requests/approval, revocation, and share management.
- Add safe public viewer pages and the non-disclosing authorization behavior.
- Exit when each mode has positive and negative access checks, including revocation and account switching.

### Phase 3 — browser previews

- Add HTML/CSS/JavaScript preview in the sandboxed iframe, then consider TypeScript transform behind lazy loading.
- Add CSP, no-network behavior, stop/reset, input ceilings, and test malicious navigation, storage access, parent access, form submission, and external requests.
- Exit when preview tests confirm containment and the size/performance budgets hold on mobile.

### Phase 4 — production readiness

- Configure production domain/OAuth, backups/export, abuse reporting, error monitoring without source leakage, retention/deletion, and spending alerts.
- Review privacy notice, terms, and account/content deletion workflow before public access.
- Roll out privately, inspect usage/costs and errors, then open sign-ups or sharing more broadly.

## 10. Verification checklist before public launch

- Unauthorized API requests never return source text or metadata that reveals private snippets.
- All four access modes behave as specified across logged-out, owner, approved, unapproved, and revoked states.
- Passwords, session cookies, OAuth credentials, and source code do not appear in URLs or logs.
- Preview code cannot access parent DOM, app cookies/storage, APIs, network, forms, popups, or top-level navigation.
- Markdown HTML injection and preview escaping are covered by security cases.
- Deleting an account deletes or anonymizes its snippets and approvals according to the published policy.
- Bundle, latency, CPU, quotas, and usage alert budgets are measured against staging data.
- License notices and corresponding source obligations for every included third-party/Zed component are satisfied.

## References

- [GitHub Pages static-site limits](https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site)
- [Cloudflare Pages custom domains](https://developers.cloudflare.com/pages/configuration/custom-domains/)
- [Cloudflare Pages Functions pricing](https://developers.cloudflare.com/pages/functions/pricing/)
- [Cloudflare Workers limits](https://developers.cloudflare.com/workers/platform/limits/)
- [Cloudflare Pages Functions bindings](https://developers.cloudflare.com/pages/functions/bindings/)
- [Google Identity Services authorization model](https://developers.google.com/identity/oauth2/web/guides/choose-authorization-model)
- [Zed source and licensing summary](https://github.com/zed-industries/zed)
- [CodeMirror system guide](https://codemirror.net/docs/guide/)
- [MDN iframe sandbox reference](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/iframe)
- [MDN `srcdoc` security guidance](https://developer.mozilla.org/en-US/docs/Web/API/HTMLIFrameElement/srcdoc)
