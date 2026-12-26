/** Two more builds, each with one of Cloudflare's public test keys, for the security check tests. */
import { execSync } from 'node:child_process';
import { buildEnv } from './build-env';

export const builds = {
  passes: {
    outDir: 'dist-turnstile',
    siteKey: process.env.TURNSTILE_PASS_SITE_KEY ?? '1x00000000000000000000AA',
  },
  fails: {
    outDir: 'dist-turnstile-fail',
    siteKey: process.env.TURNSTILE_FAIL_SITE_KEY ?? '2x00000000000000000000AB',
  },
};

export default function build() {
  for (const { outDir, siteKey } of Object.values(builds)) {
    execSync(`npx --no-install astro build --outDir ${outDir}`, {
      stdio: 'pipe',
      env: {
        ...process.env,
        ...buildEnv,
        PUBLIC_TURNSTILE_SITE_KEY: siteKey,
        PUBLIC_ORDER_ENDPOINT: '/test-order',
      },
    });
  }
}
