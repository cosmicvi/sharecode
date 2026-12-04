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
- CodeMirror language support is loaded on demand. HTML, CSS, JavaScript, and escaped Markdown render in a sandboxed iframe with a restrictive CSP; preview execution is local to the browser.
- TypeScript is highlighted in the editor; transpiled TypeScript preview is not implemented.

## Planned production architecture

See [`docs/implementation-plan.md`](./docs/implementation-plan.md) for the finalized phased plan. The current target is Cloudflare Pages Functions + D1, Google Identity Services, server-enforced access rules, and browser-only previews. Production work must begin with the security and license feasibility gates in that plan.

## Commands

- `npm run dev` — local development server
- `npm run build` — TypeScript check and production build
- `npm run lint` — Oxlint
- `npm run preview` — preview the production build locally
