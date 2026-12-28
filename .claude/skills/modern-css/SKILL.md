---
name: modern-css
description: Use when touching any CSS in this site — `src/styles/`, `<style>` blocks in `.astro` files, Lit `css` templates, design tokens — or when auditing or reviewing CSS. Skip only for work with no styles in it.
---

# Modern CSS

> **STOP.** Before any CSS edit, audit, or review, output the detection one-liner to the user:
>
> ```
> Target: {browser target}. Tokens: {explicit/implicit/none, with prefix if any}. Boundary: {shadow internals / light DOM / web-component consumer}.
> ```
>
> **This is non-negotiable.** It gives the user an interrupt point — they can correct miscalibration before the first edit corrupts output. Skipping the one-liner is the most common way this skill fails. Violating the letter of this rule violates the spirit of this skill; there are no exceptions for "simple edits," "quick fixes," or "I already know this project."
>
> **How to fill it in:** run the detection spine below (Step 1 browser target → Step 2 tokens → Step 3 boundary).
> **What to do next:** before the first CSS edit, (a) list one task per applicable reference (see routing table) and (b) `Read` each file to mark its task complete. Reading means the Read tool, not memory. A reference with no task is a reference that will not get read — this is how prior sessions of this skill have failed.

Write CSS that matches the project's real context — not generic 2018 CSS, not bleeding-edge features the target doesn't support, not raw values when the project has tokens.

## How to use this skill

1. Run the detection spine (below) once per styling context.
2. Report what was detected — the one-liner is mandatory.
3. For each situation in the routing table that applies, create a task "Read modern-css references/{leaf}.md — {one-line why}" and complete it by Read-ing the file. Do this before the first CSS edit. See "Enforcing reference loading" below.
4. Follow the load-bearing rules at all times.

## Detection spine

Run once per styling context (new file, new component, or context shift). Cache mentally for the session.

### Step 1 — Browser target

This site is public and has no browserslist, so the target is **Baseline "widely available"**.

- A newer feature is fine as progressive enhancement: the page must be complete and readable without it. Existing examples are scroll-driven animation behind `@supports` in the case study, and cross-document view transitions in `4-base.css`.
- If a browserslist or a support note is added to the repo later, that wins.

### Step 2 — Token system

The tokens are explicit. Read `DESIGN.md`, `docs/styling.md` and the `props.*` files before adding a value.

| Surface                     | Tokens                                                                                                                                                     |
| --------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Everything but case studies | `--color-*`, `--font-*`, `--type-*`, `--size-*`, `--spacing-*`, `--elevation-*`, `--motion-*`, in `src/styles/2-props-*.css` and `3-props-*.css`           |
| Landing page                | The above, plus `--color-section-*`, `--color-raw-mark-*`, `--type-landing-*` and `--landing-*`                                                            |
| Case studies                | `--cs-*` in `src/styles/case-study/case-study.css`, plus the `--vscode-*` theme values in `vscode-theme.css`. They do not load the site's own token files. |

- Two tiers: raw (`--color-raw-*`, `--size-*`) and semantic. Components use the semantic tier.
- Names are kebab-case with no prefix.
- Don't change a token's value unless the task is to change it. Adding a token needs a reason a reviewer would accept.

### Step 3 — Styling boundary

- Plain `.css` files, `.astro` files and light-DOM elements (`<d-modes-menu>`) → **light DOM**. Standard cascade, inside the layers.
- `static styles` in a Lit element → **shadow root internals**. Use `:host`; site tokens inherit in.
- Styling a `d-*` element from a page → **web component consumer**. Custom properties, `::part` and `::slotted` only.

### Report what was detected

Before writing CSS, output a one-liner:

> Target: {target}. Tokens: {tokens}. Boundary: {boundary}.

This is non-negotiable. It surfaces miscalibration before it corrupts output. The user can interrupt and correct.

### Ambiguity handling

| Dimension | Ambiguous →                                               |
| --------- | --------------------------------------------------------- |
| Target    | Baseline "widely available"                               |
| Tokens    | Name the closest token and say why it does or doesn't fit |
| Boundary  | Light DOM; ask if writing component code                  |

