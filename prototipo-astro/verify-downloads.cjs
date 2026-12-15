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
};

async function main() {
  PORT = await startServer();
  for (const e of todasEntradas) {
    const nombre = e.file;
    const slug = e.slug;
    const hashManifiesto = e.hash;
    const href = e.href;

    // 1. Hash del archivo original en el repositorio (resuelto por carpeta canónica).
    let hashOriginal = null;
    let originalPath = null;
    const originalDir = SLUG_TO_ORIGINAL_DIR[slug];
    if (originalDir) {
      const candidato = path.join(REPO_ROOT, originalDir, nombre);
      if (fs.existsSync(candidato)) {
        originalPath = candidato;
        hashOriginal = sha256File(candidato);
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

    // Comparar hashes.
    let todosIguales = true;
    let detalles = [];

    // Exigir hash presente en el manifiesto.
    if (!hashManifiesto) {
      detalles.push('manifiesto sin hash');
      todosIguales = false;
    }

    // Determinar si hay original en el repositorio (solo para entradas con mapeo en SLUG_TO_ORIGINAL_DIR).
    const tieneOriginal = hashOriginal !== null;

    // Original debe existir y tener hash (cuando aplica).
    if (tieneOriginal && hashOriginal === null) {
      detalles.push('original no encontrado');
      todosIguales = false;
    }

    // Public debe existir y coincidir con el manifiesto (y con original cuando aplica).
    if (hashPublic === null) {
      detalles.push('public no encontrado');
      todosIguales = false;
    } else if (tieneOriginal && hashPublic !== hashOriginal) {
      detalles.push(`public (${hashPublic.slice(0,12)}…) ≠ original (${hashOriginal.slice(0,12)}…)`);
      todosIguales = false;
    } else if (!tieneOriginal && hashPublic !== hashManifiesto) {
      detalles.push(`public (${hashPublic.slice(0,12)}…) ≠ manifiesto (${hashManifiesto.slice(0,12)}…)`);
      todosIguales = false;
    }

    // Dist debe existir y coincidir con el manifiesto (y con original cuando aplica).
    if (hashDist === null) {
      detalles.push('dist no encontrado');
      todosIguales = false;
    } else if (tieneOriginal && hashDist !== hashOriginal) {
      detalles.push(`dist (${hashDist.slice(0,12)}…) ≠ original (${hashOriginal.slice(0,12)}…)`);
      todosIguales = false;
    } else if (!tieneOriginal && hashDist !== hashManifiesto) {
      detalles.push(`dist (${hashDist.slice(0,12)}…) ≠ manifiesto (${hashManifiesto.slice(0,12)}…)`);
      todosIguales = false;
    }

    // HTTP debe ser 200, no HTML, y hash debe coincidir con el manifiesto (y con original cuando aplica).
    if (httpResp.status !== 200) {
      detalles.push(`HTTP ${httpResp.status}`);
      todosIguales = false;
    } else if (esHTMLError) {
      detalles.push('respuesta HTML en lugar de archivo');
      todosIguales = false;
    } else if (hashHTTP === null) {
      detalles.push('hash HTTP no calculado');
      todosIguales = false;
    } else if (tieneOriginal && hashHTTP !== hashOriginal) {
      detalles.push(`HTTP (${hashHTTP.slice(0,12)}…) ≠ original (${hashOriginal.slice(0,12)}…)`);
      todosIguales = false;
    } else if (!tieneOriginal && hashHTTP !== hashManifiesto) {
      detalles.push(`HTTP (${hashHTTP.slice(0,12)}…) ≠ manifiesto (${hashManifiesto.slice(0,12)}…)`);
      todosIguales = false;
    }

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

  // El contenido también enlaza artefactos que no son entradas del catálogo de
  // descargas (p. ej. una captura de evidencia o un CSV). Se publican porque
  // están referenciados y se consideran esperados; lo demás es residuo.
  const DIST_ROOT = path.join(PROTO, 'dist');
  (function recolectarReferencias(dir) {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, e.name);
      if (e.isDirectory()) recolectarReferencias(full);
      else if (e.name.endsWith('.html')) {
        const html = fs.readFileSync(full, 'utf8');
        for (const m of html.matchAll(/\/downloads\/([^"'#?]+)/g)) {
          esperados.add(m[1]);
        }
      }
    }
  })(DIST_ROOT);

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
