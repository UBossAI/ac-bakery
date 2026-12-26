<script lang="ts">
  /** The guided order form. Without JavaScript every step shows at once as a plain form. */
  import { onMount, tick } from 'svelte';
  import { minLeadTimeDays } from '../../config/order';
  import type { Dictionary } from '../../i18n';
  import { reportError, trackEvent } from '../../lib/monitoring';
  import CakeSummary from './CakeSummary.svelte';
  import { buildPayload } from './payload';
  import { preselectedFlavor } from './preselect';
  import { initialState, stepsFor, type OrderState, type StepId } from './state';
  import CakeStep from './steps/CakeStep.svelte';
  import ContactStep from './steps/ContactStep.svelte';
  import EventStep from './steps/EventStep.svelte';
  import FlavorStep from './steps/FlavorStep.svelte';
  import PackageStep from './steps/PackageStep.svelte';
  import PhotoStep, { type Photo } from './steps/PhotoStep.svelte';
  import SpecialtyStep from './steps/SpecialtyStep.svelte';
  import StrawberryStep from './steps/StrawberryStep.svelte';
  import TypeStep from './steps/TypeStep.svelte';
  import { translator } from './strings';
  import { submitOrder, VerificationError } from './submit';
  import Turnstile from './Turnstile.svelte';
  import { minEventDate, validateStep, type Errors } from './validate';

  interface Props {
    lang: 'en' | 'es';
    strings: Dictionary;
    endpoint: string;
    /** Empty means no security check. */
    siteKey: string;
  }
  let { lang, strings, endpoint, siteKey }: Props = $props();
  const t = $derived(translator(strings));

  let order = $state(initialState());
  let step = $state<StepId>('type');
  let errors = $state<Errors>({});
  let photos = $state<Photo[]>([]);
  let photosBusy = $state(false);
  let status = $state<'editing' | 'sending' | 'sent' | 'failed'>('editing');
  let enhanced = $state(false);
  let minDate = $state('');
  let form = $state<HTMLFormElement>();
  let heading = $state<HTMLElement>();
  let success = $state<HTMLElement>();
  let started = false;
  let turnstile = $state<ReturnType<typeof Turnstile>>();
  let token = $state('');
  /** The widget itself failed; a new token clears it. */
  let checkFailed = $state(false);
  /** The endpoint refused a token; the message stays until the visitor sends again. */
  let refused = $state(false);
  let tokenMissing = $state(false);

  const steps = $derived(stepsFor(order.orderType));
  const index = $derived(steps.indexOf(step));
  const isCake = $derived(order.orderType === 'custom-cake');
  const showSummary = $derived(enhanced && isCake && (step === 'details' || step === 'flavors'));

  const shows = (id: StepId) => !enhanced || step === id;
  const showsType = (type: OrderState['orderType']) => !enhanced || order.orderType === type;
  const errorText = (field: keyof OrderState) => {
    const key = errors[field];
    return key ? t(key, { days: minLeadTimeDays }) : '';
  };
  const titleFor = (id: StepId) => {
    if (id !== 'details') return t(`step.${id}`);
    const names = { 'custom-cake': 'cake', specialty: 'specialty', 'mini-package': 'package' };
    if (!order.orderType) return t('step.cake');
    return t(
      `step.${order.orderType === 'chocolate-strawberries' ? 'strawberries' : names[order.orderType]}`,
    );
  };

  const payload = () =>
    buildPayload($state.snapshot(order), {
      language: lang,
      now: new Date(),
      pageUrl: window.location.href.split('#')[0]!,
      photoCount: photos.length,
      t,
    });
  const review = $derived(enhanced && step === 'contact' ? payload() : null);

  async function go(next: StepId) {
    step = next;
    errors = {};
    status = 'editing';
    tokenMissing = false;
    refused = false;
    trackEvent('order_step', { step: next });
    await tick();
    heading?.focus();
  }

  async function check(): Promise<boolean> {
    errors = validateStep(step, order, new Date());
    if (Object.keys(errors).length === 0) return true;
    await tick();
    form?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
    return false;
  }

  async function submit(event: SubmitEvent) {
    event.preventDefault();
    if (status === 'sending' || photosBusy || !(await check())) return;
    const next = steps[index + 1];
    if (next) return go(next);
    if (siteKey && !token) {
      tokenMissing = true;
      return;
    }

    tokenMissing = false;
    refused = false;
    status = 'sending';
    try {
      await submitOrder(
        form!.getAttribute('action') ?? '',
        payload(),
        photos.map((photo) => photo.file),
        order.company,
        token,
      );
      status = 'sent';
      trackEvent('order_submit_success');
      await tick();
      success?.focus();
    } catch (error) {
      const unverified = error instanceof VerificationError;
      status = unverified ? 'editing' : 'failed';
      refused = unverified;
      turnstile?.reset();
      reportError(error, { step: 'submit' });
      trackEvent('order_submit_error');
    }
  }

  function start() {
    if (!started) trackEvent('order_form_start');
    started = true;
  }

  onMount(() => {
    enhanced = true;
    minDate = minEventDate(new Date());
    return preselectedFlavor.subscribe((flavor) => {
      if (!flavor) return;
      order.orderType = 'custom-cake';
      order.cakeFlavor = flavor;
      preselectedFlavor.set('');
      go('details');
    });
  });
