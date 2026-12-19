# AGENTS.md

Guidance for AI coding agents and human contributors working in this repository.

## Commands

```bash
npm install            # install dependencies (widget packages come from GitHub Packages and need a token with read:packages in your user npm config)
npm run build          # bundle TS with Vite into dist/, then copy assets/ into dist/
npx tsc --noEmit       # type-check (Vite strips types and does not check them)
npx http-server dist   # serve the built site locally
```

No test suite or linter is configured. To verify a change, run `npm run build` and `npx tsc --noEmit`, and both must pass.

## Architecture

This is the personal portfolio SPA for [evankirsch.org](https://evankirsch.org). It is written in TypeScript, bundled by Vite into static files, and deployed to GitHub Pages by `.github/workflows/build-and-deploy.yml` on every push to `main`.

**Entry point**: `src/index.ts` calls `NavbarRenderer.renderNavbar()`, which builds the navbar and renders the page named by the current URL hash. It then calls `GithubRepoApis.preloadLanguageApis()` to fill the request cache in the background.

**Page routing** (`src/navbar/navbar-renderer.ts`):
- The `pages` array holds `_Page(label, file, slug, hook)` entries. `file` is an HTML fragment in `assets/pages/`, `slug` is the URL hash, and `hook` runs after the page renders.
- On load and on every `hashchange`, `activatePageByHash` finds the page by slug (falling back to the first page) and marks its nav item active. `PageRenderer.renderPage` fetches the HTML and sets it as `#open-page`'s `innerHTML`. The hook runs after that.
- The navbar itself is appended to `#main-body` (see `index.html`).

**Widgets** (`src/widgets/`):
- Every widget implements `WidgetInterface<T>` (`renderOn(targetEltId)`) and is mounted from a page hook onto an element ID defined in that page's HTML.
- `PageManager.getElementById` (`src/pagination/page-manager.ts`) is a plain lookup that throws if the element is missing. It does not wait for the element, so widgets must only be mounted from a hook, after the page HTML has been injected.
- Current widgets:
  - `HeroTaglineWidget`, `HomeSummaryWidget` and `SocialsWidget`: static content on the home page.
  - `OpenSourceProjectWidget`: a hard-coded repo list with live GitHub stars, language and license.
  - `ClosedSourceProjectWidget`: a static list with a "Closed Source" badge.
  - `CommunityResourceWidget`: static links to community groups and resources.
  - `LanguageWidget`: language breakdown by bytes across public repos, using colors from `language-colors.ts`.
  - `EbirdWidget`: dynamically imports `@evankirsch/ebird-dashboard` (GitHub Packages) and mounts `<ebird-county-dashboard>`, whose `src` points at summary.json on ebird-tracker's master via raw.githubusercontent.com.
  - `CutListWidget`: dynamically imports `@evankirsch/cut-list-optimizer` (GitHub Packages) and mounts `<cut-list-optimizer persist>`.

**GitHub API** (`src/api/`):
- `RequestManager` is a singleton cache keyed by request string. It keeps responses in memory and also in `localStorage` (prefix `request-cache:`, 1-hour TTL, only `{ data }` is stored).
- `GithubRepoApis` uses unauthenticated Octokit, so GitHub's 60-requests-per-hour limit applies. Route every GitHub call through `RequestManager`. `urlBlacklist` excludes repos (e.g. forks) from the language stats.

## Adding a new page

1. Create the HTML fragment in `assets/pages/` with container elements that have IDs for any widgets.
2. Add a `_Page` entry to the `pages` array in `src/navbar/navbar-renderer.ts`.
3. For dynamic content, add a widget in `src/widgets/` that implements `WidgetInterface<T>` and mount it in the page's hook.
4. External widgets ship as `@evankirsch/*` packages on GitHub Packages; pin them exactly, dynamically import them in the widget, and declare them in `src/widgets/widget-modules.d.ts`.
