# DESIGN.md

Design system orientation for `d13.github.io`.

## Token system

All visual decisions ladder up to tokens declared in the `props.*` layer files under `src/styles/` (`2-props-color.css`, `2-props-sizing.css`, `3-props-fonts.css`, `3-props-spacing.css`, `3-props-elevation.css`, `3-props-motion.css`). Do not modify token values without a deliberate review. Tokens include:

- **Colour** (`2-props-color.css`) — `--color-raw-*` (raw palette) → semantic aliases (`--color-*-foreground/-background`, link, card, dialog, static-accent). Accent pair `--color-accent-01/--color-accent-02` resolves per `data-accent` (`mix` = red+blue, `red`, `blue`). Light/dark values are declared per `data-scheme`, with `auto` deferring to `prefers-color-scheme`.
- **Type** (`3-props-fonts.css`) — `--font-family-base/-heading` (Acumin Variable via Adobe Fonts) and `--font-family-mono` (Config Mono). Weight tokens (`--font-weight-base/-bold/-bolder/-heading`) are lightened in the dark scheme to offset halation. `--font-width-heading/-base` drive Acumin's `wdth` axis via `font-variation-settings` (the kit's `@font-face` clamps `font-stretch`).
- **Sizing / spacing** (`2-props-sizing.css`, `3-props-spacing.css`) — raw size scale + spacing tokens.
- **Elevation** (`3-props-elevation.css`) — z-index / shadow tokens.
- **Landing** — section colors are `--color-section-*`, the logo's own colors are `--color-raw-mark-*`, type is `--type-landing-*` (sized from the window), and the frame is `--landing-*` in `3-props-spacing.css`.
- **Motion** (`3-props-motion.css`) — `--motion-duration-1`…`--motion-duration-4`; `--motion-ease-out`, `--motion-ease-in-out`, `--motion-ease-spring`.

The Adobe Fonts kit stylesheet (`use.typekit.net/dmv6mus.css`) is loaded via `<link>` in `BaseLayout`'s head — not `@import` — so the preload scanner finds it early.

Theme switching is intent-driven via `<html data-scheme="auto|light|dark" data-accent="mix|blue|red">`. `auto` honours `prefers-color-scheme`. `<d-modes-menu>` in the header sets both attributes and persists them to `localStorage` (`d13:scheme`, `d13:accent`); an inline head script in `BaseLayout` re-applies persisted values before first paint. On `/`, `--color-section-base-*` and `--color-section-inverse-*` swap with the scheme. The accent colors content: `<em>` in the story and contact headlines, link hovers and the fill of the Modes symbol (a sun or moon for the scheme on screen, so `auto` shows whichever applies; mix fills it half blue, half red). The logo and brackets are always blue and red, so the hero has no accent. Over the red and blue sections, the header's logo drops its colors: the blue strand turns white and the red strand turns a tint of the section. The Modes symbol keeps the accent there, in a brighter step where the plain one would disappear.

### Motion tokens

Pick a duration by what the motion _is_, not by how long it should be:

| Token                 | Value | Use for                                                                                     |
| --------------------- | ----- | ------------------------------------------------------------------------------------------- |
| `--motion-duration-1` | 120ms | Micro feedback — focus rings, hover colour/bg flips that should feel instant                |
| `--motion-duration-2` | 220ms | Small UI motion — arrow nudges, underline draws, card hover state                           |
| `--motion-duration-3` | 400ms | Reveals and state changes — scroll-driven entry, view transitions, custom-element FOUC fade |
| `--motion-duration-4` | 700ms | First-impression entrances — hero on initial paint only                                     |

Easing defaults:

- `--motion-ease-out` for anything entering the viewport or reacting to user input.
- `--motion-ease-in-out` for two-way state toggles (open/close, expand/collapse).
- `--motion-ease-spring` sparingly for moments that should feel playful (e.g. focus bounce).

Only transition compositor-friendly properties (`opacity`, `transform`, `translate`, `scale`, `color`, `background`, `border-color`, `box-shadow`, `text-decoration-thickness`). Avoid `width`/`height`/`top`/`left`/`margin` — they trigger layout. Skip transitions entirely when the change is instantaneous by design (theme swap, focus-trap entry, content swap).

Global guards already in place: `prefers-reduced-motion` is honoured via `7-overrides.css`, and `scroll-behavior: smooth` is gated on motion preference in `4-base.css`. New animations don't need their own reduced-motion wrappers — the global override collapses them.

## CSS architecture

One file per cascade-layer concern, imported in order by `BaseLayout`:

