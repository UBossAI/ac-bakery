<script lang="ts">
  import type { SizeInches } from '../../../config/menu';
  import ChoiceGroup from '../ChoiceGroup.svelte';
  import { sizeOptions } from '../estimate';
  import { tierOptions, type OrderState, type Stack, type Tiers } from '../state';
  import type { Translate } from '../strings';

  let { order = $bindable(), t }: { order: OrderState; t: Translate } = $props();

  function setTiers(value: string) {
    order.tiers = Number(value) as Tiers;
    order.sizes = order.tiers === 1 ? [8] : sizeOptions(order.tiers)[0]!;
  }

  const sizeChoices = $derived(
    sizeOptions(order.tiers).map((sizes) => ({
      value: sizes.join('+'),
      label: sizes.map((size) => `${size}"`).join(' + '),
    })),
  );
</script>

<div class="space-y-6">
  <ChoiceGroup
    legend={t('tiers.legend')}
    name="tiers"
    grid="grid-cols-3"
    options={tierOptions.map((n) => ({ value: String(n), label: t(`tiers.${n}`) }))}
    selected={String(order.tiers)}
    onselect={setTiers}
  />
  <ChoiceGroup
    legend={t('size.heading')}
    name="sizes"
    grid={order.tiers === 1 ? 'grid-cols-4' : 'grid-cols-2'}
    options={sizeChoices}
    selected={order.sizes.join('+')}
    onselect={(value) => (order.sizes = value.split('+').map(Number) as SizeInches[])}
  />
  <div>
    <ChoiceGroup
      legend={t('stack.legend')}
      name="stack"
      options={['double', 'triple'].map((value) => ({ value, label: t(`stack.${value}`) }))}
      selected={order.stack}
      onselect={(value) => (order.stack = value as Stack)}
    />
    <p class="text-taupe mt-2 text-base">{t('stack.note')}</p>
  </div>
</div>
