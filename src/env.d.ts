/// <reference types="astro/client" />

/** Commit and build time, set in astro.config.mjs. */
declare const __BUILD__: string;

interface ImportMetaEnv {
  readonly PUBLIC_ORDER_ENDPOINT?: string;
  readonly PUBLIC_TURNSTILE_SITE_KEY?: string;
  readonly PUBLIC_MONITORING_ENDPOINT?: string;
}
