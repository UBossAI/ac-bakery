import { defineConfig, devices } from '@playwright/test';
import { buildEnv, siteDir } from './tests/e2e/build-env';

const port = process.env.E2E_PORT ?? '4321';
const url = `http://127.0.0.1:${port}`;

export default defineConfig({
  testDir: 'tests/e2e',
  globalSetup: './tests/e2e/build-turnstile.ts',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: { baseURL: url },
  projects: [
    {
      name: 'mobile',
      use: { ...devices['Desktop Chrome'], viewport: { width: 390, height: 844 } },
    },
    {
      name: 'desktop',
      use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 800 } },
    },
  ],
  // Tests run against their own build of the site.
  webServer: {
    command: `npx --no-install astro build --outDir ${siteDir} && npm run preview -- --outDir ${siteDir} --host 127.0.0.1 --port ${port}`,
    url,
    // Astro moves preview to the background when a coding agent runs it; keep it in the foreground.
    env: { ...buildEnv, ASTRO_PREVIEW_BACKGROUND: '1' },
    reuseExistingServer: !process.env.CI,
  },
});
