#!/usr/bin/env node
/**
 * Captura visual de páginas construidas.
 *
 * Uso:
 *   node scripts/screenshot.cjs [--out DIR] [--width 1440] [--height 900]
 *                              [--theme dark|light] [--port N] ruta1 ruta2 ...
 *
 * Requiere un build previo en dist/ y arranca el servidor de pruebas aislado
 * (test-server.cjs) en loopback.
 */
'use strict';

const path = require('path');
const fs = require('fs');
const { chromium } = require('playwright');
const { startServer, BASE: BASE_PATH } = require('../test-server.cjs');

function parseArgs(argv) {
  const opciones = {
    out: 'screenshots_cont',
    width: 1440,
    height: 900,
    theme: 'dark',
    port: null,
    rutas: [],
  };
  for (let i = 2; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--out' && argv[i + 1]) opciones.out = argv[++i];
    else if (a === '--width' && argv[i + 1]) opciones.width = parseInt(argv[++i], 10);
    else if (a === '--height' && argv[i + 1]) opciones.height = parseInt(argv[++i], 10);
    else if (a === '--theme' && argv[i + 1]) opciones.theme = argv[++i];
    else if (a === '--port' && argv[i + 1]) opciones.port = parseInt(argv[++i], 10);
    else if (!a.startsWith('--')) opciones.rutas.push(a);
  }
  return opciones;
}

(async () => {
  const { out, width, height, theme, port, rutas } = parseArgs(process.argv);
  if (rutas.length === 0) {
    console.error('Indique al menos una ruta, por ejemplo: / y /biblioteca/');
    process.exit(2);
  }
  const dir = path.join(__dirname, '..', out);
  fs.mkdirSync(dir, { recursive: true });

  const realPort = await startServer(port);
  const base = BASE_PATH.replace(/\/$/, '');
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width, height }, colorScheme: theme });
  const errores = [];

  for (const ruta of rutas) {
    const page = await context.newPage();
    page.on('console', (m) => {
      if (m.type() === 'error') errores.push(`[${ruta}] consola: ${m.text()}`);
    });
    page.on('pageerror', (e) => errores.push(`[${ruta}] excepción: ${e.message}`));
    const url = `http://127.0.0.1:${realPort}${base}${ruta}`;
    const res = await page.goto(url, { waitUntil: 'networkidle', timeout: 30000 });
    const nombre = ruta === '/' ? 'inicio' : ruta.replace(/[^a-z0-9]+/gi, '_').replace(/^_|_$/g, '');
    const archivo = path.join(dir, `${theme}_w${width}_${nombre}.png`);
    await page.screenshot({ path: archivo, fullPage: true });
    console.log(`✓ HTTP ${res.status()} · ${ruta} → ${path.relative(process.cwd(), archivo)}`);
    await page.close();
  }

  console.log(errores.length ? `\nErrores de navegador (${errores.length}):\n${errores.join('\n')}` : '\nSin errores de navegador.');
  await browser.close();
  process.exit(errores.length ? 1 : 0);
})().catch((e) => {
  console.error('Error fatal:', e);
  process.exit(1);
});
