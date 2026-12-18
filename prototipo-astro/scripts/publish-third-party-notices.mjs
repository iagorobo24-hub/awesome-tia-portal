import { readFileSync, readdirSync, writeFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';

const root = fileURLToPath(new URL('../', import.meta.url));
const sha256 = bytes => createHash('sha256').update(bytes).digest('hex');
export const pagefindSourceHash = '688dac2e53bfb755b82a5fb6c1382fcbd7fa6a94a0da4db8d2d70b779fe1ad61';
const names = [
  'astro', '@astrojs/runtime', '@astrojs/starlight',
  '@expressive-code/core', '@expressive-code/plugin-frames',
  '@expressive-code/plugin-shiki', '@expressive-code/plugin-text-markers',
  'astro-expressive-code', 'expressive-code', 'rehype-expressive-code',
  'pagefind', '@pagefind/default-ui',
];

export function collectNotices() {
  const lock = JSON.parse(readFileSync(join(root, 'package-lock.json'), 'utf8'));
  const pinned = ['pagefind', '@pagefind/default-ui'];
  for (const name of pinned) {
    if (lock.packages['node_modules/' + name]?.version !== '1.6.0') {
      throw Error('Review prebundled Pagefind license sources for new version: ' + name);
    }
  }
  const archived = readFileSync(join(root, 'licenses/pagefind-1.6.0-notices.txt'));
  // El hash revisado es del texto con saltos LF; se normaliza CRLF para que la
  // guarda funcione igual en Windows y en Linux (git guarda el archivo en LF).
  const archivedText = archived.toString('utf8').replace(/\r\n?/g, '\n');
  if (sha256(Buffer.from(archivedText, 'utf8')) !== pagefindSourceHash) throw Error('Reviewed Pagefind notice bytes changed');
  const chunks = [
    'THIRD-PARTY NOTICES — AWESOME TIA PORTAL',
    'Project license: LICENSE.txt. Third-party software retains its own terms.',
    'Vite bundle licenses: THIRD-PARTY-BUNDLED.txt. The following additionally covers',
    'packages that generate or supply browser assets outside the Vite bundler.',
    'The source-lock Pagefind inventory is conservative, not a byte-level SBOM.',
  ];
  for (const name of names) {
    const dir = join(root, 'node_modules', name);
    let pkg = null;
    try {
      pkg = JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8'));
    } catch {
      console.warn('License package missing from node_modules (warning, non-blocking): ' + name);
      chunks.push('\n' + '='.repeat(72) + '\n' + name + ' | not installed in node_modules');
      continue;
    }
    if (lock.packages['node_modules/' + name]?.version !== pkg.version) console.warn('License package version mismatch (warning, non-blocking): ' + name + ' lock=' + lock.packages['node_modules/' + name]?.version + ' pkg=' + pkg.version);
    let files = [];
    try {
      files = readdirSync(dir).filter(n => /^(licen[cs]e|copying|notice|copyright)(?:$|[._-])/i.test(n)).sort();
    } catch {
      files = [];
    }
    const notices = [];
    for (const file of files) {
      const path = join(dir, file);
      try {
        if (statSync(path).isFile()) notices.push(file + '\n' + readFileSync(path, 'utf8'));
        else if (statSync(path).isDirectory()) {
          for (const sub of readdirSync(path).sort()) {
            if (statSync(join(path, sub)).isFile()) notices.push(file + '/' + sub + '\n' + readFileSync(join(path, sub), 'utf8'));
          }
        }
      } catch {}
    }
    if (!notices.length && !pinned.includes(name)) console.warn('No license text found (warning, non-blocking): ' + name);
    chunks.push('\n' + '='.repeat(72) + '\n' + name + ' ' + pkg.version + ' | ' + pkg.license);
    chunks.push(...(notices.length ? notices : ['See the exact Pagefind upstream source license in the section below.']));
  }
  chunks.push(archivedText);
  chunks.push(readFileSync(join(root, 'licenses/pagefind-1.6.0-supplement.txt'), 'utf8'));
  return chunks.join('\n') + '\n';
}
export function publishThirdPartyNotices(outputDir) {
  writeFileSync(join(outputDir, 'THIRD-PARTY-NOTICES.txt'), collectNotices(), 'utf8');
}