- `1-layers.css` declares the layer order: `props`, `base`, `patterns`, `utilities`, `overrides`.
- `2-props-*.css` / `3-props-*.css` — tokens only (see above).
- `4-base.css` — `base.normalize` (incl. the `:not(:defined)` FOUC guard) and `base.content`. Inline `<code>` takes its tint from the text color, so it works on every surface. Links inside a `.work` section take the section's text color, because the link blue can't be read on every band.
- `5-patterns.css` — all pattern classes, grouped into five sublayers:
  - `patterns.content` — eyebrows, rules, meta strips, prose parts
  - `patterns.controls` — buttons, links, contact actions, modes popover
  - `patterns.nav` — header/footer nav, inline nav, TOC, big CTA nav
  - `patterns.parts` — meta strips and eyebrow rules
  - `patterns.layout` — header/footer chrome, hero, story page, and the `LANDING ·` blocks
- `6-utilities.css` — generic helpers (e.g. `.u-solo`). Unlayered class names with a `u-` prefix.
- `7-overrides.css` — the `prefers-reduced-motion` guard. Deliberately top-level (not in a layer) so it wins everywhere.

Shared sheets also adopted from JS: `src/scripts/styles/shared.css.ts` defines Lit `css` modules (`base.normalize` link styles, `overrides.a11y` visually-hidden helpers `.o-sr-only` / `.o-sr-only-focusable`) that each script entry converts via `litToStyleSheet` and pushes onto `document.adoptedStyleSheets`.

## Page anatomy

`/` runs hero → six `.work` sections → `.scenic` story → `.connect`. Each `.work` section (`WorkSection.astro`) is one large picture that runs off its side and the bottom, plus one narrow column with the story at the top and the thing to do or remember at the bottom. The picture side alternates. At 800px and below everything stacks.

The bracket wipe happens exactly twice: hero into the work, and story into contact. `<d-brackets>` sets `data-staged` on `.landing`, which turns on the fixed and sticky layout. Without it (reduced motion, no JavaScript) the page is a normal scroll. `<d-brackets>` announces each phase with a `d-landing-phase` event, and `landing/header.ts` uses it to color, clear or hide the header.

The three talk cards in `#public` always show whole. A size container (`.public-frame`) picks the layout from the section's aspect ratio: three stacked below 7:6, one over two in between, one beside two above 12:5. The text column takes whatever width is left.

`<d-theme-picker>` previews a theme on hover and keeps it on click. It sets `--section-background` / `--section-foreground` on `#language`, wipes in that theme's capture, and fires `d-landing-theme` so the header follows. Theme colors live in `src/data/home.ts`.

The workflow pictures are GitLens 19.8 captures in Dark+ and crop from the right and bottom. Each shows an 800×672 window, so text is the same size in every step: Land it is a 1600×1344 cut from a larger 2x capture, and the rest are 2400×2016 at 3x. Land it uses a merge queue test repository, and the rest use the GitLens repository. In portrait windows, `portraitCrop` in `home.ts` shifts the crop to keep the subject in view.

Workflow steps jump to their final layout and animate back from the old one with `translate` and `scale`, so nothing animates row height or font size.

Links and buttons on `/` share a few rules. Focus from the keyboard gets the hover effect plus the outline. Buttons, steps and talk cards dip while pressed (`--motion-press`, `--motion-press-large`). Movement sits inside `prefers-reduced-motion: no-preference`, so with reduced motion colors, borders and underlines still change but nothing moves. A talk's card and title share a `data-talk` number and light up together. Hovering a workflow step half-fills its diamond, which fills completely once the step is picked. The small brackets that slide in around a word belong to the contact links only.

`/projects/web-component-ai-tools` reuses the landing page's header, section tones and links in full-width `.band` sections, with its own `PROJECT ·` patterns in `5-patterns.css`. Its hero figure is `<d-logo-reveal>`: the extension's logo opens, the sparkle becomes an agent's cursor, a tool call resolves, and the component name, details and caption stream in. With reduced motion or without JavaScript it shows the finished figure. Its set-up accordion is ruled like the page's other lists, with a plus that becomes a minus once open. Opening one item closes the others, and the page scrolls only if the clicked title would end up behind the header.

`/story` is the long-form story: a sticky chapter TOC (desktop), hero, and chaptered prose. `/404` (`.not-found`) uses the landing header and hero type, with `<d-error-image>` running from blue to red like the brackets.

## Component inventory

### Astro UI components (`src/components/*.astro`)

