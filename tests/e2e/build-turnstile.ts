/** A second build with a site key and an endpoint, for the security check tests. */
import { execSync } from 'node:child_process';
import { buildEnv } from './build-env';

export const outDir = 'dist-turnstile';
export const testSiteKey = '1x00000000000000000000AA'; // Cloudflare's public test key

export default function build() {
  execSync(`npx --no-install astro build --outDir ${outDir}`, {
    stdio: 'pipe',
    env: {
      ...process.env,
      ...buildEnv,
      PUBLIC_TURNSTILE_SITE_KEY: testSiteKey,
      PUBLIC_ORDER_ENDPOINT: '/test-order',
    },
  });
}
