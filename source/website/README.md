# Aura.dev public website

A bilingual, responsive product website for https://dopebeanie.github.io/Aura.dev/. All screenshots are verified against the source manifest before image conversion. Public product content is statically rendered. Invite registration and authenticated loader downloads run in the separate `../account-service` Worker, not in GitHub Pages.

Publication and account setup: **[detailed Russian instructions](deployment/DEPLOY-RU.md)**. The existing repository is https://github.com/dopebeanie/Aura.dev. Production base is `/Aura.dev/`; do not publish a root-base build there. No authenticated remote publication is performed by a local build.

## Requirements

- Node.js **22.12.0 or later** and npm.
- A development browser. Optional end-to-end tests require Playwright Chromium; local Microsoft Edge can also be passed through `PLAYWRIGHT_CHROMIUM_EXECUTABLE`.

## Local preview

From this directory:

```powershell
npm ci
npm run dev
```

Open the URL printed by Vite. With the configured base, locale pages live under `/Aura.dev/` and `/Aura.dev/en/`. The dev server serves Vite source. Its startup generates local image and documentation copies and does not modify product files.

Build and inspect the actual static delivery:

```powershell
npm run typecheck
npm test
npm run build
npm run preview
```

The production server prints its URL (default `http://127.0.0.1:4173/Aura.dev/`). The generated `dist/` includes Russian/English prerendered HTML, localized 404 pages, responsive images, original PNGs, documentation, package notices, `.nojekyll`, and `account-config.json`. It contains no EXE, account data or server secrets. The owner-confirmed Pages origin supplies canonical metadata.

Run the desktop and mobile accessibility/browser suite when a Chromium-compatible browser is available:

```powershell
npx playwright install chromium
npm run test:e2e
```

On Windows, to use an existing Microsoft Edge installation instead:

```powershell
$env:PLAYWRIGHT_CHROMIUM_EXECUTABLE = "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
npm run test:e2e
```

The isolated product UI/DX9 tests in `../tests/` are separate from the website and are not changed or claimed as website tests.

The end-to-end suite also saves genuine production-page screenshots to `previews/website-desktop.png` (1,280 px viewport) and `previews/website-mobile.png` (390 px viewport).

## Owner-supplied publication settings

Copy `.env.example` to `.env.local` and populate **only approved, real HTTPS URLs**:

| Variable | Purpose | Website behavior when empty |
|---|---|---|
| `VITE_REPOSITORY_URL` | Confirmed source repository | Internal installation and documentation links remain primary. |
| `VITE_ACCOUNT_URL` | Real deployed HTTPS account URL | Reads public `account-config.json`; otherwise explains that the account service is not connected. |
| `VITE_SUPPORT_URL` | A confirmed owner contact/support page | No support link appears. |
| `VITE_SITE_URL` | Owner-approved production origin | No canonical hostname, absolute social-image URL or assumed `aura.dev` domain is generated. |
| `VITE_BASE_PATH` | Hosting subdirectory, for example `/aura/` | Root `/`. |

URL configuration accepts HTTPS only; invalid and non-HTTPS values are omitted. Public defaults are in `.env.production`. Change the deployed account endpoint without a rebuild using `deployment/Connect-Account.ps1` against a prepared Pages folder. No direct public download URL is supported: all loader downloads require the separate account service. The native loader's local authentication is unchanged.

After building, `node scripts/export-release.mjs` exports a timestamped delivery under the original project's `artifacts/website/`: public Pages files, standalone source/content, private loader files, deployment instructions and scripts, plus a SHA-256 manifest. Dependencies, local state, test invitations and secrets are excluded. Publish only `github-pages/` to the existing Pages repository. The private loader files go to the Worker only.

## Accessibility, content and media

- Prefer `npm run build` over opening the source `index.html` as a local file; the production output is a static directory with crawlable server-rendered text and hashed assets.
- Gallery photos retain the original PNG link. Responsive WebP derivatives preserve aspect ratio; no synthetic game scenes or status assertions are added.
- The RU/EN toggle and dark/light theme are local browser settings. They do not edit in-game profiles.
- Check whether the owner is authorized to publish each supplied character, vehicle and weapon image before external publication. The site ships original, unmodified repository-provided captures and does not claim rights to Grand Theft Auto or third-party illustrations.
- The source manifest contains **31 images**; the website's authored gallery currently exposes 27. Build-time verification checks every source image; do not infer the visible gallery count from the source count.
- CLEO follows the current verified source documentation: CLEO 4 is the baseline backend and CLEO 5 is optional. Lua management requires the separate MoonLoader 0.26 installation.

## Not a game-session claim

The original screenshots come from the native ImGui / DirectX 9 isolated harness and contain demonstration entities. The December 1, 2026 entry records **28 automated test groups**, including 552 navigation cases, 280 menu-card cases, all 180 feature hotkey targets, 50 verified embedded Release resources, and native DX9 effect cases. These are engineering checks, not player, performance or safety claims. The recorded build did **not** test a live game session.

## Implementation

- `src/data/features.ts`, `src/data/gallery.ts` — searchable feature catalogue and verified screenshot manifest metadata.
- `src/data/copy.ts` — Russian and English marketing, documentation links, FAQ and setup instructions.
- `src/config.ts` — validated, optional owner-supplied HTTPS destinations.
- `src/components/` — independently accessible website sections, gallery and native lightbox.
- `scripts/prepare-assets.mjs` — original image hash/dimension checks and responsive static derivatives.
- `scripts/documents.mjs` — in-tree documents rendered to direct-linkable static HTML.
- `scripts/build.mjs` — static RU/EN pages, original captures, locale-specific not-found pages and optional metadata for an approved domain.
- `tests/unit/` and `tests/e2e/` — catalogue/locale math and real-browser verification.
