#!/usr/bin/env node
/**
 * Comprobador HTML estricto — Awesome TIA Portal.
 *
 * Recorre TODOS los archivos HTML de dist/ y valida, desde la URL pública real
 * de cada página (sin añadir prefijos artificialmente):
 *   - HTTP 200 en la página y en cada destino interno (cualquier código != 200
 *     falla, no solo 404).
 *   - Cada enlace interno está dentro de la base de GitHub Pages
 *     (`/awesome-tia-portal/`); un destino fuera de la base es defecto.
 *   - IDs únicos por página.
 *   - Anclas internas (misma página y entre páginas) resuelven a un ID existente.
 *   - Recursos (CSS, JS, imágenes) y descargas resuelven a 200.
 *   - Registro de rutas: cada ruta registrada como disponible resuelve a 200,
 *     aunque no esté enlazada desde otras páginas.
 *
 * Pruebas negativas mediante fixtures aislados (atravesan el mismo validador
 * que el portal real, sin lógica especial para forzar el paso):
 *   1. Enlace sin ruta base.
 *   2. Enlace con ruta base duplicada.
 *   3. Enlace inexistente.
 *   4. Ancla inexistente en otra página.
 *   5. Descarga inexistente.
 *   6. Respuesta HTTP 500 real (servida por el servidor de pruebas).
 *
 * Pruebas positivas: enlaces y anclas válidos que NO deben marcar defecto.
 *
 * Uso (desde prototipo-astro/):
 *     node check-html.cjs
 * Sale con código 0 si no hay defectos, 1 si los hay.
 */
'use strict';

const http = require('http');
const fs = require('fs');
const path = require('path');
const { URL } = require('url');

const { server: testServer, startServer, BASE } = require('./test-server.cjs');
const DIST = path.join(__dirname, 'dist');
const HOST = 'localhost';
let PORT = 0; // se asigna al iniciar (puerto disponible, AUD17-06)
let PUBLIC_ROOT = ''; // se fija al conocer el puerto real del servidor

let passed = 0;
let failed = 0;
const defects = [];

function log(status, test, detail = '') {
  const mark = status === 'PASS' ? '✓' : '✗';
  console.log(`${mark} ${test}${detail ? ' — ' + detail : ''}`);
  if (status === 'PASS') passed++; else failed++;
  defects.push({ status, test, detail });
}

// ---------- Utilidades de resolución (URL pública real, sin prefijos artificiales) ----------

function publicUrlFor(pagePath) {
  try {
    return new URL(pagePath, PUBLIC_ROOT).href;
  } catch (e) {
    return null;
  }
}

function resolveUrl(href, pagePath) {
  try {
    return new URL(href, PUBLIC_ROOT + pagePath).href;
  } catch (e) {
    return null;
  }
}

function pathnameOf(publicUrl) {
  try {
    return new URL(publicUrl).pathname;
  } catch (e) {
    return null;
  }
}

function isInBase(publicUrl) {
  const p = pathnameOf(publicUrl);
  return p === BASE || p === BASE.slice(0, -1) || p.startsWith(BASE);
}

// Página HTML de dist asociada a una URL pública (contención dentro de dist comprobada en test-server).
function distFileFor(publicUrl) {
  const p = pathnameOf(publicUrl);
  if (!p || (!p.startsWith(BASE) && p !== BASE && p !== BASE.slice(0, -1)))
    return null;
  let rel = p === BASE || p === BASE.slice(0, -1) ? 'index.html' : p.slice(BASE.length - 1);
  if (rel.endsWith('/')) rel = rel + 'index.html';
  const filePath = path.join(DIST, rel);
  try {
    if (fs.statSync(filePath).isFile()) return filePath;
  } catch (e) {
    return null;
  }
  return null;
}

// ---------- Petición HTTP al servidor de pruebas (reproduce GitHub Pages) ----------

function fetchPublic(publicUrl) {
  return new Promise((resolve) => {
    const u = new URL(publicUrl);
    const req = http.get(
      { hostname: HOST, port: PORT, path: u.pathname + u.search, timeout: 10000 },
      (res) => {
        let d = '';
        res.on('data', (c) => (d += c));
        res.on('end', () => resolve({ status: res.statusCode, body: d, headers: res.headers }));
      }
    );
    req.on('error', () => resolve({ status: 0, body: '' }));
    req.on('timeout', () => { req.destroy(); resolve({ status: 0, body: '' }); });
  });
}

// ---------- Extracción ----------

