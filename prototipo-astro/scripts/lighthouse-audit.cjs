#!/usr/bin/env node
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { execFile } = require('node:child_process');
const { promisify } = require('node:util');
const { chromium } = require('playwright');
const { startServer, server, BASE } = require('../test-server.cjs');

const routes = {
  portada: '', biblioteca: 'biblioteca/', ficha: 'biblioteca/ficha/fc-escalado/',
  herramienta: 'herramientas/calculadora-analogica/', busqueda: 'buscar/',
  descargas: 'descargas/', diagramas: 'biblioteca/diagramas/',
  multimedia: 'demostraciones/',
  academia: 'aprender/', leccion: 'aprender/lecciones/tipos-datos/',
  laboratorio: 'herramientas/', temporizadores: 'herramientas/simulador-temporizadores/',
  ia: 'ia/', catalogoIA: 'ia/catalogo/', comparadorIA: 'ia/comparador/',
  comparador: 'biblioteca/comparar/?ids=fc-escalado,fb-alarmlatch', matriz: 'validacion/matriz/',
};
const output = path.join(__dirname, '..', 'reports', 'lighthouse');
const cli = path.join(__dirname, '..', 'node_modules', 'lighthouse', 'cli', 'index.js');
const run = promisify(execFile);

async function main() {
  fs.mkdirSync(output, { recursive: true });
  const port = await startServer();
  const failures = [];
  const summary = {};
  try {
    for (const [name, route] of Object.entries(routes)) {
      const file = path.join(output, name + '.json');
      try {
        await run(process.execPath, [
          cli, 'http://127.0.0.1:' + port + BASE + route,
          '--only-categories=performance,accessibility,best-practices,seo',
          '--output=json', '--output-path=' + file,
          '--chrome-flags=--headless --no-sandbox --disable-dev-shm-usage',
          '--quiet',
        ], { env: {...process.env, CHROME_PATH: chromium.executablePath()}, timeout: 180000, maxBuffer: 8 * 1024 * 1024 });
        const report = JSON.parse(fs.readFileSync(file, 'utf8'));
        if (report.runtimeError) throw Error(report.runtimeError.message);
        const scores = Object.fromEntries(Object.entries(report.categories).map(([k, v]) => [k, v.score]));
        if (Object.keys(scores).length !== 4 || Object.values(scores).some(x => !Number.isFinite(x))) throw Error('Missing Lighthouse category scores');
        summary[name] = { scores, bytes: report.audits['total-byte-weight']?.numericValue, lcpMs: report.audits['largest-contentful-paint']?.numericValue, cls: report.audits['cumulative-layout-shift']?.numericValue, version: report.lighthouseVersion };
        console.log(name, JSON.stringify(summary[name]));
        if(name==='ficha' && (!Number.isFinite(summary[name].cls) || summary[name].cls>0.1 || scores.performance<0.90)) throw Error('Ficha fuera del presupuesto: CLS <= 0.1 y rendimiento >= 90');
      } catch (error) {
        failures.push(name);
        console.error(name, error.message);
      }
    }
  } finally {
    server.close();
    fs.writeFileSync(path.join(output, 'summary.json'), JSON.stringify({summary, failures}, null, 2) + '\n');
  }
  if (failures.length) process.exitCode = 1;
}
main().catch(error => { console.error(error); process.exitCode = 1; });
