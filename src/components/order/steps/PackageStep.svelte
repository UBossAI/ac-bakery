<script lang="ts">
  import { miniDesserts, packages, type PackageId } from '../../../config/menu';
  import { maxLength } from '../../../config/order';
  import { packagePricing } from '../../../config/pricing';
  import { formatPrice } from '../../../lib/format';
  import ChoiceGroup from '../ChoiceGroup.svelte';
  import TextField from '../TextField.svelte';
  import type { OrderState } from '../state';
  import type { Translate } from '../strings';

  let {
    order = $bindable(),
    t,
    packageError,
    itemsError,
  }: { order: OrderState; t: Translate; packageError: string; itemsError: string } = $props();
</script>

<div class="space-y-6">
  <ChoiceGroup
    legend={t('table.package')}
    name="packageId"
    grid="sm:grid-cols-3"
    options={packages.map((id) => ({
      value: id,
      label: t(`package.${id}`),
      hint: `${packagePricing[id].pieces} ${t('package.unit')} · ${formatPrice(packagePricing[id].price)}`,
    }))}
    selected={order.packageId}
    onselect={(value) => (order.packageId = value as PackageId)}
    error={packageError}
  />
  <ChoiceGroup
    legend={t('form.mini-items')}
    name="miniItems"
    multiple
    options={miniDesserts.map((value) => ({ value, label: t(`mini.${value}`) }))}
    selected={order.miniItems}
    onselect={(value, checked) =>
      (order.miniItems = miniDesserts.filter((id) =>
        id === value ? checked : order.miniItems.includes(id),
      ))}
    error={itemsError}
  />
  <TextField
    label={t('form.mini-note')}
    name="miniNote"
    optional={t('form.optional')}
    multiline
    maxlength={maxLength.notes}
    bind:value={order.miniNote}
  />
</div>