function extractLinks(html) {
  const links = [];
  const re = /<a\s+[^>]*href=["']([^"']+)["'][^>]*>/gi;
  let m;
  while ((m = re.exec(html)) !== null) links.push(m[1]);
  return links;
}

function extractIds(html) {
  const ids = [];
  const re = /id=["']([^"']+)["']/gi;
  let m;
  while ((m = re.exec(html)) !== null) ids.push(m[1]);
  return ids;
}

function extractResources(html) {
  const res = [];
  const re = /<(img|script|link)\b[^>]*?(?:src|href)=["']([^"']+)["']/gi;
  let m;
  while ((m = re.exec(html)) !== null) {
    if (m[2] && !m[2].startsWith('data:')) res.push(m[2]);
  }
  return res;
}

function extractDownloadLinks(html) {
  const dl = [];
  const re = /<a\s+[^>]*href=["']([^"']*downloads[^"']*)["'][^>]*>/gi;
  let m;
  while ((m = re.exec(html)) !== null) dl.push(m[1]);
  return dl;
}

function extractAnchors(html) {
  const anchors = [];
  const re = /<a\s+[^>]*href=["']([^"']*#([^"']*))["'][^>]*>/gi;
  let m;
  while ((m = re.exec(html)) !== null) {
    const full = m[1];
    const hash = m[2];
    const pagePart = full.split('#')[0];
    anchors.push({ pagePart, hash, full });
  }
  return anchors;
}

// ---------- Comprobación de un enlace (misma lógica para páginas y fixtures) ----------

async function checkLink(href, pagePath) {
  if (
    href.startsWith('#') ||
    href.startsWith('http://') ||
    href.startsWith('https://') ||
    href.startsWith('mailto:') ||
    href.startsWith('tel:') ||
    href.startsWith('javascript:')
  ) {
    return null; // externo o ancla de misma página
  }
  const resolved = resolveUrl(href, pagePath);
  if (!resolved) {
    return `No se pudo resolver "${href}" desde ${pagePath}`;
  }
  if (!isInBase(resolved)) {
    return `Enlace fuera de la base de GitHub Pages: ${href} -> ${resolved}`;
  }
  // Fuente de verdad: respuesta HTTP real del servidor (AUD17-05).
  const res = await fetchPublic(resolved);
  if (res.status !== 200) {
    if (res.status === 404) {
      return `Enlace inexistente: ${href} -> ${resolved}`;
    }
    return `HTTP ${res.status} en ${href} -> ${resolved}`;
  }
  // Si el enlace lleva ancla, verifica que el ID exista en la página destino.
  const hashIdx = href.indexOf('#');
  if (hashIdx !== -1 && hashIdx < href.length - 1) {
    const hash = href.slice(hashIdx + 1);
    const body = res.body || '';
    if (!body.includes(`id="${hash}"`) && !body.includes(`id='${hash}'`)) {
      return `Ancla #${hash} no encontrada en ${resolved}`;
    }
  }
  return null;
}

// ---------- Comprobación de una página completa ----------

