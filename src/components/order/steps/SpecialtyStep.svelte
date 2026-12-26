<script lang="ts">
  import { specialties, type SpecialtyId } from '../../../config/menu';
  import ChoiceGroup from '../ChoiceGroup.svelte';
  import type { OrderState } from '../state';
  import type { Translate } from '../strings';

  let {
    order = $bindable(),
    t,
    error,
  }: { order: OrderState; t: Translate; error: string } = $props();
</script>

<ChoiceGroup
  legend={t('specialties.heading')}
  name="specialty"
  grid="sm:grid-cols-2"
  options={specialties.map((value) => ({ value, label: t(`specialty.${value}.name`) }))}
  selected={order.specialty}
  onselect={(value) => (order.specialty = value as SpecialtyId)}
  {error}
/>
<p class="text-taupe mt-3">{t('summary.price-later')}</p>