</script>

{#if status === 'sent'}
  <div
    bind:this={success}
    tabindex="-1"
    role="status"
    class="mx-auto max-w-xl space-y-4 text-center"
  >
    <p class="text-2xl">{t('form.success')}</p>
    <p>{t('order.payment.deposit')}</p>
    <p>{t('order.payment.balance')}</p>
    {#if !endpoint}<p class="text-taupe text-base">{t('form.stub')}</p>{/if}
  </div>
{:else}
  <form
    bind:this={form}
    method="post"
    action={endpoint || undefined}
    enctype="multipart/form-data"
    novalidate={enhanced}
    data-ready={enhanced || undefined}
    onsubmit={submit}
    onchange={start}
  >
    {#if enhanced}
      <p class="label text-taupe text-center text-xs" aria-live="polite">
        {t('form.progress', { current: index + 1, total: steps.length })}
        <span class="sr-only">{titleFor(step)}</span>
      </p>
      <div aria-hidden="true" class="bg-cream-deep mx-auto mt-3 h-px max-w-xs">
        <div
          class="bg-cocoa h-px transition-all duration-500"
          style="width: {((index + 1) / steps.length) * 100}%"
        ></div>
      </div>
    {/if}

    <div
      class={showSummary ? 'flex flex-col gap-6 md:grid md:grid-cols-[1fr_16rem] md:gap-10' : ''}
    >
      <div class="min-w-0 space-y-10">
        {#if enhanced}
          <h3 bind:this={heading} tabindex="-1" class="label mt-8 text-center text-base">
            {titleFor(step)}
          </h3>
        {/if}

        {#if shows('type')}
          <TypeStep bind:order {t} error={errorText('orderType')} />
        {/if}
        {#if shows('details')}
          {#if showsType('custom-cake')}<CakeStep bind:order {t} />{/if}
          {#if showsType('specialty')}
            <SpecialtyStep bind:order {t} error={errorText('specialty')} />
          {/if}
          {#if showsType('mini-package')}
            <PackageStep
              bind:order
              {t}
              packageError={errorText('packageId')}
              itemsError={errorText('miniItems')}
            />
          {/if}
          {#if showsType('chocolate-strawberries')}
            <StrawberryStep
              bind:order
              {t}
              varietiesError={errorText('varieties')}
              quantityError={errorText('quantity')}
            />
          {/if}
        {/if}
        {#if !enhanced || (step === 'flavors' && isCake)}
          <FlavorStep bind:order {t} error={errorText('cakeFlavor')} />
        {/if}
        {#if shows('event')}
          <EventStep bind:order {t} {errors} {errorText} {minDate} {enhanced} />
        {/if}
        {#if shows('photos')}<PhotoStep bind:photos bind:busy={photosBusy} {t} />{/if}
        {#if shows('contact')}<ContactStep bind:order {t} {errorText} {review} />{/if}
      </div>

      {#if showSummary}
        <div class="order-first mt-6 md:sticky md:top-6 md:order-none md:mt-8 md:self-start">
          <CakeSummary {order} {t} />
        </div>
      {/if}
    </div>

    {#if siteKey && enhanced && step === 'contact'}
      <Turnstile bind:this={turnstile} {siteKey} {lang} {t} bind:token bind:failed={checkFailed} />
    {/if}
    {#if siteKey}
      <noscript><p class="mt-6 text-center">{t('turnstile.noscript')}</p></noscript>
    {/if}

    <!-- Honeypot: hidden from people and assistive technology. -->
    <div class="hidden" aria-hidden="true">
      <input name="company" tabindex="-1" autocomplete="off" bind:value={order.company} />
    </div>

    <div aria-live="polite" class="mt-6 text-center">
      {#if Object.keys(errors).length}<p class="error">{t('form.fix')}</p>{/if}
      {#if status === 'failed'}<p class="error">{t('form.failure')}</p>{/if}
      {#if checkFailed || refused}
        <p class="error">{t('turnstile.failed')}</p>
      {:else if tokenMissing && !token}
        <p>{t('turnstile.wait')}</p>
      {/if}
    </div>

    <div class="mt-6 flex flex-wrap justify-center gap-3">
      {#if enhanced && index > 0}
        <button type="button" class="action" onclick={() => go(steps[index - 1]!)}>
          {t('form.back')}
        </button>
      {/if}
      <button type="submit" class="action action-primary" disabled={status === 'sending'}>
        {#if status === 'sending'}
          {t('form.sending')}
        {:else if enhanced && index < steps.length - 1}
          {t('form.next')}
        {:else}
          {t('form.send')}
        {/if}
      </button>
    </div>
    {#if !endpoint}<p class="text-taupe mt-4 text-center text-base">{t('form.stub')}</p>{/if}
  </form>
{/if}