async function checkPage(pagePath, html) {
  // Título
  if (!/<title[^>]*>[\s\S]*?<\/title>/i.test(html)) {
    log('FAIL', `${pagePath} título`, '<title> ausente');
  } else {
    log('PASS', `${pagePath} tiene <title>`);
  }

  // Contar encabezados reales, no cadenas dentro de scripts o comentarios.
  const headingHtml = html.replace(/<!--[\s\S]*?-->/g, '').replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, '');
  const h1Count = (headingHtml.match(/<h1(?:\s[^>]*|)>/gi) || []).length;
  log(h1Count === 1 ? 'PASS' : 'FAIL', `${pagePath} h1`, `${h1Count} encabezados (esperado: 1)`);

  // IDs duplicados
  const ids = extractIds(html);
  const dupes = ids.filter((id, i) => ids.indexOf(id) !== i);
  if (dupes.length > 0) {
    log('FAIL', `${pagePath} IDs duplicados`, dupes.join(', '));
  } else {
    log('PASS', `${pagePath} IDs únicos (${ids.length})`);
  }

  // Enlaces internos
  const links = extractLinks(html);
  let internalChecked = 0, internalBroken = 0;
  for (const href of links) {
    const defect = await checkLink(href, pagePath);
    if (defect) {
      internalBroken++;
      log('FAIL', `${pagePath} → ${href}`, defect);
    } else {
      internalChecked++;
    }
  }
  log(
    internalBroken === 0 ? 'PASS' : 'FAIL',
    `${pagePath} enlaces internos`,
    `${internalChecked} revisados, ${internalBroken} rotos`
  );

  // Recursos
  const resources = extractResources(html);
  let resBroken = 0;
  for (const resUrl of resources) {
    const resolved = resolveUrl(resUrl, pagePath);
    if (!resolved || !isInBase(resolved)) {
      resBroken++;
      log('FAIL', `${pagePath} recurso ${resUrl}`, `fuera de base o no resoluble`);
      continue;
    }
    const fres = await fetchPublic(resolved);
    if (fres.status !== 200) {
      resBroken++;
      log('FAIL', `${pagePath} recurso ${resUrl}`, `HTTP ${fres.status}`);
    }
  }
  log(
    resBroken === 0 ? 'PASS' : 'FAIL',
    `${pagePath} recursos`,
    `${resources.length} revisados, ${resBroken} rotos`
  );

  // Descargas
  const downloads = extractDownloadLinks(html);
  let dlBroken = 0;
  for (const dl of downloads) {
    const resolved = resolveUrl(dl, pagePath);
    if (!resolved || !isInBase(resolved)) {
      dlBroken++;
      log('FAIL', `${pagePath} descarga ${dl}`, `fuera de base`);
      continue;
    }
    const file = distFileFor(resolved);
    if (!file) {
      dlBroken++;
      log('FAIL', `${pagePath} descarga inexistente ${dl}`, `-> ${resolved}`);
      continue;
    }
    const dres = await fetchPublic(resolved);
    if (dres.status !== 200) {
      dlBroken++;
      log('FAIL', `${pagePath} descarga ${dl}`, `HTTP ${dres.status}`);
    }
  }
  log(
    dlBroken === 0 ? 'PASS' : 'FAIL',
    `${pagePath} descargas`,
    `${downloads.length} revisadas, ${dlBroken} rotas`
  );

  // Anclas internas (misma página y entre páginas)
  const anchors = extractAnchors(html);
  let brokenAnchors = 0;
  const allIds = new Set(ids);
  for (const { pagePart, hash } of anchors) {
    if (!hash) continue;
    const targetPage = pagePart || pagePath;
    let targetHtml = null;
    if (targetPage === pagePath) {
      targetHtml = html;
    } else {
      const tResolved = resolveUrl(targetPage, pagePath);
      if (tResolved && isInBase(tResolved)) {
        const tFile = distFileFor(tResolved);
        if (tFile) targetHtml = fs.readFileSync(tFile, 'utf8');
      }
    }
    if (!targetHtml) {
      brokenAnchors++;
      log('FAIL', `${pagePath} ancla #${hash}`, `página destino no resoluble: ${targetPage}`);
      continue;
    }
    const hasId = targetHtml.includes(`id="${hash}"`) || targetHtml.includes(`id='${hash}'`);
    if (!hasId) {
      brokenAnchors++;
      log('FAIL', `${pagePath} ancla #${hash}`, `ID no encontrado en ${targetPage}`);
    }
  }
  log(
    brokenAnchors === 0 ? 'PASS' : 'FAIL',
    `${pagePath} anclas internas`,
    `${anchors.length} revisadas, ${brokenAnchors} rotas`
  );
}

// ---------- Registro de rutas (rutas disponibles aunque no estén enlazadas) ----------

