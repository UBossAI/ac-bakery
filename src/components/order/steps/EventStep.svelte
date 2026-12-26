<script lang="ts">
  import { maxLength } from '../../../config/order';
  import ChoiceGroup from '../ChoiceGroup.svelte';
  import TextField from '../TextField.svelte';
  import type { Fulfillment, OrderState } from '../state';
  import type { Translate } from '../strings';
  import type { Errors } from '../validate';

  let {
    order = $bindable(),
    t,
    errors,
    errorText,
    minDate,
    enhanced,
  }: {
    order: OrderState;
    t: Translate;
    errors: Errors;
    errorText: (field: keyof Errors) => string;
    minDate: string;
    enhanced: boolean;
  } = $props();

  const details = [
    ['eventType', 'order.event.type'],
    ['theme', 'order.event.theme'],
    ['colors', 'order.event.colors'],
  ] as const;
</script>

<div class="space-y-6">
  <h3 class="label text-base">{t('order.event')}</h3>
  <TextField
    label={t('order.event.date')}
    name="date"
    type="date"
    required
    min={minDate || undefined}
    error={errors.date ? errorText('date') : ''}
    bind:value={order.date}
  />
  <ChoiceGroup
    legend={t('order.event.fulfillment')}
    name="fulfillment"
    options={['pickup', 'delivery'].map((value) => ({ value, label: t(`fulfillment.${value}`) }))}
    selected={order.fulfillment}
    onselect={(value) => (order.fulfillment = value as Fulfillment)}
    error={errorText('fulfillment')}
  />
  {#if !enhanced || order.fulfillment === 'delivery'}
    <TextField
      label={t('order.event.address')}
      name="address"
      autocomplete="street-address"
      maxlength={maxLength.address}
      error={errorText('address')}
      bind:value={order.address}
    />
  {/if}
  {#each details as [field, key] (field)}
    <TextField
      label={t(key)}
      name={field}
      optional={t('form.optional')}
      maxlength={maxLength.detail}
      bind:value={order[field]}
    />
  {/each}
</div>
