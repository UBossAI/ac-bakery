# A.C Bakery & Sweets website

One-page EN/ES site that digitizes the owner's Canva menu and order form. Sales preview.
Full spec: `ac-bakery-website-claude-prompt.md` (kept local, not committed).

## Working rules

- Use the latest stable version of every runtime, Action and package, pinned exactly; list them in
  the PR. Node 26 is the floor.
- One PR per milestone, then stop until Robert says it is merged.
- GitHub issue first; branch `feature/<linear-ticket-id>` from `main`. Never push to `main`, never merge.
- Conventional commit messages.
- PR description: What this PR does / What to look at / How to test it / Done when / TODOs.
- Screenshots on every PR: 1280x800 and 390x844, EN and ES.
- Before opening a PR: `npm run lint`, `format:check`, `check`, `test`, `build`, `test:e2e`.
- Sections in `src/components/sections/`, shared pieces in `src/components/ui/`. Svelte only for
  the flavor panel and order form. Facts and menu in `src/config/`, copy in `src/i18n/`.
- Do not invent facts. Unknowns are `TODO` in config and listed in the PR.

## Locked content rules

- Business name only in `src/config/business.ts`. Signature: Angelic Creations Pastry.
- Her copy stays exactly as written; only the typos COSTUMER, DESERT and CARRO are fixed.
- No phone, email, address or town until confirmed. Instagram is confirmed: @angeliic.pastry.
- Never: "affordable", "cheap", "budget-friendly", emoji, clip-art, gradients.
- Photos are placeholders, flagged in `src/config/photos.ts`, never captioned as her work.

## Milestones

1. [x] Foundation and digitized Canva sections (EN/ES): merged
2. [x] Flavor panel, guided order form, n8n POST: merged
3. [ ] SEO, structured data, preview protection, quality gates, Vercel steps: in review
