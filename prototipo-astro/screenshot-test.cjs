const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const BASE = 'http://127.0.0.1:4321/awesome-tia-portal';
const OUT = path.join(__dirname, 'screenshots');
fs.mkdirSync(OUT, { recursive: true });

const WIDTHS = [320, 390, 768, 1366, 1920];
const THEMES = ['dark', 'light'];

const PAGES = [
  { name: 'portada', url: '/' },
  { name: 'catalogo', url: '/biblioteca/' },
  { name: 'catalogo-tabla', url: '/biblioteca/?view=table' },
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
    for (const width of WIDTHS) {
      const isMobile = width <= 768;
      const context = await browser.newContext({
        ignoreHTTPSErrors: true,
      });
      context.on('page', (page) => {
        page.on('console', (msg) => {
          if (msg.type() === 'error') errors.push(`CONSOLE ERROR [${msg.location().url}]: ${msg.text()}`);
        });
        page.on('pageerror', (err) => errors.push(`PAGE ERROR [${err.message}]`));
        page.on('requestfailed', (req) => errors.push(`REQUEST FAILED [${req.url()}]: ${req.failure().errorText}`));
      });

      for (const pg of PAGES) {
        const tag = `${theme}_w${width}_${isMobile ? 'mobile' : 'desktop'}`;
        const page = await context.newPage({ viewportSize: { width, height: width <= 768 ? 800 : 900 } });

        // Tema por página (antes de navegar).
        await page.addInitScript((t) => {
          localStorage.setItem('tia-portal-theme', t);
          if (t === 'light') document.documentElement.setAttribute('data-theme', 'light');
          else document.documentElement.removeAttribute('data-theme');
        }, theme);

        try {
          const resp = await page.goto(BASE + pg.url, { waitUntil: 'networkidle', timeout: 20000 });
          if (!resp || resp.status() >= 400) throw new Error(`HTTP ${resp ? resp.status() : 'no-response'}`);

          let shotName = pg.name;
          if (isMobile && (pg.name === 'portada' || pg.name === 'catalogo')) {
            const btn = page.locator('#mobile-menu-toggle');
            if ((await btn.count()) > 0) {
              await btn.click();
              await page.waitForTimeout(300);
              shotName = pg.name + '-menu';
            }
          }

          await page.screenshot({
            path: path.join(OUT, `${tag}_${shotName}.png`),
            fullPage: true,
          });
          passed++;
        } catch (e) {
          failed++;
          errors.push(`SCREENSHOT FAIL [${theme} w${width} ${pg.url}]: ${e.message}`);
        }
        await page.close();
      }

      await context.close();
    }
  }

  await browser.close();

  console.log(`=== RESULTADOS ===`);
  console.log(`Capturas OK: ${passed}`);
  console.log(`Capturas FALLIDAS: ${failed}`);
  console.log(`=== ERRORES (${errors.length}) ===`);
  errors.forEach((e) => console.log('- ' + e));
  process.exit(errors.length > 0 || failed > 0 ? 1 : 0);
})();
