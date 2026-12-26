<script lang="ts">
  /** Decorative line drawing. The servings text next to it carries the meaning. */
  import { cakeTints, defaultTint } from '../../config/cakeTints';
  import type { SizeInches } from '../../config/menu';
  import type { Stack } from './state';

  let { sizes, stack, flavor }: { sizes: SizeInches[]; stack: Stack; flavor: string } = $props();

  const widths: Record<SizeInches, number> = { 6: 90, 8: 120, 10: 150, 12: 180 };
  const height = $derived(stack === 'triple' ? 50 : 34);
  const lines = $derived(stack === 'triple' ? [1 / 3, 2 / 3] : [1 / 2]);

  // Sizes are listed smallest first; draw from the bottom tier up. Unused tiers stay hidden.
  const tiers = $derived.by(() => {
    const bottomUp = [...sizes].reverse();
    return [0, 1, 2].map((level) => {
      const size = bottomUp[level];
      const width = size ? widths[size] - (sizes.length > 1 ? level * 6 : 0) : 40;
      return { level, width, visible: Boolean(size) };
    });
  });
</script>

<svg aria-hidden="true" viewBox="0 0 220 200" class="cake mx-auto w-full max-w-56">
  {#each tiers as tier (tier.level)}
    <g
      data-tier={tier.visible ? tier.level + 1 : undefined}
      style="transform: translate({110 - tier.width / 2}px, {185 -
        height * (tier.level + 1)}px) scale({tier.width}, {height}); opacity: {tier.visible
        ? 1
        : 0}"
    >
      <rect width="1" height="1" fill={cakeTints[flavor] ?? defaultTint} />
      {#each lines as y (y)}
        <line x1="0" x2="1" y1={y} y2={y} class="layer" />
      {/each}
    </g>
  {/each}
  <line x1="10" x2="210" y1="186" y2="186" />
</svg>

<style>
  g,
  rect {
    transition:
      transform 500ms ease,
      opacity 500ms ease,
      fill 500ms ease;
  }
  rect,
  line {
    stroke: var(--color-cocoa);
    stroke-width: 1.5px;
    vector-effect: non-scaling-stroke;
  }
  .layer {
    stroke-width: 1px;
    opacity: 0.45;
  }
</style>
