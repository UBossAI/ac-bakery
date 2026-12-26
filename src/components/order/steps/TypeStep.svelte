<script lang="ts">
  import ChoiceGroup from '../ChoiceGroup.svelte';
  import { orderTypes, type OrderState, type OrderType } from '../state';
  import type { Translate } from '../strings';

  let {
    order = $bindable(),
    t,
    error,
  }: { order: OrderState; t: Translate; error: string } = $props();
</script>

<ChoiceGroup
  legend={t('step.type')}
  hideLegend
  name="orderType"
  grid="sm:grid-cols-2"
  options={orderTypes.map((value) => ({ value, label: t(`type.${value}`) }))}
  selected={order.orderType}
  onselect={(value) => (order.orderType = value as OrderType)}
  {error}
/>
