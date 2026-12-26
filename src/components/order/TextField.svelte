<script lang="ts">
  import type { HTMLInputAttributes } from 'svelte/elements';

  let {
    label,
    name,
    value = $bindable(),
    error = '',
    optional = '',
    multiline = false,
    ...rest
  }: {
    label: string;
    name: string;
    value: string;
    error?: string;
    optional?: string;
    multiline?: boolean;
  } & Omit<HTMLInputAttributes, 'value' | 'name'> = $props();

  const shared = $derived({
    id: name,
    name,
    'aria-invalid': error ? ('true' as const) : undefined,
    'aria-describedby': error ? `${name}-error` : undefined,
  });
</script>

<div>
  <label for={name} class="label mb-2 block text-sm">
    {label}
    {#if optional}<span class="text-taupe text-xs normal-case">({optional})</span>{/if}
  </label>
  {#if multiline}
    <textarea {...shared} bind:value rows="3" maxlength={rest.maxlength} class="field"></textarea>
  {:else}
    <input {...rest} {...shared} bind:value class="field" />
  {/if}
  {#if error}<p id="{name}-error" class="error">{error}</p>{/if}
</div>
