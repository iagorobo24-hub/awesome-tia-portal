#!/usr/bin/env node
/**
 * Verificación independiente de integridad de descargas (FINAL08).
 *
 * Compara SHA-256 de bytes reales de cada archivo autorizado a través de:
 *   1. Original (repositorio fuente, carpeta por encima de prototipo-astro/)
 *   2. Public (prototipo-astro/public/downloads/)
 *   3. Dist (prototipo-astro/dist/downloads/)
 *   4. Respuesta HTTP (servidor de pruebas, acumulada vía Buffer, sin conversión a texto)
 *
 * Rechaza respuestas HTML sustituidas por descargas.
 * Incluye prueba negativa real de contenido modificado con HTTP 200 (usando archivo sintético,
 * sin modificar artefactos distribuibles).
 *
 * Uso: node verify-downloads.cjs [--server PORT]
 */

'use strict';

const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { startServer, BASE } = require('./test-server.cjs');

// Ruta base del repositorio: directorio padre de prototipo-astro/
const REPO_ROOT = path.join(__dirname, '..');
const PROTO = __dirname;
const PUBLIC = path.join(PROTO, 'public', 'downloads');
const DIST = path.join(PROTO, 'dist', 'downloads');
const MANIFEST = path.join(PROTO, 'src', 'assets', 'downloads-manifest.json');

// El propio verificador arranca el servidor de pruebas (mismo que check-html.cjs)
// para no depender de un proceso externo ni de un puerto fijo.
let PORT = null;

let passed = 0;
let failed = 0;
const defects = [];

function log(status, test, detail = '') {
  const mark = status === 'PASS' ? '✓' : '✗';
  console.log(`${mark} ${test}${detail ? ' — ' + detail : ''}`);
  if (status === 'PASS') passed++; else failed++;
  defects.push({ status, test, detail });
}

function sha256Buffer(data) {
  return crypto.createHash('sha256').update(data).digest('hex');
}

function sha256File(filePath) {
  try {
    const data = fs.readFileSync(filePath);
    return crypto.createHash('sha256').update(data).digest('hex');
  } catch (e) {
    return null;
  }
}

function fetchPublic(urlPath) {
  return new Promise((resolve) => {
    const u = new URL(urlPath, `http://localhost:${PORT}`);
    const chunks = [];
    const req = http.get(
      { hostname: 'localhost', port: PORT, path: u.pathname + u.search, timeout: 10000 },
      (res) => {
        res.on('data', (c) => chunks.push(c));
        res.on('end', () => {
          const body = Buffer.concat(chunks);
          resolve({ status: res.statusCode, body, headers: res.headers });
        });
      }
    );
    req.on('error', () => resolve({ status: 0, body: Buffer.alloc(0) }));
    req.on('timeout', () => { req.destroy(); resolve({ status: 0, body: Buffer.alloc(0) }); });
  });
}

// Cargar manifiesto.
let manifest;
try {
  manifest = JSON.parse(fs.readFileSync(MANIFEST, 'utf8'));
} catch (e) {
  console.log(`✗ No se pudo leer el manifiesto: ${e.message}`);
  process.exit(1);
}

// Recopilar todas las entradas del manifiesto.
const todasEntradas = [];
for (const [slug, entries] of Object.entries(manifest)) {
  for (const e of entries) {
    todasEntradas.push({ ...e, slug });
  }
}

console.log(`=== VERIFICACIÓN DE DESCARGAS — ${todasEntradas.length} archivos ===\n`);

// Mapeo de slug a carpeta original en el repositorio (según estructura real).
const SLUG_TO_ORIGINAL_DIR = {
  'fc-escalado': 'bloques-de-funcion/fc-escalado',
  'fb-alarmlatch': 'bloques-de-funcion/fb-alarm-latch',
  'udt-alarm': 'tipos-de-datos/udt-alarm',
  'udt-analoginput': 'tipos-de-datos/udt-analog-input',
  'udt-drive': 'tipos-de-datos/udt-drive',
  'udt-motor': 'tipos-de-datos/udt-motor',
  'udt-valve': 'tipos-de-datos/udt-valve',
  'pantalla-alarmas': 'hmi/pantalla-alarmas',
};