function loadAvailableRoutes() {
  const routesPath = path.join(__dirname, 'src', 'lib', 'routes.ts');
  let text = '';
  try {
    text = fs.readFileSync(routesPath, 'utf8');
  } catch (e) {
    return [];
  }
  const navStart = text.indexOf('export const NAVIGATION: RouteEntry[] = [');
  if (navStart === -1) return [];
  const navEnd = text.indexOf('];', navStart);
  const block = text.slice(navStart, navEnd + 2);
  const routes = [];
  // Separa entradas por llaves de cierre seguidas de coma.
  const entryRe = /path:\s*'([^']+)'[\s\S]*?status:\s*'([^']+)'/g;
  let m;
  while ((m = entryRe.exec(block)) !== null) {
    if (m[2] === 'available') routes.push(m[1]);
  }
  return routes;
}

async function checkRegisteredRoutes() {
  const routes = loadAvailableRoutes();
  let broken = 0;
  for (const routePath of routes) {
    const resolved = resolveUrl(routePath, '/');
    if (!resolved || !isInBase(resolved)) {
      broken++;
      log('FAIL', `Ruta registrada ${routePath}`, `fuera de base o no resoluble`);
      continue;
    }
    const file = distFileFor(resolved);
    if (!file) {
      broken++;
      log('FAIL', `Ruta registrada ${routePath}`, `página no generada en dist`);
      continue;
    }
    const res = await fetchPublic(resolved);
    if (res.status !== 200) {
      broken++;
      log('FAIL', `Ruta registrada ${routePath}`, `HTTP ${res.status}`);
    } else {
      log('PASS', `Ruta registrada ${routePath}`, `HTTP 200`);
    }
  }
  return { total: routes.length, broken };
}

// ---------- Pruebas negativas y positivas mediante fixtures ----------

async function runFixtures() {
  console.log('\n--- Pruebas de fixtures (positivas y negativas) ---');
  const pagePath = '/awesome-tia-portal/fixtures/fixture.html';
  let negFailed = 0;
  let posFailed = 0;

  const negativeCases = [
    {
      name: '1. Enlace sin ruta base',
      href: '/biblioteca/',
      expectDefect: /fuera de la base/,
    },
    {
      name: '2. Enlace con ruta base duplicada',
      href: '/awesome-tia-portal/awesome-tia-portal/biblioteca/',
      expectDefect: /inexistente|fuera de la base/,
    },
    {
      name: '3. Enlace inexistente',
      href: '/awesome-tia-portal/no-existe/',
      expectDefect: /inexistente/,
    },
    {
      name: '4. Ancla inexistente en otra página',
      href: '/awesome-tia-portal/biblioteca/#no-existe',
      expectDefect: /no-existe/,
    },
    {
      name: '5. Descarga inexistente',
      href: '/awesome-tia-portal/downloads/no-existe/fichero.xml',
      expectDefect: /inexistente/,
    },
    {
      name: '6. Respuesta HTTP 500 real',
      href: '/awesome-tia-portal/error500',
      expectDefect: /HTTP 500/,
    },
  ];

  for (const c of negativeCases) {
    const defect = await checkLink(c.href, pagePath);
    const detected = defect !== null && c.expectDefect.test(defect);
    if (detected) {
      log('PASS', `Negativa "${c.name}" detectada`, defect);
    } else {
      negFailed++;
      log('FAIL', `Negativa "${c.name}" NO detectada`, defect || '(sin defecto)');
    }
  }

  const positiveCases = [
    {
      name: 'Enlace válido a página existente',
      href: '/awesome-tia-portal/biblioteca/',
    },
    {
      name: 'Ancla válida existente en otra página',
      href: '/awesome-tia-portal/biblioteca/#main-content',
    },
  ];
  for (const c of positiveCases) {
    const defect = await checkLink(c.href, pagePath);
    if (defect === null) {
      log('PASS', `Positiva "${c.name}" aceptada`);
    } else {
      posFailed++;
      log('FAIL', `Positiva "${c.name}" rechazada erróneamente`, defect);
    }
  }

  console.log(
    `Fixtures negativas: ${negativeCases.length - negFailed}/${negativeCases.length} detectadas | `
    + `Fixtures positivas: ${positiveCases.length - posFailed}/${positiveCases.length} aceptadas`
  );
  return negFailed + posFailed;
}

// ---------- Main ----------

(async () => {
  // Iniciar servidor de pruebas (puerto disponible, reproduce GitHub Pages).
  PORT = await startServer();
  PUBLIC_ROOT = `http://${HOST}:${PORT}`;

  try {
    // Recopilar HTML de dist/
    const htmlFiles = [];
    function collect(dir) {
      for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, e.name);
        if (e.isDirectory()) collect(full);
        else if (e.name.endsWith('.html')) htmlFiles.push(full);
      }
    }
    collect(DIST);

    console.log(`=== COMPROBADOR HTML ESTRICTO — ${htmlFiles.length} archivos en dist/ ===\n`);

    for (const file of htmlFiles) {
      const rel = path.relative(DIST, file).replace(/\\/g, '/');
      const pagePath = BASE + rel.replace(/index\.html$/, '').replace(/\/$/, '') || '/';
      const html = fs.readFileSync(file, 'utf8');
      await checkPage(pagePath, html);
    }

    // Registro de rutas.
    console.log('\n--- Registro de rutas ---');
    const routeResult = await checkRegisteredRoutes();

    // Fixtures.
    const fixtureFailures = await runFixtures();

    console.log(`\n=== RESUMEN: ${passed} PASS, ${failed} FAIL ===`);
    const totalFail = failed + fixtureFailures;
    if (totalFail > 0) {
      console.log('\nDefectos detectados:');
      defects.filter((d) => d.status === 'FAIL').forEach((d) =>
        console.log('- ' + d.test + (d.detail ? ': ' + d.detail : ''))
      );
      process.exit(1);
    }
    process.exit(0);
  } finally {
    testServer.close();
  }
})();
