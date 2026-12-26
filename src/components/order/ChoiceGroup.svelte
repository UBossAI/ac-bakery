<script lang="ts">
  /** Radio or checkbox choices drawn as tap cards. */
  interface Option {
    value: string;
    label: string;
    hint?: string;
  }
  let {
    legend,
    name,
    options,
    selected,
    onselect,
    multiple = false,
    error = '',
    grid = 'grid-cols-2',
    hideLegend = false,
  }: {
    legend: string;
    name: string;
    options: Option[];
    selected: string | string[];
    onselect: (value: string, checked: boolean) => void;
    multiple?: boolean;
    error?: string;
    grid?: string;
    hideLegend?: boolean;
  } = $props();

  const isSelected = (value: string) =>
    Array.isArray(selected) ? selected.includes(value) : selected === value;
</script>

<fieldset aria-describedby={error ? `${name}-error` : undefined}>
  <legend class={hideLegend ? 'sr-only' : 'label mb-3 text-sm'}>{legend}</legend>
  <div class="grid gap-2 {grid}">
    {#each options as option (option.value)}
      <label class="choice">
        <input
          type={multiple ? 'checkbox' : 'radio'}
          {name}
          value={option.value}
          checked={isSelected(option.value)}
          aria-invalid={error ? 'true' : undefined}
          onchange={(event) => onselect(option.value, event.currentTarget.checked)}
        />
        <span>{option.label}</span>
        {#if option.hint}<span class="text-taupe text-base">{option.hint}</span>{/if}
      </label>
    {/each}
  </div>
  {#if error}<p id="{name}-error" class="error">{error}</p>{/if}
</fieldset>
