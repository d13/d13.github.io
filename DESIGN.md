---
name: Keith Daulton
description: Personal site of an engineering leader. Bold type, flat color, real work, and very little decoration.
---

# Design Brief

Read this before changing anything a visitor sees: a section, a component, a picture, or a sentence. It says what to aim for and where the real values live. It does not repeat them.

## Overview

The site has one job: show what Keith has done, clearly enough that a stranger gets it on the first pass. The work and the words carry the page. The design makes them easy to take in, and then stays out of the way.

The character is **bold and quiet**. Bold is the big condensed headings, whole sections of flat color, and pictures that run off the edge. Quiet is everything else: plain text, thin lines, small arrows. The failure to avoid is decoration, meaning anything added to look designed.

Looking good is the minimum bar. A change that passes every check and looks off is not finished. After any visual change, look at it full size, next to the sections around it, on desktop and phone, in light and dark. Fix what looks off before showing it.

When something needs a design, in order:

1. **The page already has a pattern for it:** use it.
2. **No pattern:** start from the quietest thing on the page that is close, and change as little as you can.
3. **It still needs something new:** ask first.

**The rebuilt pages are the reference.** `/story` still has the previous design (boxed header, info strip, numbered labels). Don't copy from it.

### Where are you working?

| Where                                    | Color, type and spacing come from                       | Rules                                                                                            |
| ---------------------------------------- | ------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| Landing page (`/`)                       | Site tokens, plus the section, mark and landing tokens  | Every section below applies. The text is approved word for word: don't change it without asking. |
| Project pages (`/projects/*`) and `/404` | The same tokens as the landing page                     | Every section below applies. Reuse the landing header, section colors, buttons and links.        |
| Case studies (`/case-studies/*`)         | `--cs-*`, `--gl-*` and `--vscode-*` in their own styles | They look like the product they describe. Only Voice, Pictures and the Do's and Don'ts apply.    |
| `/story`                                 | Site tokens                                             | An unlinked draft in the old design. Keep it working; don't extend it.                           |

## Color

- Pick by role: `--color-section-*` for a section's background and text, `--color-accent-*` for the accent. Component styles use these, not a hex or the raw palette. The logo's own colors (`--color-raw-mark-*`) are the exception, for the logo and brackets only.
- Color comes in whole sections. A section is one flat color, edge to edge: base, inverse, black, red or blue. Neighbors differ, and red and blue are used once each per page at most.
- Base and inverse sections follow the visitor's light or dark choice. Black, red and blue ones never change.
- **The accent belongs in the content:** an emphasized phrase in a headline, or a link on hover. It isn't for bars, badges or icons added to carry it. Visitors can choose blue, red or a mix, so check all three.
- The logo and the brackets are always blue and red, whatever the accent is.
- On red and blue sections, the header logo and theme symbol change color to stay visible. The symbol must still show the accent.

## Typography

- Acumin does everything. Headings are condensed, heavy and uppercase; text is wider and light. Config Mono is for code only. Don't add a font.
- Write headings in sentence case and let the styles capitalize them.
- Big type is sized from the window (`--type-landing-*`), so a section fits on one screen. Use those tokens before writing a new `clamp()`.
- Weights come from tokens because light text on dark looks heavier than it is. Never hard-code one.

## Layout

- A landing section is one large picture that runs off its side and the bottom, plus one narrow column: the story at the top, the thing to do or remember at the bottom. The picture's side alternates.
- Each section fits one screen on a desktop. At 800px and below, everything stacks. Text may grow past the screen; it is never cut off.
- Content that explains goes with the text. Actions sit together at the bottom with the line that describes them.
- Lists share one style: a heavy line on top, thin lines between rows, no line at the end, no boxes.
- Align to what is already there. A number, label or icon that sits a few pixels in from the text above it looks like a mistake.

## Depth & Shape

- Flat. Sections are separated by color, and rows by lines. The only shadow is under the theme menu, because it floats.
- Corners are square or barely rounded. No pills, cards or gradients.

## Brackets

- The two brackets are the logo opened up. They frame the hero and the contact section and wipe between sections exactly twice: hero into the work, and story into contact. Don't add a third.
- The small brackets that slide in around a word belong to the contact links only.
- The diamonds belong to the workflow steps, where they are commits on a graph. They aren't a general-purpose icon.
- Away from the site, such as in a link preview, nobody knows the logo. Lead with the name and the headline.

## Motion

- Motion explains a change: something opened, arrived or was picked. Nothing loops or moves just to attract attention.
- Pick a duration by what the motion is: `--motion-duration-1` for instant feedback, `2` for small movement, `3` for reveals, `4` for the first entrance only. Ease out for things arriving or responding, ease in-out for things that open and close.
- The page never moves under the visitor. Opening something leaves what is above it in place, and the page scrolls only to stop the thing they chose from being hidden.
- With reduced motion, nothing moves, but color, borders and underlines still change. The page is complete without motion and without JavaScript.

## Pictures

- Show the real product doing the real thing the text describes. Never mock up or invent an interface.
- Crop until the point is readable at the size it is shown. A whole window shrunk to fit says nothing.
- Capture at two or three times the displayed size, and keep text the same size across a set.
- Alt text says what the picture shows, not that it is a screenshot.

## Voice

- Plain and direct. Keith's own story is in the first person. Say what happened and who did it. Name the people Keith worked with.
- Numbers are specific and true. If one can't be backed up, leave it out.
- No sales words and no emoji.
- A link or button says where it goes or what it does: "See how it works", not "Learn more".

## Components

- **Buttons** (`.get__link`) are for the next step. One filled button per group, always blue, for the step most visitors need; the rest are outlined, and smaller (`.get__link--small`) when they matter less.
- **Text links** are for asides in running text. If a link is the point of the section, make it a button. They take the color of the text around them and are always underlined in running text.
- **Links to other sites** open in a new tab. Links within the site stay in the same tab, so the page transition plays.
- **Arrows:** up and to the right leaves the site; straight right stays on it.
- **Accordions** are for alternatives, where a visitor needs only one. They look like the page's other lists, with a small plus that becomes a minus. Opening one closes the others, so each must make sense alone.
- **The theme control** shows a sun or a moon in the accent color, with its name in a tooltip.
- Everything works from the keyboard. Focus gets the same effect as hover, plus a visible outline. Targets are 44px where there is room (`--landing-target`).

## Do's and Don'ts

- Do look at the finished page full size before calling it done.
- Do reuse a pattern before adding one, and ask before adding a token.
- Do check light, dark, all three accents, and a phone.
- Don't add an icon, badge, border or color to make something look designed.
- Don't answer "this looks wrong" by adding. Look for what to take away.
- Don't change approved text to make a layout fit.
- Don't link the GitLens case study from the landing page.
- Don't hard-code a value that has a token.

Values live in `src/styles/2-props-*.css` and `3-props-*.css`. How they work, and how the landing page is staged, is explained in `docs/styling.md`.
