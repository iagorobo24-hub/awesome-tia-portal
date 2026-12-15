const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const { startServer, BASE: BASE_PATH } = require('./test-server.cjs');
const axeSource = require('axe-core');

const HOST = 'localhost';
let PORT = null;
let BASE = null;
const OUT = path.join(__dirname, 'accessibility');
fs.mkdirSync(OUT, { recursive: true });

// Páginas representativas de TODAS las secciones del portal (WEB01–WEB24).
const PAGES = [
  { name: 'portada', url: '/', group: 'principal' },
  { name: 'herramientas/calculadora-analogica', url: '/herramientas/calculadora-analogica/', group: 'herramientas' },
  { name: 'herramientas/conversor-numerico', url: '/herramientas/conversor-numerico/', group: 'herramientas' },
  { name: 'herramientas/explorador-bits', url: '/herramientas/explorador-bits/', group: 'herramientas' },
  { name: 'herramientas/calculadora-tiempos', url: '/herramientas/calculadora-tiempos/', group: 'herramientas' },
  { name: 'herramientas/direccionamiento', url: '/herramientas/direccionamiento/', group: 'herramientas' },
  { name: 'herramientas/generador-llamadas', url: '/herramientas/generador-llamadas/', group: 'herramientas' },
  { name: 'herramientas/generador-udt', url: '/herramientas/generador-udt/', group: 'herramientas' },
  { name: 'herramientas/tabla-variables', url: '/herramientas/tabla-variables/', group: 'herramientas' },
  { name: 'herramientas/maquina-estados', url: '/herramientas/maquina-estados/', group: 'herramientas' },
  { name: 'herramientas/asistente-alarmas', url: '/herramientas/asistente-alarmas/', group: 'herramientas' },
  { name: 'biblioteca', url: '/biblioteca/', group: 'biblioteca' },
  { name: 'biblioteca/ficha/fc-escalado', url: '/biblioteca/ficha/fc-escalado/', group: 'biblioteca' },
  { name: 'biblioteca/ficha/fb-alarmlatch', url: '/biblioteca/ficha/fb-alarmlatch/', group: 'biblioteca' },
  { name: 'dependencias', url: '/dependencias/', group: 'dependencias' },
  { name: 'descargas', url: '/descargas/', group: 'descargas' },
  { name: 'biblioteca/comparar', url: '/biblioteca/comparar/?ids=fc-escalado,fb-alarmlatch', group: 'biblioteca' },
  { name: 'biblioteca/ficha/udt-motor', url: '/biblioteca/ficha/udt-motor/', group: 'biblioteca' },
  { name: 'biblioteca/ficha/fb-motor', url: '/biblioteca/ficha/fb-motor/', group: 'biblioteca' },
  { name: 'validacion/matriz', url: '/validacion/matriz/', group: 'validacion' },
  { name: 'aprender', url: '/aprender/', group: 'aprender' },
  { name: 'buscar', url: '/buscar/', group: 'buscar' },
  { name: 'validacion', url: '/validacion/', group: 'validacion' },
  { name: 'ia', url: '/ia/', group: 'ia' },
  { name: 'proyecto', url: '/proyecto/', group: 'proyecto' },
  { name: 'biblioteca/diagramas', url: '/biblioteca/diagramas/', group: 'biblioteca' },
  { name: 'demostraciones', url: '/demostraciones/', group: 'multimedia' },
  { name: 'tutoriales/importar-udt', url: '/tutoriales/importar-udt/', group: 'tutoriales' },
];

// Combinaciones a auditar: tema × viewport.
const VARIANTS = [
  { label: 'escritorio/oscuro', width: 1366, height: 768, colorScheme: 'dark' },
  { label: 'escritorio/claro', width: 1366, height: 768, colorScheme: 'light' },
  { label: 'movil/oscuro', width: 320, height: 900, colorScheme: 'dark' },
  { label: 'movil/claro', width: 320, height: 900, colorScheme: 'light' },
];

let results = [];

