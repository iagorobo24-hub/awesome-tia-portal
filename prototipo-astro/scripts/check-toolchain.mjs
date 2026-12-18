// Guardia anti-desfase: compara las versiones de node_modules con package-lock.json.
// Si alguna difiere, avisa y sale con codigo 1 (hay que ejecutar "npm ci").
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const PACKAGES = ['astro', 'vite', '@astrojs/starlight', 'pagefind', 'playwright'];

const lock = JSON.parse(readFileSync(join(ROOT, 'package-lock.json'), 'utf8'));

let stale = false;
for (const name of PACKAGES) {
  const key = `node_modules/${name}`;
  const expected = lock.packages?.[key]?.version;
  if (!expected) {
    console.error(`package-lock.json no contiene ${name}`);
    stale = true;
    continue;
  }
  let installed = null;
  try {
    installed = JSON.parse(readFileSync(join(ROOT, key, 'package.json'), 'utf8')).version;
  } catch {
    installed = null;
  }
  if (installed !== expected) {
    console.error(`${name}: instalado ${installed ?? '(ausente)'} != lock ${expected}`);
    stale = true;
  }
}

if (stale) {
  console.error('node_modules desfasado: ejecuta "npm ci"');
  process.exit(1);
}
console.log('Toolchain sincronizado con package-lock.json');
