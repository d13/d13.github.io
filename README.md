# d13.github.io

Personal site for Keith Daulton. Engineering-leader positioning, design-technologist work, independent practice at D13. A push to `main` publishes https://d13.github.io/.

## Stack

- Astro 6 (static output)
- Lit 3 (web components)
- TypeScript 5
- pnpm, Node ≥ 24.15
- GitHub Pages (user site — no base path)

## Run locally

```bash
pnpm install
pnpm dev          # http://localhost:4321
pnpm check        # astro check (type + a11y diagnostics)
pnpm build        # static output → dist/
pnpm preview      # serve dist/
```

## Documentation

- [`AGENTS.md`](AGENTS.md) — orientation for future agent runs (stack, layout, conventions, gotchas).
- [`DESIGN.md`](DESIGN.md) — design brief: what the site should look and sound like. Read before changing anything visible.
- [`docs/styling.md`](docs/styling.md) — how the tokens, layers and landing page staging work.
- [`TESTING.md`](TESTING.md) — verification approach and Playwright smoke.
- `.work/astro-port/` — the brief, plan, review, and persona audit for the Astro port.
