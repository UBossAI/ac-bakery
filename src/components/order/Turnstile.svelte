<script lang="ts">
  /** The security check on the last step. The token goes to `token`; failures to `failed`. */
  import { onMount } from 'svelte';
  import { reportError } from '../../lib/monitoring';
  import type { Translate } from './strings';
  import { loadTurnstile, type TurnstileApi } from './turnstile';

  let {
    siteKey,
    lang,
    t,
    token = $bindable(),
    failed = $bindable(),
  }: {
    siteKey: string;
    lang: 'en' | 'es';
    t: Translate;
    token: string;
    failed: boolean;
  } = $props();

  let container: HTMLDivElement;
  let api: TurnstileApi | undefined;
  let widgetId: string | undefined;
  let gone = false;

  function fail(error: unknown) {
    token = '';
    failed = true;
    reportError(error, { step: 'turnstile' });
  }

  async function show() {
    try {
      api = await loadTurnstile();
      if (gone || widgetId !== undefined) return;
      widgetId = api.render(container, {
        sitekey: siteKey,
        language: lang,
        theme: 'light',
        // The flexible widget needs 300px; narrower screens get the compact one.
        size: container.clientWidth < 300 ? 'compact' : 'flexible',
        'response-field': false,
        callback: (value: string) => {
          token = value;
          failed = false;
        },
        'expired-callback': () => (token = ''),
        'error-callback': (code: string) => {
          fail(new Error(`Turnstile error ${code}`));
          return true; // handled here
        },
      });
    } catch (error) {
      fail(error);
    }
  }

  /** A token works once, so every attempt to send needs a new one. */
  export function reset() {
    token = '';
    if (widgetId === undefined) show();
    else api?.reset(widgetId);
  }

  function retry() {
    failed = false;
    reset();
  }

  onMount(() => {
    show();
    return () => {
      gone = true;
      token = '';
      failed = false;
      if (widgetId !== undefined) api?.remove(widgetId);
    };
  });
</script>

<div role="group" aria-labelledby="turnstile-label" class="mt-6 text-center">
  <p id="turnstile-label" class="label text-taupe mb-3 text-xs">{t('turnstile.label')}</p>
  <div bind:this={container} data-turnstile class="flex justify-center"></div>
  {#if failed}
    <button type="button" class="action mt-3" onclick={retry}>{t('turnstile.again')}</button>
  {/if}
</div>
