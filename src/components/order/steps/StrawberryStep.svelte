<script lang="ts">
  import { strawberryFlavors } from '../../../config/menu';
  import { maxLength } from '../../../config/order';
  import ChoiceGroup from '../ChoiceGroup.svelte';
  import TextField from '../TextField.svelte';
  import type { OrderState } from '../state';
  import type { Translate } from '../strings';

  let {
    order = $bindable(),
    t,
    varietiesError,
    quantityError,
  }: { order: OrderState; t: Translate; varietiesError: string; quantityError: string } = $props();
</script>

<div class="space-y-6">
  <div>
    <ChoiceGroup
      legend={t('strawberries.heading')}
      name="varieties"
      multiple
      grid="sm:grid-cols-2"
      options={strawberryFlavors.map((value) => ({ value, label: t(`strawberry.${value}`) }))}
      selected={order.varieties}
      onselect={(value, checked) =>
        (order.varieties = strawberryFlavors.filter((id) =>
          id === value ? checked : order.varieties.includes(id),
        ))}
      error={varietiesError}
    />
    <p class="mt-3">{t('strawberries.includes')}</p>
    <p class="text-taupe">{t('summary.price-later')}</p>
  </div>
  <TextField
    label={t('form.quantity')}
    name="quantity"
    maxlength={maxLength.detail}
    error={quantityError}
    bind:value={order.quantity}
  />
</div>
