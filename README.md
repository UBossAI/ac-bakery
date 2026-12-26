# A.C Bakery & Sweets website

Static Astro site: English at `/`, Spanish at `/es/`.

## Run

Needs Node 26 (see `.nvmrc`).

    npm ci
    npm run dev          # http://localhost:4321

## Test

    npm run lint && npm run format:check && npm run check && npm test
    npm run build && npm run check:secrets
    npx playwright install chromium   # first time only
    npm run test:e2e                  # includes the axe accessibility gate
    npm run lighthouse                # needs Chrome

`test:e2e` makes its own preview build in `dist-e2e/` with its own settings, whatever your shell has set.
`lighthouse` makes a production-mode build into `dist/`, so run `npm run build` again afterwards.
If a dev server holds port 4321, set `E2E_PORT=4399`.

Lighthouse budgets (mobile): performance 90, accessibility 95, best practices 95, SEO 90.

CI also runs the gitleaks CLI over the whole history. Before making the repo public, run
`gitleaks git --redact`, `git log --stat` and `git ls-files` and read the results.

For screenshots, keep `npm run preview -- --host 127.0.0.1` running, then `npm run screenshots`.

## Files for language models

`/llms.txt` follows llmstxt.org v2.1 and links to `/index.md` and `/es/index.md`, markdown versions of
the two pages built from the same config and copy. Cake estimate prices are left out of them.

## Environment variables

| Name                         | Purpose                                                                        |
| ---------------------------- | ------------------------------------------------------------------------------ |
| `PUBLIC_SITE_URL`            | Full origin, used for canonical, hreflang, social tags, sitemap and llms.txt   |
| `PUBLIC_SITE_ENV`            | Only `production` opens the site to search engines. Anything else is a preview |
| `PUBLIC_TURNSTILE_SITE_KEY`  | Cloudflare Turnstile site key. Empty means no security check                   |
| `PUBLIC_ORDER_ENDPOINT`      | n8n webhook for the order form. Empty means stub mode                          |
| `PUBLIC_MONITORING_ENDPOINT` | Optional. Empty sends nothing                                                  |

All are read at build time, so redeploy after changing one.

## Security check (Cloudflare Turnstile)

With `PUBLIC_TURNSTILE_SITE_KEY` set, the last form step shows a Turnstile widget and the order is
sent with a `cf-turnstile-response` multipart field. The script loads only on that step. Without the
key there is no widget. Stub mode still depends only on `PUBLIC_ORDER_ENDPOINT`.

1. In Cloudflare: **Turnstile, Add widget**, add the site's hostname (`acbakery.uboss.ai`, and
   `localhost` if you want it locally), mode **Managed**.
2. Put the **site key** in `PUBLIC_TURNSTILE_SITE_KEY` and redeploy.
3. Keep the **secret key** in n8n only. Never put it in this repo or in a `PUBLIC_` variable.

**The widget alone does not stop anyone.** The order webhook must check the token:

- POST `secret` and `response` (the field above) to
  `https://challenges.cloudflare.com/turnstile/v0/siteverify`.
- If `success` is not `true`, answer **403** and do not send the order. The form then shows the retry
  message. Send the CORS headers on the 403 too.
- A token lasts 5 minutes and works once.

If the script fails or takes more than 15 seconds, the customer sees a retry message.

The real site key is set only in Vercel. CI and Playwright use Cloudflare's public test keys,
`1x00000000000000000000AA` (always passes) and `2x00000000000000000000AB` (always fails), so the
browser tests need network access to `challenges.cloudflare.com`. To see the widget locally:

    PUBLIC_TURNSTILE_SITE_KEY=1x00000000000000000000AA npm run dev

## robots.txt

Every build lets link-preview bots (Facebook, Meta, X, Slack, LinkedIn, WhatsApp, Telegram, Discord)
read the page, so a shared link shows its card, and disallows every agent not named. Production also
allows Googlebot, OAI-SearchBot, PerplexityBot and Claude-SearchBot; other search engines, such as
Bing, stay out. Previews also carry `noindex, nofollow`. The lists are in `src/config/seo.ts`.

## Deploy a preview on Vercel

1. In Vercel: **Add New, Project**, then import `UBossAI/ac-bakery`. Keep the detected Astro
   settings. The Node version comes from `engines` in `package.json` (26).
2. Before the first deploy, add these under **Environment Variables**, for both Production and
   Preview: `PUBLIC_SITE_ENV` = `preview`, `PUBLIC_SITE_URL` = `https://acbakery.uboss.ai`.
   Leave `PUBLIC_ORDER_ENDPOINT` empty until the webhook exists.
3. Deploy. Then **Settings, Domains**: add `acbakery.uboss.ai` and create the DNS record Vercel
   shows for it.
