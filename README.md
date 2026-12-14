# Ko-Fi Credo prototype

Interactive desktop UX prototype of **Ко-Фи Кредо** — advances against future streaming revenue.

This is an interactive prototype, not a production financial service. Amounts, limits, and the calculator formula are demonstration data and are not a real Ko-Fi Credo product rule.

Live prototype: https://lappkin.github.io/kofi/

## Run locally

```bash
npm install
npm run dev
```

Then open the URL printed by Vite (usually `http://localhost:5173`).

## Production build

```bash
npm run build
```

The production build uses the base path `/kofi/` so assets load on GitHub Pages. Output is written to `dist/`.

## Scripts

- `npm run dev` — development server
- `npm run typecheck` — TypeScript
- `npm run build` — production build
- `npm test` — calculator unit tests

## Prototype controls

- **Prototype scenario** — empty advances, exhausted limit, needs-docs/bank, docs layouts, profile empty.
- **In-flow error demos** — login `server@error.test`; register `ServerErr1` / `#/register-invalid`; calc empty/min/max + amount `111111`; docs bad format; bank BIK/`…0000`/`…9999`/`…1111`.

The calculator maximum uses an illustrative demo formula in `src/lib/financialCalculations.ts`.
