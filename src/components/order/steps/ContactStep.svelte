<script lang="ts">
  import { maxLength, minLeadTimeDays } from '../../../config/order';
  import { paymentTerms } from '../../../config/menu';
  import { formatPrice } from '../../../lib/format';
  import TextField from '../TextField.svelte';
  import type { Payload } from '../payload';
  import { formatPhone } from '../phone';
  import type { OrderState } from '../state';
  import type { Translate } from '../strings';

  let {
    order = $bindable(),
    t,
    errorText,
    review,
  }: {
    order: OrderState;
    t: Translate;
    errorText: (field: keyof OrderState) => string;
    /** The payload about to be sent; missing before the page is interactive. */
    review: Payload | null;
  } = $props();

  const rows = $derived.by(() => {
    if (!review) return [];
    const { labels, event, servings, estimate, miniPackage, strawberries } = review;
    const { orderType, fulfillment, ...choices } = labels;
    // Filling and frosting can both read "No preference", so the flavor rows are labelled.
    const named: Record<string, string> = {
      cakeFlavor: t('form.cake-flavor'),
      filling: t('form.filling'),
      frosting: t('form.frosting'),
    };
    const list = [
      orderType,
      ...Object.entries(choices).map(([key, value]) =>
        named[key] ? `${named[key]}: ${value}` : value,
      ),
    ];
    if (miniPackage) list.push(formatPrice(miniPackage.price));
    if (strawberries) list.push(strawberries.quantity);
    if (servings) {
      const { min, max } = servings;
      list.push(t('summary.servings', { range: min === max ? min : `${min}–${max}` }));
    }
    if (estimate) {
      list.push(t('summary.estimate', { price: `$${estimate.fromPrice}` }));
    } else if (!miniPackage) {
      list.push(t('summary.price-later'));
    }
    list.push(
      [event.date, fulfillment, event.deliveryAddress].filter(Boolean).join(' · '),
      [event.eventType, event.theme, event.colors].filter(Boolean).join(' · '),
      t('photos.count', { count: review.inspirationPhotoCount }),
    );
    return list.filter(Boolean) as string[];
  });

  function phoneInput(input: HTMLInputElement) {
    // Reformat only while typing at the end, so editing the middle does not move the cursor.
    if (input.selectionStart === input.value.length) order.phone = formatPhone(input.value);
  }
</script>

<div class="space-y-6" data-lead-days={minLeadTimeDays}>
  <h3 class="label text-base">{t('order.customer')}</h3>
  <TextField
    label={t('order.customer.full-name')}
    name="fullName"
    autocomplete="name"
    required
    maxlength={maxLength.name}
    error={errorText('fullName')}
    bind:value={order.fullName}
  />
  <TextField
    label={t('order.customer.phone')}
    name="phone"
    type="tel"
    inputmode="tel"
    autocomplete="tel"
    required
    maxlength={maxLength.phone}
    error={errorText('phone')}
    oninput={(event) => phoneInput(event.currentTarget)}
    bind:value={order.phone}
  />
  <TextField
    label={t('order.customer.email')}
    name="email"
    type="email"
    autocomplete="email"
    required
    maxlength={maxLength.email}
    error={errorText('email')}
    bind:value={order.email}
  />

  {#if rows.length}
    <div>
      <h3 class="label mb-3 text-base">{t('review.heading')}</h3>
      <ul data-review class="border-hairline divide-hairline divide-y border-y">
        {#each rows as row, i (i)}<li class="py-2">{row}</li>{/each}
      </ul>
    </div>
  {/if}

  <div>
    <h3 class="label mb-3 text-base">{t('order.payment')}</h3>
    <ul class="list-disc space-y-2 pl-5">
      {#each paymentTerms as id (id)}<li>{t(`order.payment.${id}`)}</li>{/each}
    </ul>
    <label class="mt-4 flex min-h-11 cursor-pointer items-start gap-3 py-2">
      <input
        type="checkbox"
        name="deposit"
        required
        class="accent-cocoa mt-1 size-6 shrink-0"
        aria-invalid={errorText('deposit') ? 'true' : undefined}
        aria-describedby={errorText('deposit') ? 'deposit-error' : undefined}
        bind:checked={order.deposit}
      />
      <span>{t('form.deposit-ack')}</span>
    </label>
    {#if errorText('deposit')}<p id="deposit-error" class="error">{errorText('deposit')}</p>{/if}
  </div>
</div>