4. Open the domain in a private window on your phone. It must load without a Vercel login. (The
   domain follows the `main` branch; other deployment URLs may ask for one.)
5. Check that `/robots.txt` ends with `User-agent: *` and `Disallow: /`, then send yourself the link and
   check that the preview card appears.

Keep `PUBLIC_SITE_ENV=preview` until she says yes. To go live, set it to `production` with the
final `PUBLIC_SITE_URL` and redeploy. The build fails if the URL is missing.

## TODO before going live

- [ ] Phone, email and town (`src/config/business.ts`)
- [ ] Domain, then `PUBLIC_SITE_URL`
- [ ] Cake prices (`src/config/pricing.ts`; `showEstimates: false` hides them)
- [ ] Servings and the triple stack multiplier (`src/config/servings.ts`)
- [ ] Order lead time (`src/config/order.ts`, now 3 days)
- [ ] Specialty sizes and strawberry box sizes
- [ ] Spanish review by the owner
- [ ] Real photos (`src/config/photos.ts`)
- [ ] n8n workflow and `PUBLIC_ORDER_ENDPOINT` (include `miniPackage.note`)
- [ ] Privacy policy and terms pages
- [ ] Owner's permission to list package prices in structured data (`src/config/seo.ts`)

## Languages

Copy is in `src/i18n/en.ts` and `es.ts`, with the same keys. The Spanish is a draft waiting for
the owner's review.

## Order form

`src/components/order/` holds the form: one file per step in `steps/`, with validation, estimate,
payload and photo resizing in plain TypeScript. Rules (lead time, photo limits) are in
`src/config/order.ts`; example cake prices are in `pricing.ts` (`showEstimates: false` hides them).

### Stub mode

With `PUBLIC_ORDER_ENDPOINT` unset, nothing is sent. The order and the photo names and sizes are
logged to the browser console, the success message shows, and a "form not connected" note appears.

### Connecting the n8n webhook

1. Set `PUBLIC_ORDER_ENDPOINT` to the webhook URL (in `.env` locally, or in the host's settings).
2. Rebuild. The value is baked in at build time and is visible to anyone viewing the page.
3. In the webhook node, allow the site's origin (CORS).

Without JavaScript the form posts its raw fields to the same URL, not the payload below.

### Payload

`POST`, `multipart/form-data`, with these parts:

- `payload`: JSON string, shape below
- `inspiration1`, `inspiration2`: optional JPEG files, at most 1600px and 1.5 MB each
- `company`: honeypot, empty (the site sends nothing when it is filled)

```json
{
  "formVersion": 1,
  "submittedAt": "2026-12-26T02:30:00.000Z",
  "language": "en",
  "orderType": "custom-cake",
  "customCake": {
    "tiers": 1,
    "sizeInches": [8],
    "stack": "double",
    "cakeFlavor": "red-velvet",
    "filling": "cream-cheese",
    "frosting": "cream-cheese"
  },
  "specialty": null,
  "miniPackage": null,
  "strawberries": null,
  "estimate": { "fromPrice": 95, "currency": "USD", "isExamplePrice": true },
  "servings": { "min": 20, "max": 24 },
  "event": {
    "date": "2027-01-16",
    "fulfillment": "delivery",
    "deliveryAddress": "123 Example St",
    "eventType": "Birthday",
    "theme": "Garden",
    "colors": "Sage and cream"
  },
  "customer": { "fullName": "Jane Doe", "phone": "+17815550123", "email": "jane@example.com" },
  "depositAcknowledged": true,
  "inspirationPhotoCount": 2,
  "labels": { "orderType": "Custom cake", "size": "8 Inches", "cakeFlavor": "Red Velvet Cake" },
  "pageUrl": "https://preview.example/"
}
```

- `orderType`: `custom-cake`, `specialty`, `mini-package` or `chocolate-strawberries`. Only the
  matching object is filled.
- `specialty`: `{ "item": "carlota" }`
- `miniPackage`: `{ "package": "medium", "price": 230, "items": ["tarts"], "note": "..." }`
  (`note` only when the customer wrote one)
- `strawberries`: `{ "varieties": ["chocolate", "pistachio"], "quantity": "2 boxes" }`
- `estimate` and `servings` are `null` for anything but a custom cake.
- `labels` holds what the customer saw, in their language.

## Monitoring

`src/lib/monitoring.ts` does nothing unless `PUBLIC_MONITORING_ENDPOINT` is set.

## Placeholders

- Every photo is a generated placeholder (`src/config/photos.ts`). To swap in a real one, add the
  file to `src/assets/photos/` and edit its entry.
- A specialty without a photo falls back to a typographic card (`PhotoSlot.astro`).
- Phone, email and town are empty in `src/config/business.ts` and render nothing.
- Cake prices and servings are examples to confirm with the owner.
