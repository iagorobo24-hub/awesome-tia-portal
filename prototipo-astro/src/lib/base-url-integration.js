// Integración de construcción: resuelve la ruta base de GitHub Pages en todas
// las URLs internas del HTML generado.
// Es el mecanismo centralizado y ÚNICO de resolución de URLs para los enlaces
// que no se expresan con `toUrl()` en el código fuente (enlaces de contenido
// Markdown generado y enlaces escritos directamente en los componentes .astro).
// Antepone la base (`/awesome-tia-portal/`) a las rutas raíz relativas del HTML
// ya construido, de modo que funcionen tal cual en GitHub Pages.
//
// Justificación: los enlaces de contenido Markdown (generados desde los README
// originales por el script de Python) y algunos enlaces directos de los
// componentes .astro se escriben como rutas raíz relativas (/ruta). Dado que
// el portal se despliega bajo /awesome-tia-portal/, esas rutas necesitan el
// prefijo de base para funcionar tras la construcción estática.
//
// Idempotencia: una URL que ya contiene la base no se modifica, por lo que esta
// integración puede ejecutarse sobre HTML ya procesado sin duplicar la base.
//
// Esta integración FALLA la construcción si alguna transformación es inválida o
// incompleta, dado que es un requisito imprescindible para publicar.
import { readFileSync, writeFileSync, readdirSync, mkdirSync, copyFileSync, existsSync } from 'fs';
import { join } from 'path';
import { fileURLToPath } from 'url';
import { BASE_PATH } from './paths.js';
import { buildHistoryIndex } from './legacy-routes.js';
import { browserScript } from './legacy-resolver.js';
import { publishThirdPartyNotices } from '../../scripts/publish-third-party-notices.mjs';

const base = BASE_PATH.replace(/\/$/, ''); // '/awesome-tia-portal'


/**
 * Inyecta el resolvedor histórico de Docsify (#/) como script inline en todos
 * los HTML de dist, justo antes de </body>. El index se construye desde la
 * colección canónica de recursos más la política explícita de rutas no
 * migradas (única fuente de verdad). Los targets externos (docs no migrados
 * en GitHub) se validan como originales existentes en el repositorio.
 */
function injectLegacyResolver(outputDir, index, base) {
  const script = browserScript(index, base);
  let injected = 0;
  for (const file of walk(outputDir, [])) {
    let html = readFileSync(file, 'utf8');
    if (!html.includes('</body>')) continue;
    html = html.replace(/<\/body>/i, () => '<script>' + script + '</script></body>');
    writeFileSync(file, html, 'utf8');
    injected++;
  }
  console.log(`[base-url-integration] Resolvedor histórico inyectado en ${injected}/${htmlFilesCount(outputDir)} archivos HTML`);
  return injected;
}

function htmlFilesCount(dir) {
  let n = 0;
  function count(d) {
    for (const e of readdirSync(d, { withFileTypes: true })) {
      const full = join(d, e.name);
      if (e.isDirectory()) count(full);
      else if (e.isFile() && e.name.endsWith('.html')) n++;
    }
  }
  count(dir);
  return n;
}

/**
 * Valida que todos los targets locales del índice existan como archivo en dist
 * y que los targets externos (docs no migrados) existan como originales en el
 * repositorio. Lanza si falta alguno (requisito de publicación).
 */