(async () => {
  PORT = await startServer();
  BASE = `http://${HOST}:${PORT}${BASE_PATH.replace(/\/$/, '')}`;

  const browser = await chromium.launch({ headless: true });

  for (const pg of PAGES) {
    for (const v of VARIANTS) {
      const context = await browser.newContext({
        ignoreHTTPSErrors: true,
        viewport: { width: v.width, height: v.height },
        colorScheme: v.colorScheme,
      });
      // The portal defaults to dark even when the OS prefers light.
      // Set its actual persisted preference, then verify the rendered theme.
      await context.addInitScript(theme => {
        localStorage.setItem('tia-portal-theme', theme);
      }, v.colorScheme);
      const page = await context.newPage();

      try {
        await page.goto(BASE + pg.url, { waitUntil: 'networkidle', timeout: 30000 });

        const actualTheme = await page.evaluate(() => ({
          attribute: document.documentElement.getAttribute('data-theme'),
          scheme: getComputedStyle(document.documentElement).colorScheme,
        }));
        if (actualTheme.attribute !== v.colorScheme || actualTheme.scheme !== v.colorScheme) {
          throw new Error('Theme mismatch: ' + JSON.stringify(actualTheme));
        }
        const viewport = await page.evaluate(() => ({
          width: document.documentElement.clientWidth,
          scrollWidth: document.documentElement.scrollWidth,
        }));
        if (viewport.scrollWidth > viewport.width + 1) {
          throw new Error('Horizontal page overflow: ' + JSON.stringify(viewport));
        }
        await page.addScriptTag({ content: axeSource.source });
        const axeResults = await page.evaluate(() => axe.run(document));

        const violations = axeResults.violations;
        const violationSummary = violations.map(v => ({
          id: v.id,
          impact: v.impact,
          description: v.description,
          help: v.help,
          nodes: v.nodes.length,
          nodeDetails: v.nodes.map(n => ({
            html: n.html ? n.html.substring(0, 300) : '',
            impact: n.impact,
            target: n.target ? n.target.join(', ') : '',
          })),
        }));

        results.push({
          page: pg.name,
          url: pg.url,
          variant: v.label,
          actualTheme,
          viewport,
          violations: violations.length,
          passes: axeResults.passes.length,
          incomplete: axeResults.incomplete.length,
          details: violationSummary,
        });

        const hayErrores = violations.length > 0;
        console.log(`${pg.name} [${v.label}]: ${violations.length} violaciones, ${axeResults.passes.length} pasadas, ${axeResults.incomplete.length} incompletas${hayErrores ? ' → FALLA' : ''}`);
        violations.forEach(v => console.log(`  - ${v.id} (${v.impact}): ${v.description} [${v.nodes.length} nodos]`));

        await page.screenshot({
          path: path.join(OUT, `a11y_${pg.name.replace(/\//g, '_')}_${v.label.replace(/\//g, '_')}.png`),
          fullPage: true,
        });
      } catch (e) {
        console.log(`${pg.name} [${v.label}]: ERROR ${e.message}`);
        results.push({ page: pg.name, url: pg.url, variant: v.label, error: e.message, violations: 0 });
      }

      await page.close();
      await context.close();
    }
  }

  await browser.close();

  const totalPages = results.length;
  const errorCount = results.filter((r) => r.error || (r.violations || 0) > 0).length;
  const totalViolations = results.reduce((sum, r) => sum + (r.violations || 0), 0);
  const report = {
    generated: new Date().toISOString(),
    tool: 'axe-core ' + require('axe-core/package.json').version,
    baseUrl: BASE,
    totalPages,
    totalCombinations: PAGES.length * VARIANTS.length,
    pages: results,
    totalViolations,
    errorCount,
  };
  fs.writeFileSync(path.join(OUT, 'axe-report.json'), JSON.stringify(report, null, 2));

  console.log('\n=== RESUMEN ACCESIBILIDAD ===');
  console.log(`Combinaciones auditadas: ${report.totalCombinations} (${PAGES.length} páginas × ${VARIANTS.length} variantes)`);
  console.log(`Páginas-variante con errores o violaciones: ${report.errorCount}`);
  console.log(`Total violaciones axe: ${report.totalViolations}`);
  console.log(`Reporte guardado en: ${OUT}/axe-report.json`);
  console.log('\nNOTA: axe-core verifica reglas automatizadas. WCAG 2.2 AA completo requiere además');
  console.log('verificación manual de teclado, foco visible, semántica y resultados dinámicos (QG03).');

  process.exit(report.errorCount > 0 ? 1 : 0);
})();
