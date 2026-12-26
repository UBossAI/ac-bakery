// Run with `npm run lighthouse`, which makes a production-mode build first.
const url = 'http://127.0.0.1:4322';

module.exports = {
  ci: {
    collect: {
      startServerCommand:
        'ASTRO_PREVIEW_BACKGROUND=1 npm run preview -- --host 127.0.0.1 --port 4322',
      url: [`${url}/`, `${url}/es/`],
      numberOfRuns: 3,
    },
    assert: {
      assertions: {
        'categories:performance': ['error', { minScore: 0.9 }],
        'categories:accessibility': ['error', { minScore: 0.95 }],
        'categories:best-practices': ['error', { minScore: 0.95 }],
        'categories:seo': ['error', { minScore: 0.9 }],
      },
    },
    upload: { target: 'filesystem', outputDir: '.lighthouseci/report' },
  },
};
