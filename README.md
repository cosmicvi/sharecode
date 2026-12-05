# ShareCode

ShareCode is a browser-first code and Markdown sharing product. This repository currently contains a UI prototype based on the Stitch export; authentication, persistence, sharing enforcement, and production preview isolation are not implemented yet.

## Run locally

```sh
npm install
npm run dev
```

The prototype stores sample snippets and the theme in this browser's local storage. The Google sign-in, password gate, and approval actions are visual/demo flows only. Do not put sensitive code into this prototype or treat its access modes as secure.

## Current prototype

- Portfolio-aligned light/dark themes and responsive layouts.
- Landing page, local sign-in mock, dashboard/search, CodeMirror editor, share settings, viewer, password and approval gates.
- Markdown opens as a full-page rendered document with a small source toggle; raw HTML is disabled. HTML/CSS/JavaScript previews run locally in a sandboxed browser frame.
- Content type and language are inferred from filename extensions and source signatures. The detector covers C/C++, Java, Go, Rust, Dart/Flutter, Kotlin, Python, Terraform/HCL, JS/TS, HTML/CSS, JSON, YAML, SQL, shell, and more. Language parsers are dynamically loaded when needed; plain text has no preview or language control.
- TypeScript is highlighted in the editor; transpiled TypeScript preview is not implemented.

## Planned production architecture

See [`docs/implementation-plan.md`](./docs/implementation-plan.md) for the finalized phased plan. The current target is Cloudflare Pages Functions + D1, Google Identity Services, server-enforced access rules, and browser-only previews. Production work must begin with the security and license feasibility gates in that plan.

The tracked root [`changelog.md`](./changelog.md) is the timestamped project status and roadmap: it records what works, what remains incomplete, and what is planned next.

## Commands

- `npm run dev` — local development server
- `npm run build` — TypeScript check and production build
- `npm run lint` — Oxlint
- `npm run preview` — preview the production build locally

## GitHub Pages

The `Deploy ShareCode to GitHub Pages` workflow builds the Vite app at the domain root, writes a Pages-compatible `404.html` fallback, and deploys the `dist/` artifact on pushes to `main`. The configured site URL is `https://sharecode.harsh-mishra.me/`.

The repository Pages source is set to **GitHub Actions** and the custom domain is configured in Pages settings. DNS is a CNAME from `sharecode` to `cosmicvi.github.io`; the workflow sets `VITE_BASE_PATH=/` for the custom domain.
