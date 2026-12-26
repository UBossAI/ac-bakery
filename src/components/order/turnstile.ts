/** Loads Cloudflare Turnstile on demand. The script must come from Cloudflare, never a copy. */
export const scriptUrl = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';

export interface TurnstileApi {
  render(container: HTMLElement, options: Record<string, unknown>): string;
  reset(widgetId: string): void;
  remove(widgetId: string): void;
}

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

/** A script that neither loads nor errors counts as failed after this long. */
export const loadTimeoutMs = 15_000;

let loading: Promise<TurnstileApi> | undefined;

export function loadTurnstile(): Promise<TurnstileApi> {
  loading ??= new Promise<TurnstileApi>((resolve, reject) => {
    const script = document.createElement('script');
    script.src = scriptUrl;
    script.defer = true;
    const fail = () => {
      clearTimeout(timer);
      script.remove();
      loading = undefined; // allow another attempt
      reject(new Error('Turnstile did not load'));
    };
    const timer = setTimeout(fail, loadTimeoutMs);
    script.onload = () => {
      if (!window.turnstile) return fail();
      clearTimeout(timer);
      resolve(window.turnstile);
    };
    script.onerror = fail;
    document.head.append(script);
  });
  return loading;
}
