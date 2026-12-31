# AGENTS.md

Orientation for future agent runs on `d13.github.io`.

## What this is

Keith Daulton's personal site. `/` is a scroll-driven landing page: a bracket hero, six work sections, the story, and contact. `/story` is a long-form draft, `/404` is a themed error page, `/case-studies/gitlens` is an unlinked, noindex case study, and `/projects/web-component-ai-tools` is the landing page for the Web Component AI Tools extension.

## Stack

- **Astro** 6.x — static output, `trailingSlash: 'never'`, directory build format. Pages under `src/pages/`, component-first `.astro` files.
- **Lit** 3.x — convention for any new web component (`<d-brackets>`, `<d-theme-picker>`, `<d-workflow-steps>`, `<d-error-image>`, `<d-modes-menu>`).
- **TypeScript** 5.x. `experimentalDecorators: true` + `useDefineForClassFields: false` to support Lit decorators.
- **Adobe Fonts (Typekit)** — Acumin Variable + Config Mono, loaded via `<link>` in `BaseLayout`'s head.
- **pnpm** for package management. Node ≥ 24.15.
- **GitHub Pages** target. Repo is a user site (`d13/d13.github.io`) — no base path.

## Repo layout

```
.
├─ astro.config.mjs        # site URL, static output, vite tweaks
├─ tsconfig.json           # extends astro/strict, retains experimentalDecorators
├─ .claude/skills/         # agent skills: modern-css, a11y-audit, a11y-flow-audit
├─ public/                 # passthrough assets (media, meta, favicon, manifest)
├─ src/
│  ├─ data/
│  │  ├─ home.ts                # landing workflow steps + preview themes
│  │  ├─ site.ts                # chrome/contact/identity metadata + build stamp
│  │  └─ work.ts                # case-study index — ORPHANED (no longer imported)
│  ├─ layouts/
│  │  └─ BaseLayout.astro       # html + head (meta/OG/fonts/theme scripts) + chrome + slot
│  ├─ assets/home/         # full-quality landing page images, resized by astro:assets
│  ├─ components/          # SiteHeader (nav + <d-modes-menu>), SiteFooter, SkipLinks, PageMeta, VisitorCount
│  │  └─ home/                  # HomeHeader (also /404), WorkSection, BrandMark
│  ├─ pages/
│  │  ├─ index.astro            # / — landing: every section's copy, as plain HTML
│  │  ├─ story.astro            # /story — long-form story with chapter TOC
│  │  ├─ projects/web-component-ai-tools.astro # extension landing page
│  │  └─ 404.astro              # /404 — error page, with the landing header
│  ├─ scripts/             # client-side TS
│  │  ├─ main.ts                # entry for /story — shared styles + <d-modes-menu>
│  │  ├─ home.ts                # entry for / — header colors + landing elements
│  │  ├─ error.ts               # entry for /404 — also registers <d-error-image>
│  │  ├─ project.ts             # entry for /projects/* — header colors, copy buttons, <d-logo-reveal>
│  │  ├─ components/heros/      # <d-error-image> (Lit)
│  │  ├─ components/landing/    # brackets, header, theme picker, workflow steps, wipe
│  │  ├─ components/icons/      # <d-icon-library> (Lit) — currently unused by pages
│  │  ├─ components/modes-menu.ts # <d-modes-menu> — scheme/accent popover
│  │  ├─ styles/shared.css.ts   # Lit-css shared sheets adopted globally
│  │  ├─ system/                # Disposable / events / function / lit-to-stylesheet utils
│  │  └─ utils/hero-watcher.ts  # ORPHANED — not referenced by any entry
│  └─ styles/              # one file per cascade-layer concern — see docs/styling.md
│     ├─ 1-layers.css           # @layer props, base, patterns, utilities, overrides
│     ├─ 2-props-*.css          # color + sizing tokens
│     ├─ 3-props-*.css          # fonts, spacing, elevation, motion tokens
│     ├─ 4-base.css             # normalize + base content styles
│     ├─ 5-patterns.css         # patterns.{content,controls,nav,parts,layout}
│     ├─ 6-utilities.css        # generic helpers
│     └─ 7-overrides.css        # reduced-motion guard (top-level, unlayered)
└─ .work/
   ├─ astro-port/         # original migration brief, plan, review, persona-review
   └─ design-2026/        # redesign HTML mocks (mock-site/) + screenshots (screens/)
```

## Commands

