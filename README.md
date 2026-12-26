# A.C Bakery & Sweets website

Static Astro site: English at `/`, Spanish at `/es/`.

## Run

Needs Node 22.12 or newer.

    npm ci
    npm run dev          # http://localhost:4321

## Test

    npm run lint && npm run format:check && npm run check && npm test
    npm run build
    npx playwright install chromium   # first time only
    npm run test:e2e                  # runs against the built site

For screenshots, keep `npm run preview -- --host 127.0.0.1` running, then `npm run screenshots`.

## Languages

Copy is in `src/i18n/en.ts` and `es.ts`, with the same keys. The Spanish is a draft waiting for
the owner's review.

## Placeholders

- Every photo is a generated placeholder (`src/config/photos.ts`). To swap in a real one, add the
  file to `src/assets/photos/` and edit its entry.
- Cheesecake, chocoflan, carlota, mini desserts and strawberries show a typographic card until
  real photos exist.
- Contact details are empty in `src/config/business.ts` and render nothing.
- Cake prices and servings are examples to confirm with the owner.
