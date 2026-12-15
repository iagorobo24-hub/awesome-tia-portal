#!/usr/bin/env node
/**
 * Regresión de enlaces internos — RES01 (WEB13.0).
 *
 * Verifica que el generador de contenido transforma los enlaces relativos de los
 * README originales en rutas canónicas del portal y que, tras la construcción,
 * no existe ningún enlace interno roto.
 *
 * Uso (desde prototipo-astro/):
 *     node scripts/regresion-enlaces-internos.cjs
 *
 * Sale con código 0 si todo pasa, 1 si hay alguna regresión.
 */
'use strict';

const { execFileSync, execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const PROTO = path.resolve(__dirname, '..');
const GENERATED = path.join(PROTO, 'src', 'content', 'docs');

let failures = 0;

function log(status, msg) {
  const mark = status === 'OK' ? '✓' : '✗';
  console.log(`${mark} ${msg}`);
  if (status !== 'OK') failures++;
}

// 1. Regenerar contenido determinísticamente desde los README originales.
try {
  execFileSync('python', ['scripts/generate-content-from-readmes.py'], {
    cwd: PROTO,
    stdio: 'pipe',
  });
  log('OK', 'Contenido regenerado desde README originales');
} catch (e) {
  log('FAIL', `Error al regenerar contenido: ${e.message}`);
  process.exit(1);
}

// 2. Verificar que ningún fichero generado conserva rutas relativas rotas
//    tipo "../../../../" ni apunta a MATRIZ-TRAZABILIDAD.md sin transformar.
const mdFiles = fs.readdirSync(GENERATED).filter((f) => f.endsWith('.md'));
let archivosConRutasRotas = 0;
let enlacesMatrizSinTransformar = 0;

for (const file of mdFiles) {
  const content = fs.readFileSync(path.join(GENERATED, file), 'utf-8');
  if (/\.\.\/\.\.\/\.\.\/\.\.\//.test(content)) {
    archivosConRutasRotas++;
    log('FAIL', `${file} conserva ruta relativa "../"`);
  }
  if (/MATRIZ-TRAZABILIDAD\.md/.test(content)) {
    enlacesMatrizSinTransformar++;
    log('FAIL', `${file} aún apunta a MATRIZ-TRAZABILIDAD.md sin transformar`);
  }
}

if (archivosConRutasRotas === 0) log('OK', 'Ningún fichero generado conserva rutas "../../../../"');
if (enlacesMatrizSinTransformar === 0) log('OK', 'Todos los enlaces a MATRIZ-TRAZABILIDAD.md están transformados');

// 3. Construir el portal.
try {
  execFileSync(process.execPath, [path.join(PROTO, 'node_modules', 'astro', 'astro.js'), 'build'], {
    cwd: PROTO,
    stdio: 'pipe',
  });
  log('OK', 'Construcción Astro completada');
} catch (e) {
  log('FAIL', `Error en astro build: ${e.message}`);
  process.exit(1);
}

// 4. Ejecutar el comprobador exhaustivo de HTML y exigir cero enlaces rotos.
let checkOutput;
try {
  checkOutput = execSync('node check-html.cjs', { cwd: PROTO, stdio: 'pipe' }).toString('utf-8');
  log('OK', 'check-html.cjs ejecutado');
} catch (e) {
  checkOutput = e.stdout ? e.stdout.toString('utf-8') : '';
  log('FAIL', `check-html.cjs finalizó con errores`);
}

const resumen = checkOutput.match(/RESUMEN:\s*(\d+)\s*PASS,\s*(\d+)\s*FAIL/);
const pass = resumen ? Number(resumen[1]) : 0;
const fail = resumen ? Number(resumen[2]) : NaN;
console.log(`   Resultado check-html: ${pass} PASS, ${fail} FAIL`);

const enlacesRotos = (checkOutput.match(/enlace roto/g) || []).length;
if (enlacesRotos > 0) {
  log('FAIL', `${enlacesRotos} enlace(s) interno(s) roto(s) detectado(s)`);
} else {
  log('OK', 'Cero enlaces internos rotos');
}

// 5. Veredicto final.
console.log('\n--- Veredicto de regresión ---');
if (failures === 0 && enlacesRotos === 0 && fail === 0) {
  console.log('REGRESIÓN SUPERADA: enlaces internos sin roturas.');
  process.exit(0);
} else {
  console.log('REGRESIÓN DETECTADA: revisar los fallos indicados.');
  process.exit(1);
}
