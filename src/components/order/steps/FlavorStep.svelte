<script lang="ts">
  import { fillings, frostings } from '../../../config/menu';
  import ChoiceGroup from '../ChoiceGroup.svelte';
  import { choiceLabel } from '../payload';
  import { flavorChoices, type OrderState } from '../state';
  import type { Translate } from '../strings';

  let {
    order = $bindable(),
    t,
    error,
  }: { order: OrderState; t: Translate; error: string } = $props();

  const options = (group: 'flavor' | 'filling' | 'frosting', ids: readonly string[]) =>
    ids.map((value) => ({ value, label: choiceLabel(t, group, value) }));
</script>

<div class="space-y-6">
  <ChoiceGroup
    legend={t('form.cake-flavor')}
    name="cakeFlavor"
    options={options('flavor', flavorChoices)}
    selected={order.cakeFlavor}
    onselect={(value) => (order.cakeFlavor = value)}
    {error}
  />
  <ChoiceGroup
    legend={t('form.filling')}
    name="filling"
    options={options('filling', ['no-preference', ...fillings])}
    selected={order.filling}
    onselect={(value) => (order.filling = value)}
  />
  <ChoiceGroup
    legend={t('form.frosting')}
    name="frosting"
    options={options('frosting', ['no-preference', ...frostings])}
    selected={order.frosting}
    onselect={(value) => (order.frosting = value)}
  />
  {#if order.tiers > 1}<p class="text-taupe">{t('form.same-tiers')}</p>{/if}
</div>