## Load-bearing rules (always apply)

- Never reach for `!important` or specificity escalation to fix a cascade problem. Use `@layer` or `:where()` instead. (→ `references/cascade.md`)
- Never invent CSS syntax. If unsure a property or value exists as specified, flag uncertainty rather than guessing. Verify via MDN or caniuse when tool access allows.
- Never depend on a feature above the browser target. Use one only as progressive enhancement (Step 1), and say so.
- Never hardcode values when explicit or implicit tokens exist. Match the token system that's already there; don't impose a new one.
- Match the query to what the layout depends on. Page sections that change with the window use media queries, and the main breakpoint is 800px. A part whose own width varies uses a container query, like `.public-frame` on the landing page. Preference and capability queries (`prefers-reduced-motion`, `hover`) are always media queries. (→ `references/responsive.md`)
- Never reach into shadow DOM from outside. Use `::part`, `::slotted`, or custom properties. (→ `references/selectors.md`)
- Never use `transform: translateZ(0)` or permanent `will-change` for layer promotion. Use `isolation: isolate` or `contain` instead. (→ `references/performance.md`)
- Never fix layering by escalating a raw z-index. Page-level layers use `--elevation-*`; otherwise use `isolation: isolate` on the trapping ancestor, or the top layer (`<dialog>.showModal()` / `[popover]`). Small raw ordinals (`1`/`2`/`3`) are fine inside an isolated part. (→ `references/performance.md`)
- Name custom properties by role, not appearance. `--color-accent-01`, not `--red`. The raw tier is the exception: it names what it is. In component code, prefer semantic tokens over raw ones. (→ `references/theming.md`)

## This site's rules (always apply)

- **Layers.** Order is `props`, `base`, `patterns`, `utilities`, `overrides`. New patterns go in `5-patterns.css`, in an existing sublayer. Case studies have their own `cs.*` layers. Nothing new goes outside a layer.
- **Class names** are BEM (`block__element--modifier`), checked by stylelint.
- **Reduced motion.** `7-overrides.css` collapses every transition and animation in the light DOM, but it can't reach into a shadow root, so motion inside a Lit element needs its own query. On the landing page, movement sits inside `prefers-reduced-motion: no-preference`, and color, border and underline changes stay outside it.
- **Durations and easings** come from the `--motion-*` tokens; see Motion in `DESIGN.md`, picked by what the motion is.
- **Focus.** Every control keeps a visible `:focus-visible` outline, and keyboard focus gets the hover effect too. Don't use `currentcolor` for an outline when the control's text color changes on hover or focus.
- **The landing page must be complete without JavaScript and with reduced motion.** `data-staged` turns on the sticky layout; check both with and without it. Don't add `scroll-padding` to the root.
- **Comments:** none by default. See `AGENTS.md` for the four allowed tags.

## Before you finish

1. `pnpm lint:css` and `pnpm check` report no errors, and `pnpm build` ends with `Complete!`. Prettier formats `.css`, `.ts` and `.md` here, not `.astro`.
2. Look at the result in a headless browser at the sizes in `TESTING.md`.
3. If you changed a design rule, update `DESIGN.md`. If you changed how something in `docs/styling.md` works, update that. Don't log changes in either.

## When to load which reference

Read the relevant reference file before writing CSS in these cases:

| Situation                                                                                                                                     | Read                        |
| --------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------- |
| About to write grid, flex, sizing, or positioning code                                                                                        | `references/layout.md`      |
| Adapting to viewport, container size, or user preferences (reduced motion, color scheme, contrast)                                            | `references/responsive.md`  |
| Hitting a z-index puzzle, optimizing rendering, handling offscreen content, or stacking-context issues                                        | `references/performance.md` |
| Fighting specificity, tempted by `!important`, organizing cascade order                                                                       | `references/cascade.md`     |
| Writing selectors, state-based styling, pseudo-classes, or styling inside/consuming a web component                                           | `references/selectors.md`   |
| Working with colors, theming, custom properties, dark mode, or authoring tokens                                                               | `references/theming.md`     |
| Animating elements, adding transitions, using scroll-driven effects, implementing view transitions, or positioning popovers / anchor-based UI | `references/animation.md`   |

