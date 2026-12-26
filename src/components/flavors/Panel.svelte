<script lang="ts">
  import { onMount, tick } from 'svelte';
  import { trackEvent } from '../../lib/monitoring';
  import { preselectedFlavor } from '../order/preselect';

  interface Picture {
    src: string;
    alt: string;
  }
  interface Flavor {
    id: string;
    title: string;
    description: string;
    hero: Picture;
    parts: { label: string; text: string }[];
    notes: { label: string; text: string; image: Picture }[];
  }
  let {
    flavors,
    orderLabel,
    closeLabel,
  }: { flavors: Flavor[]; orderLabel: string; closeLabel: string } = $props();

  let dialog: HTMLDialogElement;
  let flavor = $state<Flavor>();
  let opener: HTMLElement | null = null;

  async function open(id: string, trigger: HTMLElement | null) {
    flavor = flavors.find((f) => f.id === id);
    if (!flavor || dialog.open) return;
    opener = trigger;
    await tick();
    document.documentElement.style.overflow = 'hidden';
    dialog.showModal();
    dialog.scrollTop = 0;
    trackEvent('flavor_panel_open', { flavor: id });
  }

  function closed() {
    document.documentElement.style.overflow = '';
    opener?.focus();
  }

  function order(event: MouseEvent) {
    event.preventDefault();
    preselectedFlavor.set(flavor!.id);
    opener = null; // focus moves to the form instead
    dialog.close();
    document.documentElement.style.overflow = '';
    history.replaceState(null, '', '#order');
    document.getElementById('order')?.scrollIntoView();
  }

  /** Keep Tab inside the dialog. */
  function trap(event: KeyboardEvent) {
    if (event.key !== 'Tab') return;
    const items = dialog.querySelectorAll<HTMLElement>('button, a[href]');
    const first = items[0]!;
    const last = items[items.length - 1]!;
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  onMount(() => {
    const onClick = (event: MouseEvent) => {
      const trigger = (event.target as Element).closest<HTMLElement>('[data-flavor-trigger]');
      if (trigger) open(trigger.dataset.flavorTrigger!, trigger);
    };
    document.addEventListener('click', onClick);
    document.documentElement.dataset.flavorPanel = 'ready';

    // Deep link: #flavor-red-velvet opens that panel.
    const linked = window.location.hash.match(/^#flavor-(.+)$/)?.[1];
    if (linked) open(linked, document.querySelector(`[data-flavor-trigger="${linked}"]`));

    return () => document.removeEventListener('click', onClick);
  });
</script>

<dialog
  bind:this={dialog}
  onclose={closed}
  onkeydown={trap}
  aria-labelledby="flavor-panel-title"
  class="flavor-dialog bg-cream text-cocoa md:rounded-card m-0 h-dvh max-h-none w-full max-w-none overflow-y-auto p-0 md:m-auto md:h-[90dvh] md:max-w-4xl"
>
  {#if flavor}
    <div class="bg-cream sticky top-0 z-10 flex justify-end p-2">
      <button
        type="button"
        onclick={() => dialog.close()}
        class="label flex min-h-11 min-w-11 cursor-pointer items-center gap-2 px-3 text-xs"
      >
        {closeLabel}
        <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none">
          <path d="M2 2l12 12M14 2L2 14" stroke="currentColor" stroke-width="1.5" />
        </svg>
      </button>
    </div>
    <div class="px-5 pb-12 md:px-12">
      <div class="text-center">
        <h2 id="flavor-panel-title" class="font-serif text-4xl font-semibold uppercase">
          {flavor.title}
        </h2>
        <p class="mx-auto mt-3 max-w-xl text-balance">{flavor.description}</p>
      </div>

      <img
        src={flavor.hero.src}
        alt={flavor.hero.alt}
        class="rounded-card mt-8 aspect-[4/3] w-full object-cover md:aspect-[2/1]"
      />

      <dl class="mt-4 grid gap-3 sm:grid-cols-3">
        {#each flavor.parts as part (part.label)}
          <div class="border-hairline rounded-card border bg-white p-5 text-center">
            <dt class="label text-xs">{part.label}</dt>
            <dd class="mt-2">{part.text}</dd>
          </div>
        {/each}
      </dl>

      <dl class="mt-8 grid gap-6 sm:grid-cols-3">
        {#each flavor.notes as note (note.label)}
          <div class="text-center">
            <dt class="relative">
              <img
                src={note.image.src}
                alt={note.image.alt}
                class="rounded-card aspect-[4/3] w-full object-cover"
              />
              <span class="label bg-cocoa text-cream absolute bottom-0 left-0 px-3 py-1 text-xs">
                {note.label}
              </span>
            </dt>
            <dd class="mt-3">{note.text}</dd>
          </div>
        {/each}
      </dl>

      <p class="mt-10 text-center">
        <a
          href="#order"
          onclick={order}
          class="label inline-flex min-h-11 items-center text-sm underline underline-offset-8"
        >
          {orderLabel}
        </a>
      </p>
    </div>
  {/if}
</dialog>