| Component    | Used on                       | Notes                                                                                                                                |
| ------------ | ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| `SkipLinks`  | every page (via `BaseLayout`) | a11y skip-to-content / skip-to-nav                                                                                                   |
| `SiteHeader` | `/story`                      | brand, nav (Work / About / Connect, linking to the landing sections), `<d-modes-menu>`                                               |
| `home/*`     | `/`, `/projects/*`, `/404`    | `HomeHeader` (replaces `SiteHeader` through the layout's `header` slot; `base="/"` off the landing page), `WorkSection`, `BrandMark` |
| `SiteFooter` | every page                    | big mark, nav columns, colophon, copyright                                                                                           |

The former `Hero`, `StoryTease`, `WorkTease`, `WorkCard`, and `Connect` components were removed in an earlier redesign.

### Layouts (`src/layouts/*.astro`)

- `CaseStudyLayout` — one-off case studies, with their own header and tokens.
- `BaseLayout` — everything else. html / head / chrome / slot. Props: `title`, `description`, `ogTitle`, `ogDescription`, `ogImage`, `ogImageAlt`, `noindex`, `bodyClass`, `mode` (initial `data-scheme`, until the visitor picks one), `isHome` (footer links as in-page anchors). The head carries the shared `PageMeta` tags (description, canonical, OG, icons), a light and a dark `theme-color` that follow the scheme, the Typekit `<link>`, and two inline scripts: theme-prefs hydration and the `data-fonts` FOUT gate.

### Web components (`src/scripts/components/`)

| Element              | Source                                           | Purpose                                                                            |
| -------------------- | ------------------------------------------------ | ---------------------------------------------------------------------------------- |
| `<d-brackets>`       | `landing/brackets.ts`                            | The hero and closing brackets, and the scroll staging around them.                 |
| `<d-theme-picker>`   | `landing/theme-picker.ts`                        | VS Code theme preview for the slotted buttons in `#language`.                      |
| `<d-workflow-steps>` | `landing/workflow-steps.ts`                      | Commit graph and selection for the slotted workflow steps.                         |
| `<d-error-image>`    | `heros/error-image.ts` (extends `heros/base.ts`) | Animated SVG for `/404`.                                                           |
| `<d-modes-menu>`     | `modes-menu.ts`                                  | Scheme/accent picker. Light-DOM Lit + native popover; persists to `localStorage`.  |
| `<d-logo-reveal>`    | `project/logo-reveal.ts`                         | Plays the project page's hero figure as an agent reply. Wraps real copy.           |
| `<d-icon-library>`   | `icons/icon-library.ts`                          | Named-icon renderer. **Currently unreferenced by any page** — kept for future use. |

Registration is split per page-entry: `main.ts` (`/story`) registers only `<d-modes-menu>`; `project.ts` registers `<d-modes-menu>` and `<d-logo-reveal>`; `home.ts` registers `<d-modes-menu>`, `<d-brackets>`, `<d-theme-picker>` and `<d-workflow-steps>`; `error.ts` adds `<d-error-image>`. `src/data/work.ts` and `src/scripts/utils/hero-watcher.ts` are orphaned modules from the previous design — nothing imports them.

## Accessibility conventions

- Every page starts with `SkipLinks` and a labelled `<main id="main">`.
- Decorative custom elements declare `aria-hidden="true"`; decorative `<img>`s use empty `alt`.
- `<d-modes-menu>` renders in light DOM, uses the popover API with `role="dialog"`, `aria-haspopup`, `aria-expanded`.
- Reduced motion is honoured globally via `7-overrides.css`; new animations need no per-case wrappers.
- Body class names (`page`, `page--story`) are for page-specific overrides, not accessibility decisions.

## Web component conventions

- **Lit** for any new component. Decorators (`@customElement`, `@property`, `@state`, `@query`) are fine — `experimentalDecorators` is on.
- **Native registration** via `customElements.define(...)` (or `@customElement('d-foo')`). No wrapping in `.astro`.
- **Lazy-load from the page's script entry** (`home.ts` / `main.ts` / `error.ts`) with a `setTimeout(() => void import(...))` so shared styles adopt before upgrade. Register only what the page uses.
- **Shared styles** via `lit/css` modules in `src/scripts/styles/`, adopted globally through `document.adoptedStyleSheets` in each entry.
- **Light DOM is allowed** when a component should inherit page patterns/tokens directly (see `<d-modes-menu>`'s `createRenderRoot`).
- **Element naming** is the `d-` prefix (D13).
- **No SSR.** Astro renders the custom element tag as unknown HTML; the client upgrades it.

## Future-state hooks

- **Work index.** A `work.html` mock exists in `.work/design-2026/mock-site/`. If a `/work` index returns, the orphaned `src/data/work.ts` is the starting data shape.
- **Per-opportunity landings** (`/for/<slug>`) remain possible: add `src/pages/for/<slug>.astro`, reuse `BaseLayout`, link from outside.