function validateIndexTargets(index, outputDir, repoRoot) {
  const missing = [];
  for (const target of Object.values(index)) {
    if (target.startsWith('https://github.com/iagorobo24-hub/awesome-tia-portal/blob/main/')) {
      const rel = target.slice('https://github.com/iagorobo24-hub/awesome-tia-portal/blob/main/'.length);
      if (!existsSync(join(repoRoot, rel))) missing.push(target);
    } else if (!existsSync(join(outputDir, target.replace(/^\//, '') + (target.endsWith('/') ? 'index.html' : '')))) {
      missing.push(target);
    }
  }
  if (missing.length > 0) {
    throw new Error(
      `[base-url-integration] Resolvedor histórico: target(s) no existente(s) en dist/repositorio:\n${missing.join('\n')}`
    );
  }
}

// Atributos de URL que deben resolverse contra la base.
const URL_ATTRS = new Set(['href', 'src', 'action']);

// Un enlace necesita reescritura si es raíz relativa (/...), no es externo,
// no es ancla sola, no empieza por la base y no es relativo al protocolo.
function needsRewrite(url) {
  if (!url || typeof url !== 'string') return false;
  if (/^(https?:|mailto:|tel:|data:)/i.test(url)) return false;
  if (url.startsWith('#')) return false;
  if (url.startsWith('//')) return false;
  if (url === base || url.startsWith(base + '/')) return false; // ya tiene la base
  return url.startsWith('/');
}

function rewriteUrl(url) {
  const clean = url.replace(/^\/+/, '');
  return `${base}/${clean}`;
}

function rewriteHtml(html) {
  return html.replace(
    /(href|src|action)=["']([^"']+)["']/gi,
    (match, attr, url) => {
      if (!URL_ATTRS.has(attr.toLowerCase())) return match;
      if (!needsRewrite(url)) return match;
      return `${attr}="${rewriteUrl(url)}"`;
    }
  );
}

function walk(dir, files = []) {
  const entries = readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) walk(full, files);
    else if (entry.isFile() && entry.name.endsWith('.html')) files.push(full);
  }
  return files;
}

export default {
  name: 'base-url-integration',
  hooks: {
    'astro:build:done': ({ dir }) => {
      // `dir` es el directorio real de salida provisto por Astro.
      // `dir` es el directorio real de salida provisto por Astro (como URL).
      const outputDir = dir ? fileURLToPath(dir) : join(process.cwd(), 'dist');
      const htmlFiles = walk(outputDir, []);
      let rewritten = 0;
      const pending = [];
      for (const file of htmlFiles) {
        const original = readFileSync(file, 'utf8');
        const updated = rewriteHtml(original);
        if (updated !== original) {
          writeFileSync(file, updated, 'utf8');
          rewritten++;
        }
        // Validación: ninguna ruta raíz relativa interna debe quedar sin
        // resolver tras la transformación (requisito imprescindible para publicar).
        const remaining = updated.match(/(href|src|action)=["'](\/[^"']+)["']/gi);
        for (const m of remaining || []) {
          const urlMatch = m.match(/=(["'])(\/[^"']+)\1/);
          const url = urlMatch ? urlMatch[2] : null;
          if (!url || !needsRewrite(url)) continue;
          pending.push(`${file}: ${m}`);
        }
      }
      // eslint-disable-next-line no-console
      console.log(
        `[base-url-integration] ${rewritten}/${htmlFiles.length} archivos HTML con URLs resueltas contra la base ${base} (${outputDir})`
      );
      // Generar e inyectar el resolvedor histórico de Docsify (#/) en todos los
      // HTML de dist. El index se construye desde la colección canónica de
      // recursos más la política explícita de rutas no migradas.
      const index = buildHistoryIndex();
      const keys = Object.keys(index).sort();
      console.log(`[base-url-integration] índice de rutas: ${keys.length} claves: ${keys.join(', ')}`);
      injectLegacyResolver(outputDir, index, BASE_PATH.replace(/\/$/, ''));
      // Validar que todos los targets existan (locales en dist, externos como
      // originales en el repositorio). Lanza si falta alguno.
      validateIndexTargets(index, outputDir, join(process.cwd(), '..'));
      // Publicar únicamente los módulos de runtime que las páginas importan
      // directamente desde /lib/ en el navegador (módulos matemáticos puros).
      // No se publican tests, scripts de construcción, fixtures ni archivos de
      // desarrollo (CONT03.6). Si alguna dependencia de browser imprescindible
      // no pudiera publicarse, la construcción falla.
      copiarLibARDist(outputDir);
      publishThirdPartyNotices(outputDir);
      if (pending.length > 0) {
        throw new Error(
          `[base-url-integration] Transformación incompleta: ${pending.length} enlace(s) interno(s) raíz-relativa sin resolver:\n${pending.join('\n')}`
        );
      }
    },
  },
};
// fin del hook 'astro:build:done'

/**
 * Publica en dist/lib/ SOLO los módulos de runtime que las páginas del
 * navegador importan directamente desde /lib/ (módulos matemáticos puros de
 * src/lib/math/). Se excluyen deliberadamente:
 *   - src/lib/test/ (pruebas unitarias)
 *   - src/lib/base-url-integration.js (este mismo script de construcción)
 *   - routes.ts, history-map-literal.ts (tiempo de compilación, no runtime)
 *   - cualquier archivo de desarrollo o fixture.
 * Esto satisface CONT03.6: no se publican tests ni archivos internos, pero sí
 * las dependencias de runtime indispensables para el navegador.
 */
function copiarLibARDist(outputDir) {
  const srcLib = join(process.cwd(), 'src', 'lib');
  const distLib = join(outputDir, 'lib');
  const mathSrc = join(srcLib, 'math');
  const mathDist = join(distLib, 'math');
  if (!existsSync(mathSrc)) {
    throw new Error('src/lib/math/ no encontrado; runtime imprescindible');
  }
  mkdirSync(mathDist, { recursive: true });
  copyDirRecursive(mathSrc, mathDist);
  // Módulos de runtime de nivel superior que también importan las páginas
  // directamente desde /lib/ en el navegador (sin tests ni scripts de build).
  for (const nombre of ['validation.js', 'export.js']) {
    const origen = join(srcLib, nombre);
    const destino = join(distLib, nombre);
    if (!existsSync(origen)) throw new Error('Módulo runtime ausente: ' + nombre);
    copyFileSync(origen, destino);
  }
  console.log(`[base-url-integration] Módulos de runtime publicados en ${distLib}`);
  // Publicar el manifiesto de descargas para que las páginas puedan recuperarlo
  // por HTTP sin incrustar JSON en el HTML (evita que verify-downloads detecte
  // rutas falsas dentro del contenido embebido).
  const manifestSrc = join(process.cwd(), 'src', 'assets', 'downloads-manifest.json');
  const manifestDist = join(outputDir, 'downloads-manifest.json');
  if (!existsSync(manifestSrc)) throw new Error('Manifiesto de descargas ausente');
  copyFileSync(manifestSrc, manifestDist);
  console.log(`[base-url-integration] Manifiesto de descargas publicado en ${manifestDist}`);
  const license = join(process.cwd(), '..', 'LICENSE');
  if (!existsSync(license)) throw new Error('Licencia del proyecto ausente');
  copyFileSync(license, join(outputDir, 'LICENSE.txt'));
  // Preserve the public social image URL across the future Docsify migration.
  const socialSource = join(process.cwd(), '..', 'docs', 'img', 'social-preview.png');
  const socialDir = join(outputDir, 'docs', 'img');
  mkdirSync(socialDir, { recursive: true });
  copyFileSync(socialSource, join(socialDir, 'social-preview.png'));
}

function copyDirRecursive(src, dest) {
  const entries = readdirSync(src, { withFileTypes: true });
  for (const entry of entries) {
    const srcPath = join(src, entry.name);
    const destPath = join(dest, entry.name);
    if (entry.isDirectory()) {
      mkdirSync(destPath, { recursive: true });
      copyDirRecursive(srcPath, destPath);
    } else if (entry.isFile()) {
      copyFileSync(srcPath, destPath);
    }
  }
}
