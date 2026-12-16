// Ruta base de GitHub Pages.
// Única fuente de verdad para la resolución de URLs internas del portal.
// Debe coincidir con `base` en astro.config.mjs.
export const BASE_PATH = '/awesome-tia-portal/';
export const SITE_ORIGIN = 'https://iagorobo24-hub.github.io';
export const SITE_URL = new URL(BASE_PATH, SITE_ORIGIN).href;

// Normaliza una ruta interna eliminando la base si ya está presente,
// de modo que el resultado nunca duplique el prefijo.
function stripBase(path) {
  if (path === BASE_PATH || path === BASE_PATH.slice(0, -1)) return '';
  if (path.startsWith(BASE_PATH)) return path.slice(BASE_PATH.length);
  return path;
}

// Resuelve una ruta de enlace interno anteponiendo la ruta base.
// Es idempotente: una URL que ya contiene la base no recibe la base nuevamente.
// - Enlaces externos (http/https/mailto/tel/data) y anclas (#): sin cambios.
// - Rutas raíz relativas (/ruta): anteponen la base evitando dobles barras.
// - Rutas ya relativas: se devuelven tal cual.
// - Protocolos relativos (//): sin cambios.
export function toUrl(path) {
  if (!path) return BASE_PATH;
  if (/^(https?:|mailto:|tel:|data:)/i.test(path)) return path;
  if (path.startsWith('#')) return path;
  if (path.startsWith('//')) return path;
  // Idempotencia: si la ruta ya lleva la base, no la duplicamos.
  let clean = stripBase(path);
  if (!clean.startsWith('/')) clean = '/' + clean;
  return BASE_PATH + clean.replace(/^\/+/, '');
}

// Devuelve true si una URL pública (ya resuelta) pertenece a la base del portal.
export function isInBase(publicUrl) {
  try {
    const p = new URL(publicUrl).pathname;
    return p === BASE_PATH || p === BASE_PATH.slice(0, -1) || p.startsWith(BASE_PATH);
  } catch (e) {
    return false;
  }
}

// Combina la base del portal con una ruta interna, sin duplicar la base.
// Útil para construir URLs públicas a partir de rutas internas.
export function toPublic(path) {
  return toUrl(path);
}
