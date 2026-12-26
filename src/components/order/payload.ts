/** Builds the JSON sent to the webhook. Documented in README.md. */
import { packagePricing, showEstimates } from '../../config/pricing';
import { maxLength } from '../../config/order';
import { fromPrice, servings } from './estimate';
import { toE164 } from './phone';
import { sanitize } from './sanitize';
import type { OrderState } from './state';
import type { Translate } from './strings';

/** Label for a flavor, filling or frosting ID. */
export function choiceLabel(
  t: Translate,
  group: 'flavor' | 'filling' | 'frosting',
  id: string,
): string {
  if (id === 'no-preference') return t('form.no-preference');
  if (id === 'other') return t('form.other-flavor');
  if (group === 'flavor') {
    return t(`flavor-title.${id}`);
  }
  return t(`${group}.${id}`);
}

function labelsFor(s: OrderState, t: Translate): Record<string, string> {
  const labels: Record<string, string> = { orderType: t(`type.${s.orderType}`) };
  if (s.orderType === 'custom-cake') {
    labels.size = s.sizes.map((size) => t(`size.${size}`)).join(' + ');
    labels.stack = t(`stack.${s.stack}`);
    labels.cakeFlavor = choiceLabel(t, 'flavor', s.cakeFlavor);
    labels.filling = choiceLabel(t, 'filling', s.filling);
    labels.frosting = choiceLabel(t, 'frosting', s.frosting);
  }
  if (s.orderType === 'specialty') labels.specialty = t(`specialty.${s.specialty}.name`);
  if (s.orderType === 'mini-package') {
    labels.package = t(`package.${s.packageId}`);
    labels.items = s.miniItems.map((id) => t(`mini.${id}`)).join(', ');
  }
  if (s.orderType === 'chocolate-strawberries') {
    labels.varieties = s.varieties.map((id) => t(`strawberry.${id}`)).join(', ');
  }
  if (s.fulfillment) labels.fulfillment = t(`fulfillment.${s.fulfillment}`);
  return labels;
}

interface Context {
  language: 'en' | 'es';
  now: Date;
  pageUrl: string;
  photoCount: number;
  t: Translate;
}

export function buildPayload(s: OrderState, { language, now, pageUrl, photoCount, t }: Context) {
  const cake = s.orderType === 'custom-cake';
  const price = cake && showEstimates ? fromPrice(s.sizes, s.stack) : null;
  const note = sanitize(s.miniNote, maxLength.notes);

  return {
    formVersion: 1,
    submittedAt: now.toISOString(),
    language,
    orderType: s.orderType,
    customCake: cake
      ? {
          tiers: s.tiers,
          sizeInches: [...s.sizes],
          stack: s.stack,
          cakeFlavor: s.cakeFlavor,
          filling: s.filling,
          frosting: s.frosting,
        }
      : null,
    specialty: s.orderType === 'specialty' ? { item: s.specialty } : null,
    miniPackage:
      s.orderType === 'mini-package' && s.packageId
        ? {
            package: s.packageId,
            price: packagePricing[s.packageId].price,
            items: [...s.miniItems],
            ...(note && { note }),
          }
        : null,
    strawberries:
      s.orderType === 'chocolate-strawberries'
        ? { varieties: [...s.varieties], quantity: sanitize(s.quantity, maxLength.detail) }
        : null,
    estimate: price === null ? null : { fromPrice: price, currency: 'USD', isExamplePrice: true },
    servings: cake ? servings(s.sizes, s.stack) : null,
    event: {
      date: s.date,
      fulfillment: s.fulfillment,
      deliveryAddress: s.fulfillment === 'delivery' ? sanitize(s.address, maxLength.address) : '',
      eventType: sanitize(s.eventType, maxLength.detail),
      theme: sanitize(s.theme, maxLength.detail),
      colors: sanitize(s.colors, maxLength.detail),
    },
    customer: {
      fullName: sanitize(s.fullName, maxLength.name),
      phone: toE164(s.phone) ?? '',
      email: sanitize(s.email, maxLength.email),
    },
    depositAcknowledged: s.deposit,
    inspirationPhotoCount: photoCount,
    labels: labelsFor(s, t),
    pageUrl,
  };
}
export type Payload = ReturnType<typeof buildPayload>;