If a task spans multiple situations (e.g., building a new component touches layout + theming), load all matching references.

## Enforcing reference loading

Two prior field tests of this skill (n=1, n=2) both read **zero** references. Prose that says "read the reference before writing CSS" gets skipped. A pending task is harder to skip because it stays visibly incomplete. Use the task-list tool if there is one; otherwise post the list in chat and check items off.

**Flow:**

1. Run detection spine → output the one-liner.
2. Scan the routing table. For each row that applies to the current task, create a task formatted:
   ```
   Read modern-css references/{leaf}.md — {one-line why it applies}
   ```
3. Before the first CSS Read or Edit against project code, work through the tasks: use the Read tool on each referenced file, then mark the corresponding task completed. You may read in parallel.
4. If, after Read-ing, a reference turns out not to apply, mark the task completed with a one-sentence note in chat explaining what you expected vs. what the file covered. Never silently skip.

**Rationalization check.** If you catch yourself thinking "I already know what that reference says" — create the task and Read anyway. Skills evolve; your memory is stale. The discipline exists because the skill's authors have seen agents (including this one) confidently skip references and ship miscalibrated output. Memory is not evidence.

**What "applies" means.** An audit that touches cascade, tokens, animations, and selectors creates _four_ tasks, not one. For audits specifically, assume `cascade.md`, `theming.md`, and the audit-relevant subset of `selectors.md`/`responsive.md`/`animation.md`/`performance.md` all apply unless you can name what makes them irrelevant.

## When auditing existing CSS

When reviewing a codebase rather than writing new CSS:

- **Weight recommendations to the deployment context.** This is a small, English-only personal site with one maintainer. Logical properties are still the house style, but a large migration needs a visible benefit. State the context-specific rationale, not generic best-practice justification.
- **Triage within findings.** Don't treat all instances as equal severity. A continuous spinner without `prefers-reduced-motion` is higher severity than a 150ms opacity fade. A hardcoded color in a themed component is higher severity than one in a syntax-highlighting block. Report the severity distribution, not just the count.
- **Recommend implementation strategy, not just the fix.** "Create a shared mixin" vs. "wrap individually" vs. "global reset" are different approaches with different tradeoffs. Name the strategy.
- **Classify hardcoded values before recommending token migration.** Three categories: (a) should _be_ a token (repeated semantic value), (b) should _derive from_ a token via `color-mix()` or relative color syntax (opacity/lightness variant), (c) intentionally absolute (shadows, syntax highlighting, one-off decorative). Only (a) and (b) need action.
- **Check for architectural gaps, not just lint-level issues.** In web component codebases: `::part()` exposure (too many? too few?), `:host` styling consistency, style duplication across components, animation performance (compositor-friendly `transform`/`opacity` vs. layout-triggering `width`/`height`/`top`/`left`), dead/unused CSS.
- **Prioritize across findings.** Rank by: (1) _Broken under real conditions_ — hardcoded values that fail on theme switch, animations that ignore reduced-motion, z-index bugs from misunderstood stacking contexts. These are bugs. (2) _Architectural debt that compounds_ — style duplication, inconsistent `:host` patterns, no `::part` exposure strategy. Gets worse with every new component. (3) _Modernization with measurable benefit_ — performance gains, fewer selectors, simpler state. Worth doing but not urgent. (4) _Modernization for code quality_ — cleaner shorthands, modern selectors replacing working old ones. Apply to new code, migrate opportunistically. Lead with tier 1, end with tier 4.
- **Specify migration scope for large findings.** For findings with 50+ instances: recommend _new-code-only_ unless the finding is severity tier 1 (broken under real conditions). For tier 1, recommend a focused migration. For tier 2-4, recommend a lint rule for new code + opportunistic migration when already touching the file. One person maintains this site; don't propose a migration they can't finish.
