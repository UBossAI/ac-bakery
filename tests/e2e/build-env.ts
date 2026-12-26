/**
 * The settings the tests build with. Variables set here win over the shell and env files, so a local key or endpoint
 * cannot change the results.
 */
export const buildEnv = {
  PUBLIC_SITE_URL: '',
  PUBLIC_SITE_ENV: 'preview',
  PUBLIC_TURNSTILE_SITE_KEY: '',
  PUBLIC_ORDER_ENDPOINT: '',
  PUBLIC_MONITORING_ENDPOINT: '',
};

export const siteDir = 'dist-e2e';
