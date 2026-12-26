<script lang="ts">
  import { showEstimates } from '../../config/pricing';
  import { formatPrice } from '../../lib/format';
  import CakePreview from './CakePreview.svelte';
  import { fromPrice, servings } from './estimate';
  import type { OrderState } from './state';
  import type { Translate } from './strings';

  let { order, t }: { order: OrderState; t: Translate } = $props();

  const range = $derived.by(() => {
    const { min, max } = servings(order.sizes, order.stack);
    return min === max ? String(min) : `${min}–${max}`;
  });
  const price = $derived(fromPrice(order.sizes, order.stack));
</script>

<div class="text-center">
  <CakePreview sizes={order.sizes} stack={order.stack} flavor={order.cakeFlavor} />
  <div aria-live="polite" data-summary class="mt-3">
    <p>{t('summary.servings', { range })}</p>
    <p class="text-taupe text-sm">{t('summary.servings-note')}</p>
    {#if showEstimates && price !== null}
      <p class="mt-3 font-semibold">
        {t('summary.estimate', { price: formatPrice(price).replace('.00', '') })}
      </p>
    {/if}
  </div>
</div>