function hashDefects({expected, original, required, publicHash, distHash, httpHash, status, html}) {
  const details = [];
  if (typeof expected !== 'string' || !/^[a-f0-9]{64}$/.test(expected)) details.push('hash de manifiesto inválido');
  if (required && (!original || original !== expected)) details.push('original ausente o distinto del manifiesto');
  if (!publicHash || publicHash !== expected) details.push('public ausente o distinto del manifiesto');
  if (!distHash || distHash !== expected) details.push('dist ausente o distinto del manifiesto');
  if (status !== 200 || html || !httpHash || httpHash !== expected) details.push('HTTP inválido o distinto del manifiesto');
  return details;
}

async function main() {
  const assert = require('node:assert/strict');
  const hash = sha256Buffer(Buffer.from('fixture'));
  const other = sha256Buffer(Buffer.from('alterado'));
  const valid = {expected: hash, original: hash, required: true, publicHash: hash, distHash: hash, httpHash: hash, status: 200, html: false};
  assert.deepEqual(hashDefects(valid), []);
  for (const change of [{original: null}, {expected: other}, {publicHash: other}, {distHash: other}, {httpHash: other}, {html: true}, {status: 404}]) {
    assert.ok(hashDefects({...valid, ...change}).length, 'Regresión de integridad no detectada: ' + JSON.stringify(change));
  }
  assert.deepEqual(hashDefects({...valid, required: false, original: null}), []);
  console.log('Regresiones de comparación de hashes: OK');
  PORT = await startServer();
  const manifestBytes = fs.readFileSync(MANIFEST);
  const servedManifest = await fetchPublic(BASE.replace(/\/$/, '') + '/downloads-manifest.json');
  if (servedManifest.status !== 200 || !servedManifest.body.equals(manifestBytes) ||
      !fs.readFileSync(path.join(PROTO, 'dist', 'downloads-manifest.json')).equals(manifestBytes)) {
    log('FAIL', 'Manifiesto servido', 'dist o HTTP difieren del manifiesto generado');
  } else {
    log('PASS', 'Manifiesto servido', 'bytes idénticos');
  }
  const licenseBytes = fs.readFileSync(path.join(REPO_ROOT, 'LICENSE'));
  const servedLicense = await fetchPublic(BASE.replace(/\/$/, '') + '/LICENSE.txt');
  const distLicense = path.join(PROTO, 'dist', 'LICENSE.txt');
  if (servedLicense.status !== 200 || !servedLicense.body.equals(licenseBytes) ||
      !fs.existsSync(distLicense) || !fs.readFileSync(distLicense).equals(licenseBytes)) {
    log('FAIL', 'Licencia servida', 'dist o HTTP difieren de LICENSE');
  } else {
    log('PASS', 'Licencia servida', 'bytes idénticos');
  }
  for (const file of ['THIRD-PARTY-NOTICES.txt', 'THIRD-PARTY-BUNDLED.txt']) {
    const local = path.join(PROTO, 'dist', file);
    const served = await fetchPublic(BASE.replace(/\/$/, '') + '/' + file);
    if (!fs.existsSync(local) || fs.statSync(local).size === 0 || served.status !== 200 || !served.body.equals(fs.readFileSync(local))) {
      log('FAIL', 'Aviso servido: ' + file, 'dist o HTTP incorrectos');
    } else log('PASS', 'Aviso servido: ' + file, 'bytes idénticos');
  }
  const socialSource = fs.readFileSync(path.join(REPO_ROOT, 'docs/img/social-preview.png'));
  const socialPublic = await fetchPublic(BASE.replace(/\/$/, '') + '/docs/img/social-preview.png');
  const socialDist = path.join(PROTO, 'dist', 'docs/img/social-preview.png');
  const expectedSocialHash = 'a54e35af6b41b1cd28b90154e1ee07c3980978f78ce98ed2f055e5d8d7fed561';
  if (sha256Buffer(socialSource) !== expectedSocialHash || !fs.existsSync(socialDist) ||
      !fs.readFileSync(socialDist).equals(socialSource) || socialPublic.status !== 200 || !socialPublic.body.equals(socialSource)) {
    log('FAIL', 'Miniatura social', 'origen, dist o HTTP difieren de la revisión');
  } else log('PASS', 'Miniatura social', 'bytes revisados e idénticos');
  for (const e of todasEntradas) {
    const nombre = e.file;
    const slug = e.slug;
    const hashManifiesto = e.hash;
    const href = e.href;

    // Los únicos artefactos generados sin original individual son los ZIP
    // de composición revisada por build_download_packages.py.
    const generated = slug === 'paquetes-scl' && e.type === 'zip' &&
      ['fc-escalado-scl.zip', 'fb-alarmlatch-scl.zip', 'awesome-tia-portal-scl-inicial.zip'].includes(nombre);
    const originalDir = SLUG_TO_ORIGINAL_DIR[slug];
    let hashOriginal = null;
    if (!generated && originalDir && typeof e.source === 'string') {
      const candidate = path.resolve(REPO_ROOT, e.source);
      const parent = path.resolve(REPO_ROOT, originalDir);
      if (candidate.startsWith(parent + path.sep) && path.basename(candidate) === nombre &&
          fs.existsSync(candidate) && fs.realpathSync(candidate) === candidate) {
        const original = fs.readFileSync(candidate);
        const sanitized = ['fc-escalado', 'fb-alarmlatch'].includes(slug) &&
          nombre === 'evidencia-reimportacion-2026-12-10.json';
        if (sanitized) {
          // Validación independiente: los dos campos autorizados son las únicas
          // diferencias semánticas. El hash original y el público son distintos.
          const publicFile = path.join(PUBLIC, slug, nombre);
          if (e.transformation === 'redact-local-paths-v1' &&
              e.sourceHash === sha256Buffer(original) && fs.existsSync(publicFile) &&
              JSON.stringify(e.redactedFields) === JSON.stringify(['log', 'environment.project'])) {
            try {
              const expected = JSON.parse(original);
              if (typeof expected.log !== 'string' || typeof expected.environment?.project !== 'string') {
                throw new Error('Esquema original inválido');
              }
              expected.log = '[ruta local omitida]';
              expected.environment.project = '[ruta local omitida]';
              const published = fs.readFileSync(publicFile);
              require('node:assert/strict').deepEqual(JSON.parse(published), expected);
              hashOriginal = sha256Buffer(published);
            } catch {
              hashOriginal = null;
            }
          }
        } else if (!e.transformation && !e.sourceHash && !e.redactedFields) {
          hashOriginal = sha256Buffer(original);
        }
      }
    }

    // 2. Hash del archivo en public/.
    const publicPath = path.join(PUBLIC, slug, nombre);
    const hashPublic = sha256File(publicPath);

    // 3. Hash del archivo en dist/.
    const distPath = path.join(DIST, slug, nombre);
    const hashDist = sha256File(distPath);

    // 4. Respuesta HTTP (acumular vía Buffer, sin conversión a texto).
    const publicUrl = `${BASE.replace(/\/$/, '')}${href.startsWith('/') ? href : `/${href}`}`;
    const httpResp = await fetchPublic(publicUrl);
    let hashHTTP = null;
    let esHTMLError = false;
    if (httpResp.status === 200) {
      const contentType = httpResp.headers['content-type'] || '';
      if (contentType.includes('text/html')) {
        esHTMLError = true;
      } else {
        hashHTTP = sha256Buffer(httpResp.body);
      }
    }

    const tieneOriginal = !generated;
    const detalles = hashDefects({
      expected: hashManifiesto, original: hashOriginal, required: tieneOriginal,
      publicHash: hashPublic, distHash: hashDist, httpHash: hashHTTP,
      status: httpResp.status, html: esHTMLError,
    });
    if (!Number.isSafeInteger(e.size) || e.size < 0 ||
        httpResp.body.length !== e.size ||
        (fs.existsSync(publicPath) && fs.statSync(publicPath).size !== e.size) ||
        (fs.existsSync(distPath) && fs.statSync(distPath).size !== e.size)) {
      detalles.push('tamaño distinto del manifiesto');
    }
    const todosIguales = detalles.length === 0;

    const nombreTest = `${slug}/${nombre}`;
    if (todosIguales) {
      const sufijo = tieneOriginal ? ' (original, public, dist y HTTP)' : ' (public, dist y HTTP)';
      log('PASS', nombreTest, `SHA-256 coincide${sufijo}`);
    } else {
      log('FAIL', nombreTest, detalles.join(', '));
    }
  }

  // Prueba negativa real: contenido alterado con HTTP 200.
  // Crear archivo sintético donde lo sirve el servidor de pruebas (dist/),
  // NO en public/ ni modificando artefactos originales del repositorio.
  const testDir = path.join(DIST, 'fc-escalado');
  const originalFile = path.join(testDir, 'FC_Escalado.scl');
  const alteredFile = path.join(testDir, 'FC_Escalado_ALTERADO.scl');

  if (fs.existsSync(originalFile)) {
    const originalContent = fs.readFileSync(originalFile);
    const hashReferencia = sha256Buffer(originalContent);
    const alteredContent = Buffer.concat([originalContent, Buffer.from('# CAMBIO DE PRUEBA NEGATIVA\n')]);
    fs.writeFileSync(alteredFile, alteredContent);

    const httpRespAlt = await fetchPublic(
      `${BASE.replace(/\/$/, '')}/downloads/fc-escalado/FC_Escalado_ALTERADO.scl`
    );
    let alteradoDetectado = false;
    if (httpRespAlt.status === 200) {
      const hashAlt = sha256Buffer(httpRespAlt.body);
      if (hashAlt !== hashReferencia) {
        alteradoDetectado = true;
        log('PASS', 'Prueba negativa: contenido alterado detectado', `HTTP 200 pero hash distinto (${hashAlt.slice(0,12)}… ≠ ${hashReferencia.slice(0,12)}…)`);
      } else {
        log('FAIL', 'Prueba negativa: contenido alterado NO detectado', `HTTP 200 y hash coincide (${hashAlt.slice(0,12)}…)`);
      }
    } else {
      log('FAIL', 'Prueba negativa: contenido alterado', `HTTP ${httpRespAlt.status} (esperado 200)`);
    }

    // Limpiar archivo sintético.
    try { fs.unlinkSync(alteredFile); } catch (e) {}
  } else {
    log('FAIL', 'Prueba negativa: no se encontró archivo original para crear prueba', originalFile);
  }

  // Verificar que no haya archivos inesperados en public/downloads o dist/downloads.
  // La comparación es por ruta relativa dentro de cada directorio: comparar una
  // ruta absoluta de dist/ contra el conjunto de public/ marcaba todo como extra.
  function listarArchivos(dir) {
    const archivos = [];
    function walk(d, rel = '') {
      for (const e of fs.readdirSync(d, { withFileTypes: true })) {
        const full = path.join(d, e.name);
        const relativo = rel ? `${rel}/${e.name}` : e.name;
        if (e.isDirectory()) walk(full, relativo);
        else archivos.push(relativo);
      }
    }
    walk(dir);
    return archivos;
  }

  const esperados = new Set(todasEntradas.map((e) => `${e.slug}/${e.file}`));

  // El manifiesto es el inventario completo; las referencias HTML no pueden
  // autorizar por sí mismas un archivo no inventariado.
  if (esperados.size !== todasEntradas.length) log('FAIL', 'Manifiesto', 'rutas duplicadas');

  const revisarDirectorio = (dir, etiqueta) => {
    for (const f of listarArchivos(dir)) {
      if (!esperados.has(f)) log('FAIL', `Archivo inesperado en ${etiqueta}`, f);
    }
    for (const f of esperados) {
      if (!fs.existsSync(path.join(dir, f))) log('FAIL', `Falta en ${etiqueta}`, f);
    }
  };
  revisarDirectorio(PUBLIC, 'public/downloads');
  revisarDirectorio(DIST, 'dist/downloads');

  console.log(`\n=== RESUMEN: ${passed} PASS, ${failed} FAIL ===`);
  if (failed > 0) {
    console.log('\nDefectos:');
    defects.filter((d) => d.status === 'FAIL').forEach((d) => console.log(`- ${d.test}: ${d.detail}`));
    process.exit(1);
  }
  process.exit(0);
}

main().catch((e) => {
  console.error('Error fatal:', e);
  process.exit(1);
});
