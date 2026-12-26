# Framework-Specific Audit Notes

Load this reference before writing fixes. It covers what this site uses: Astro, Lit, and plain HTML with client scripts. It captures the high-frequency, easy-to-miss issues and is not exhaustive.

---

## Astro

### Common anti-patterns

- **Reading one file as the whole page.** Slots move content: `WorkSection` puts `picture` and `end` content in a set order whatever the source order is. Check the built HTML in `dist/` for real DOM order.
- **Conditional attributes.** `attr={cond ? '' : undefined}` drops the attribute; `attr={false}` can render `"false"` on `aria-*`. Check which one the state needs.
- **`<Image>` needs `alt`.** Use `alt=""` only when the picture adds nothing the text doesn't say.
- **Inline SVG** needs `aria-hidden="true"` when decorative, or a name when it isn't.

### This site's idioms

- `SkipLinks` and `<main id="main">` come from `BaseLayout`. `CaseStudyLayout` has its own skip link, header and `<main id="cs-main">`.
- `.o-sr-only` and `.o-sr-only-focusable` hide text visually. They live in `src/scripts/styles/shared.css.ts` and are adopted by script, so they do nothing without JavaScript.
- `<d-modes-menu>` uses the Popover API with `role="dialog"`. Escape and light dismiss are native.

---

## Lit (web components)

### Common anti-patterns

- **`connectedCallback` setting `role`** — if the component sets its own role in `connectedCallback`, consumers cannot override it. Flag as API issue.

- **Shadow DOM accessible-name inheritance** — `aria-labelledby` and `aria-describedby` DO NOT cross shadow DOM boundaries in older spec. With the accessibility tree improvements in recent browsers, this is partially fixed — verify with DevTools Accessibility panel rather than assuming.

- **Slotted content + internal roles** — if a component has `<slot>` for children AND sets `role="listbox"` on its internal container, the consumer's `<option>` elements slotted in still participate. Don't re-wrap slotted content in another element that loses their roles.

- **Form association** — for form-like web components (inputs, selects), implement ElementInternals or ensure the component actually participates in form submission. ARIA alone without form participation won't satisfy form accessibility.

### Styling boundary for Lit

- **Internal styles (`:host`)**: the component owns its a11y — focus outline, hover states, state indicators.
- **`::part(X)`**: exposed parts consumers can style. Focus outline on parts is the consumer's responsibility AND the component's responsibility — provide a default.
- **`::slotted(...)`**: consumer content. Don't silently restyle slotted content's focus or interactivity.

### Common Lit idioms to recognize

- `@property()` / `@state()` decorators — tracked state that updates rendering.
- `willUpdate` / `updated` lifecycle — where ARIA attributes should be synced with state.
- `LitElement` with no explicit `role` — fine if the component is non-interactive and composes children; flag if it's interactive.

---

### This site's elements

- `<d-brackets>` is decorative and sets `aria-hidden` on itself, but it also moves the page: it handles in-page links, arrival at a hash, and focus entering a covered section. Audit those as behavior, not markup.
- `<d-theme-picker>` and `<d-workflow-steps>` wrap real buttons in light DOM and keep `aria-pressed` in step with the selection. Verify it for every way the selection can change, including swiping.
- ESLint runs `eslint-plugin-lit` and `eslint-plugin-wc`. Neither checks accessibility.

---

## Vanilla HTML / JS

### Common anti-patterns

- **`<a href="#">` with `onclick`** — should be `<button>`. Links go somewhere; buttons do things.
- **`<div contenteditable>`** without explicit `role="textbox"` and `aria-multiline`.
- **`onclick="..."` inline** — same semantic issue as framework cases.
- **Custom controls built with `<div>` + JavaScript** — needs full ARIA pattern per `aria-patterns.md`.

### Legacy-content audits

For HTML content that predates modern frameworks, check:

- `alt` on every `<img>` (empty `alt=""` for decorative is correct)
- `<table>` with `<thead>` / `<th>` for tabular data
- Form fields associated with `<label for="id">`
- Heading hierarchy not skipped
- `tabindex` values — positive values are an anti-pattern
