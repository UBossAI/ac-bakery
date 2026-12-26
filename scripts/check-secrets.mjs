/** Fails if a secret-bearing file is tracked, or private identifiers reach src/ or dist/. */
import { execSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

export const isForbiddenFile = (file) =>
  file.startsWith('_source/') ||
  /\.(pem|key)$/.test(file) ||
  (/(^|\/)\.env(\..+)?$/.test(file) && !file.endsWith('.env.example'));

const identifiers = {
  'webhook URL': /https?:\/\/[^\s"'`]+\/webhook(-test)?\//,
  'private email': /robg@uboss\.ai/i,
  'API key':
    /\b(sk-[A-Za-z0-9_-]{20,}|AIza[0-9A-Za-z_-]{35}|gh[pousr]_[A-Za-z0-9]{36}|AKIA[0-9A-Z]{16}|xox[abpr]-[0-9A-Za-z-]{10,})/,
};

export const findIdentifiers = (text) =>
  Object.entries(identifiers)
    .filter(([, pattern]) => pattern.test(text))
    .map(([name]) => name);

function textFiles(folder) {
  if (!existsSync(folder)) return [];
  return readdirSync(folder, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile() && !/\.(jpe?g|png|webp|avif|woff2?)$/i.test(entry.name))
    .map((entry) => join(entry.parentPath, entry.name));
}

function main() {
  const tracked = execSync('git ls-files', { encoding: 'utf8' }).split('\n').filter(Boolean);
  const problems = tracked.filter(isForbiddenFile).map((file) => `tracked: ${file}`);

  if (!existsSync('dist')) problems.push('dist/ is missing: run `npm run build` first');
  for (const file of [...textFiles('src'), ...textFiles('dist')]) {
    for (const found of findIdentifiers(readFileSync(file, 'utf8'))) {
      problems.push(`${found} in ${file}`);
    }
  }

  if (problems.length) {
    console.error(`Secret check failed:\n  ${problems.join('\n  ')}`);
    process.exit(1);
  }
  console.log('Secret check passed.');
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) main();
