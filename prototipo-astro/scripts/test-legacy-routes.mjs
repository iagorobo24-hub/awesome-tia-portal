import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { chromium } from 'playwright';
import { buildHistoryIndex } from '../src/lib/legacy-routes.js';
import { resolveHistory, createIndex, REPO_DOCS } from '../src/lib/legacy-resolver.js';
import { BASE_PATH } from '../src/lib/paths.js';

const require = createRequire(import.meta.url);
const { startServer, server } = require('../test-server.cjs');
const index = buildHistoryIndex();
const base = BASE_PATH.replace(/\/$/, '');
let checks = 0;
const equal = (actual, expected, message) => {
  assert.deepEqual(actual, expected, message);
  checks++;
};

async function main() {
  const keys = Object.keys(index);
  assert.ok(keys.length >= 50, 'El índice histórico no puede perder rutas');
  const port = await startServer();
  const origin = 'http://127.0.0.1:' + port;
  let browser;
  try {
    for (const [key, target] of Object.entries(index)) {
      const external = target.startsWith(REPO_DOCS);
      const expected = { kind: external ? 'external' : 'local', target: external ? target : base + target };
      const aliases = new Set([key, key.toUpperCase()]);
      if (key !== '/') {
        aliases.add(key + '/');
        aliases.add(key + '/README.md');
        aliases.add(key + '.md');
      }
      for (const alias of aliases) {
        equal(resolveHistory('#' + alias, index), expected, alias);
      }
      equal(resolveHistory('#' + key + '?id=Secci%C3%B3n', index), { ...expected, target: expected.target + '#Secci%C3%B3n' }, key);
      if (!external) {
        equal((await fetch(origin + expected.target)).status, 200, expected.target);
      }
    }
    for (const hash of ['#//evil.example/', '#/%2e%2e/secret', '#/%00', '#/%ZZ', '#/ruta-inexistente-12345']) {
      const result = resolveHistory(hash, index);
      equal(result.kind, 'not_found', hash);
      assert.ok(result.target.startsWith(base + '/404.html?'), hash);
    }
    equal(resolveHistory('#seccion', index), { kind: 'preserve', target: null });
    assert.throws(() => createIndex([['/foo', 'https://evil.example/']]));
    assert.throws(() => createIndex([['/foo', '/foo/'], ['/FOO', '/bar/']]));
    checks += 2;

    browser = await chromium.launch({ headless: true });
    const page = await browser.newPage();
    await page.goto(origin + base + '/#/bloques-de-funcion/fc-escalado');
    await page.waitForURL(origin + base + '/biblioteca/ficha/fc-escalado/');
    equal(new URL(page.url()).pathname, base + '/biblioteca/ficha/fc-escalado/');
    await page.evaluate(() => { location.hash = '#/docs/glosario'; });
    await page.waitForURL(origin + base + '/aprender/glosario/');
    equal(new URL(page.url()).pathname, base + '/aprender/glosario/');
    await page.evaluate(() => { location.hash = '#/ruta-inexistente-12345'; });
    await page.waitForURL(url => url.pathname === base + '/404.html');
    equal(new URL(page.url()).searchParams.get('from'), '/ruta-inexistente-12345');
    console.log('Compatibilidad histórica: ' + checks + ' comprobaciones correctas; ' + keys.length + ' claves.');
  } finally {
    if (browser) await browser.close();
    server.close();
  }
}
main().catch(error => { console.error(error); process.exitCode = 1; });
