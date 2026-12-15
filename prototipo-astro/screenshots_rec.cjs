const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const BASE = 'http://localhost:4321/awesome-tia-portal';
const OUT = path.join(__dirname, 'screenshots_rec');
fs.mkdirSync(OUT, { recursive: true });

const RESOLUTIONS = [
  { name: '1920x1080', width: 1920, height: 1080 },
  { name: '1366x768', width: 1366, height: 768 },
  { name: '768x1024', width: 768, height: 1024 },
  { name: '390x844', width: 390, height: 844 },
  { name: '320w', width: 320, height: 568 },
];

const THEMES = ['dark', 'light'];

const PAGES = [
  { name: 'portada', url: '/' },
  { name: 'catalogo_tarjetas', url: '/biblioteca/' },
  { name: 'catalogo_tabla', url: '/biblioteca/?view=table' },
  { name: 'fc-escalado', url: '/biblioteca/ficha/fc-escalado/' },
  { name: 'fb-alarmlatch', url: '/biblioteca/ficha/fb-alarmlatch/' },
  { name: 'udt-motor', url: '/biblioteca/ficha/udt-motor/' },
  { name: 'fb-motor', url: '/biblioteca/ficha/fb-motor/' },
  { name: 'buscador', url: '/buscar/' },
  { name: 'vacío', url: '/biblioteca/?q=zzznoresultado' },
];

let passed = 0;
let failed = 0;
const errors = [];

(async () => {
  const browser = await chromium.launch({ headless: true });

  for (const theme of THEMES) {
    for (const res of RESOLUTIONS) {
      const isMobile = res.width <= 768;
      const context = await browser.newContext({
        ignoreHTTPSErrors: true,
        viewport: { width: res.width, height: res.height },
      });

      context.on('page', (page) => {
        page.on('console', (msg) => {
          if (msg.type() === 'error') errors.push(`CONSOLE [${msg.location().url}]: ${msg.text()}`);
        });
        page.on('pageerror', (err) => errors.push(`PAGE [${err.message}]`));
        page.on('requestfailed', (req) => errors.push(`REQ FAIL [${req.url()}]: ${req.failure().errorText}`));
      });

      for (const pg of PAGES) {
        const tag = `${theme}_${res.name}_${isMobile ? 'mobile' : 'desktop'}_${pg.name}`;
        const page = await context.newPage();

        // Aplicar tema antes de navegar
        await page.addInitScript((t) => {
          localStorage.setItem('tia-portal-theme', t);
          var html = document.documentElement;
          if (html) {
            if (t === 'light') html.setAttribute('data-theme', 'light');
            else html.removeAttribute('data-theme');
          }
        }, theme);

        try {
          const resp = await page.goto(BASE + pg.url, { waitUntil: 'networkidle', timeout: 20000 });
          if (!resp || resp.status() >= 400) throw new Error(`HTTP ${resp ? resp.status() : 'no-response'}`);

          let shotName = pg.name;
          // Menú móvil en portada y catálogo
          if (isMobile && (pg.name === 'portada' || pg.name === 'catalogo_tarjetas')) {
            const btn = page.locator('#mobile-menu-toggle');
            if ((await btn.count()) > 0) {
              await btn.click();
              await page.waitForTimeout(300);
              shotName = pg.name + '-menu';
            }
          }

          await page.screenshot({
            path: path.join(OUT, `${tag}.png`),
            fullPage: true,
          });
          passed++;
        } catch (e) {
          failed++;
          errors.push(`SCREENSHOT FAIL [${tag}]: ${e.message}`);
        }
        await page.close();
      }

      await context.close();
    }
  }

  await browser.close();

  console.log(`=== CAPTURAS ===`);
  console.log(`OK: ${passed}`);
  console.log(`FALLIDAS: ${failed}`);
  console.log(`\n=== ERRORES (${errors.length}) ===`);
  errors.forEach((e) => console.log('- ' + e));
  process.exit(errors.length > 0 || failed > 0 ? 1 : 0);
})();
