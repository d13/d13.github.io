# Styling reference

How the styles work. For what the site should look and sound like, see [`DESIGN.md`](../DESIGN.md).

## Tokens

| File                    | Holds                                                                                                                   |
| ----------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `2-props-color.css`     | `--color-raw-*` palette, then the tokens to use: accent, section, link, button. Light and dark values per `data-scheme` |
| `2-props-sizing.css`    | The `--size-*` scale and line widths                                                                                    |
| `3-props-fonts.css`     | Families, weights, widths, `--type-*` and `--type-landing-*`                                                            |
| `3-props-spacing.css`   | `--spacing-*` and the landing page's `--landing-*` frame                                                                |
| `3-props-elevation.css` | `--elevation-*`, the page-level z-index steps                                                                           |
| `3-props-motion.css`    | Durations, easings and press amounts                                                                                    |

- Acumin's width is set with `font-variation-settings`, because the Adobe Fonts kit declares `font-stretch: normal` and that clamps `font-stretch`.
- `--font-weight-on-dark-*` is for sections that stay dark in every scheme. `--font-weight-inverse-*` is for the inverse section.

## Scheme and accent

`<html data-scheme="auto|light|dark" data-accent="mix|blue|red">` drives both. `<d-modes-menu>` sets and stores them, and a script in the head re-applies them before first paint. The same two places keep `theme-color` in step.

## Layers

`1-layers.css` sets the order: `props`, `base`, `patterns`, `utilities`, `overrides`. Patterns have five sublayers: `content`, `controls`, `nav`, `parts`, `layout`. `7-overrides.css` sits outside the layers so its reduced-motion rule always wins. It can't reach into a shadow root, so motion inside a Lit element needs its own reduced-motion query.

`src/scripts/styles/shared.css.ts` holds the styles that Lit elements share. Each script entry adopts them before registering elements.

## Animating

Animate only `opacity`, transforms and paint properties such as color. Don't animate `width`, `height`, `top`, `left` or `margin`. Theme and content swaps are instant on purpose.

Put movement inside `prefers-reduced-motion: no-preference`, and leave color, border and underline changes outside it.

## Landing page staging

- `data-staged` on `.landing` turns on the fixed and sticky layout. An inline script in `index.astro` sets it before first paint. When a visitor arrives at a hash, or changes their motion setting, `<d-brackets>` sets it instead. With reduced motion or no JavaScript it is never set, and the page scrolls normally.
- Until `<d-brackets>` is defined, `ClosedBrackets.astro` draws the closed logo and CSS clips the headline and the work. The headline stays available to screen readers.
- If the brackets fail, take over 2 seconds, or focus or a hash link reaches the page first, the inline script swaps `data-staged` for `data-plain`. The page then stays plain for that visit, so a late script can't move it.
- `<d-brackets>` announces each phase with a `d-landing-phase` event. `landing/header.ts` uses that to color, clear or hide the header.
- `<d-theme-picker>` sets the section colors on `#language` and fires `d-landing-theme`, so the header follows. The theme colors are in `src/data/home.ts`.
- Workflow steps jump to their final layout and animate back from the old one with `translate` and `scale`.
- The talk cards always show whole. `.public-frame` is a size container that picks their layout from the section's aspect ratio.

## Workflow pictures

The pictures are GitLens 19.8 captures in Dark+. Each shows an 800×672 window, so text is the same size in every step: Land it is a 1600×1344 cut from a larger 2x capture, and the rest are 2400×2016 at 3x. They crop from the right and bottom. In portrait windows, `portraitCrop` in `home.ts` shifts the crop to keep the subject in view.
