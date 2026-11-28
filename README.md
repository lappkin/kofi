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

- **Navigation: Vertical / Horizontal** — switches layouts without resetting page or calculator state. Stored in `localStorage`.
- **Prototype scenario** — empty advances, exhausted limit, calculator loading, calculation failure.

The calculator maximum uses an illustrative demo formula in `src/lib/financialCalculations.ts`.
