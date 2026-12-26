import { execSync } from 'node:child_process';
import sitemap from '@astrojs/sitemap';
import svelte from '@astrojs/svelte';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'astro/config';
import { loadEnv } from 'vite';

const env = loadEnv(process.env.NODE_ENV ?? 'production', process.cwd(), 'PUBLIC_');
if (env.PUBLIC_SITE_ENV === 'production' && !env.PUBLIC_SITE_URL) {
  throw new Error('PUBLIC_SITE_URL is required for a production build.');
}

function commit() {
  if (process.env.VERCEL_GIT_COMMIT_SHA) return process.env.VERCEL_GIT_COMMIT_SHA.slice(0, 7);
  try {
    return execSync('git rev-parse --short HEAD').toString().trim();
  } catch {
    return 'unknown';
  }
}

export default defineConfig({
  output: 'static',
  // TODO: set PUBLIC_SITE_URL once the domain exists. Canonical and social links use it.
  site: env.PUBLIC_SITE_URL || 'http://localhost:4321',
  integrations: [
    svelte(),
    sitemap({ i18n: { defaultLocale: 'en', locales: { en: 'en', es: 'es' } } }),
  ],
  vite: {
    plugins: [tailwindcss()],
    define: { __BUILD__: JSON.stringify(`${commit()} ${new Date().toISOString()}`) },
  },
});
