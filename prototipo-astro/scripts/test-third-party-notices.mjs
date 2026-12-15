import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { collectNotices } from './publish-third-party-notices.mjs';

const output = join(process.cwd(), 'dist');
const notices = readFileSync(join(output, 'THIRD-PARTY-NOTICES.txt'), 'utf8');
assert.equal(notices, collectNotices(), 'published notices must match reviewed sources');
const bundled = readFileSync(join(output, 'THIRD-PARTY-BUNDLED.txt'), 'utf8');
assert.ok(bundled.length > 200 && /license|copyright/i.test(bundled), 'Vite bundle license output empty');
for (const name of ['astro 7.5.1', '@astrojs/starlight 0.43.3', 'pagefind 1.6.0', 'svelte 4.2.20', 'pagefind_stem 1.0.0', 'hifijson 0.5.0', 'Snowball']) {
  assert.ok(notices.includes(name), 'missing runtime provenance: ' + name);
}
console.log('Third-party notices: generated, bundle licenses present, Pagefind source review pinned.');