| Task                       | Command                                                |
| -------------------------- | ------------------------------------------------------ |
| Local dev                  | `pnpm dev` (Astro dev server on http://localhost:4321) |
| Type-check + Astro check   | `pnpm check`                                           |
| Production build           | `pnpm build` → `dist/`                                 |
| Preview built output       | `pnpm preview`                                         |
| Lint (JS/TS)               | `pnpm lint`                                            |
| Lint (CSS, incl. astro/ts) | `pnpm lint:css` / `pnpm lint:css:fix`                  |
| Format                     | `pnpm format`                                          |
| Custom elements manifest   | `pnpm cem` / `pnpm cem:watch` → `custom-elements.json` |

## VS Code Run & Debug

`.vscode/launch.json` ships two configs:

- **Launch site (dev)** — runs `pnpm dev` in a node-terminal.
- **Attach to Chrome** — attaches to a running Chrome on port 9222 for client-side debugging.
- **Launch site + Chrome** — compound: starts dev, then attaches Chrome.

To use the compound config, start Chrome with `--remote-debugging-port=9222` or use the "Open Link" command inside VS Code after dev is running.

## Conventions

- **Tokens only.** Components consume CSS custom properties from the `props.*` layers (`2-props-*.css`, `3-props-*.css`). Do not hard-code colours, type sizes, or spacing.
- **Pattern layers.** New patterns go in `5-patterns.css` under an existing sublayer — `patterns.content`, `patterns.controls`, `patterns.nav`, `patterns.parts`, or `patterns.layout`. Layer ordering is declared once in `1-layers.css`: `props` → `base` → `patterns` → `utilities` → `overrides`.
- **Per-page script entries.** Each page imports exactly one entry from `src/scripts/` via an inline `<script>` (`home.ts` on `/`, `main.ts` on `/story`, `error.ts` on `/404`, `project.ts` on `/projects/web-component-ai-tools`). Entries adopt shared styles first, then lazy-register only the custom elements that page needs. `home.ts` imports `<d-brackets>` and `project.ts` imports `<d-logo-reveal>` directly, because the first screen depends on them.
- **Web components.** New components use Lit. Native registration via `customElements.define` (or `@customElement`). Lazy-imported from the page's script entry so HTML renders before the upgrade.
- **Theme modes.** `<html data-scheme="auto|light|dark" data-accent="mix|blue|red">`. `<d-modes-menu>` (in `SiteHeader` and `HomeHeader`) persists choices to `localStorage` (`d13:scheme`, `d13:accent`); an inline script in `BaseLayout`'s head re-applies them before paint. The landing page starts dark (`mode="dark"`) until a visitor chooses. Its `base` and `inverse` sections follow the scheme; the theme, black, red and blue ones don't.
- **Routing.** File-based. `/` is the primary surface; in-page nav uses section anchors (`#language` for Work, `#story` for About, `#connect`).
- **Visitor counts.** `VisitorCount.astro` loads GoatCounter in both layouts, on the live hostname only, so dev and preview send nothing. Name a counted link or button with `countClick()` from `src/data/clicks.ts`, and start the name with its page.
- **Locked copy.** All landing page text in `index.astro` and `src/data/home.ts` is approved word for word. Treat as data, not copy.
- **Accessibility.** Skip-links at the top of every page. Custom elements declare `aria-hidden` where they are decorative. The landing page must stay complete with reduced motion and without JavaScript.
- **Agent skills.** Use `modern-css` for any CSS change, `a11y-audit` for one component or folder, and `a11y-flow-audit` for a whole page. The audits write to `.work/audits/`, which is git-ignored. Each skill has a `REFRESH.md` for its browser-support or spec data.
- **Comments**: write none by default. Never describe this repo's code in a comment, and delete such comments in the code you change. An added comment is one short line (two at most) and carries one of four tags: `HACK:` (don't copy this), `KEEP:` (don't simplify this — state the constraint), `SEE:` (a fact from outside the repo, with its source) or `TODO:` (a gap outside the task). Never rely on a comment to learn what code does — read the code.

## Common gotchas

- **Lit + Vite + decorators.** If TypeScript complains about field initialisers, confirm `useDefineForClassFields: false` in `tsconfig.json`. Astro's default tsconfig overrides this in strict mode; we override the override.
- **Custom element FOUC.** Use `:not(:defined) { opacity: 0; }` (already in `4-base.css`) to hide pre-upgrade markup. Elements that wrap real copy, like `<d-theme-picker>` and `<d-workflow-steps>`, are exempt there so the copy shows without JavaScript.
- **Font FOUT gate.** `<html data-fonts="loading">` flips to `"ready"` via an inline head script once `document.fonts.ready` resolves (1.2s timeout fallback). Entrance animations key off this attribute — don't remove the script or animations never run.
- **Theme flash.** The inline localStorage hydration script must stay in `<head>` so persisted scheme/accent apply before first paint.
- **Type-only imports.** When importing types alongside values from `lit` or local modules, mark them with `import type` or `import { type X, ... }`. The Vite build will warn otherwise.
- **GitHub Pages root.** This is a user site, so `site` is `https://d13.github.io` and the root is `/`. Don't add a base path.
- **Landing anchors.** While the brackets are staged, sections are sticky, so native anchor jumps land in the wrong place. `<d-brackets>` handles in-page links and arrival hashes.

## Worktree / branch model

The repo uses git worktrees:

- `main` — the live site. A push here publishes it. When Keith asks for a trivial change, land it without a PR: run the checks, rebase onto `origin/main` and push as a fast-forward. For anything larger, branch, open a PR and leave merging to Keith.
- `feature/11ty` — read-only reference to the deprecated 11ty implementation.
- `feature/astro`, `feature/case-study-page` — merged into `main`; don't start new work from them.

## Where to find things

- What the site should look and sound like: `DESIGN.md`. Read it before changing anything a visitor sees.
- How the tokens, layers and landing page staging work: `docs/styling.md`
- Astro-port brief / plan / review / persona audit: `.work/astro-port/`
- Landing page brief + prototype: `.work/website-handoff/` in the `feature/astro` worktree
- Previous redesign's reference mocks (static HTML comps the current pages were built from): `.work/design-2026/mock-site/`
- Redesign screenshots: `.work/design-2026/screens/`
- Smoke screenshots from the original port: `.work/astro-port/screens/`
