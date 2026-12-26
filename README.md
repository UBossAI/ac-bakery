# A.C Bakery & Sweets website

Static Astro site: English at `/`, Spanish at `/es/`.

## Run

Needs Node 26 (see `.nvmrc`).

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
