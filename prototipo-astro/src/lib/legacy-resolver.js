// Resolvedor de rutas históricas Docsify (#/) → rutas nuevas del portal Astro.
// Puro: sin DOM ni dependencias de red. Compatible con el resolvedor del
// coordinador (par02-rutas/legacy-resolver.cjs) pero reutilizando BASE_PATH
// del proyecto y construido a partir de la colección canónica de recursos.
// Exportado para uso en el cliente (script inyectado en build) y para tests.
'use strict';

import { BASE_PATH } from './paths.js';

const REPO_DOCS = 'https://github.com/iagorobo24-hub/awesome-tia-portal/blob/main/';

function normalizePath(raw) {
  if (typeof raw !== 'string' || raw.length > 4096 || !raw.startsWith('/')) throw new Error('invalid path');
  const decoded = decodeURIComponent(raw);
  if (!decoded.startsWith('/') || decoded.startsWith('//') || /[\\\u0000-\u0020\u007f?#]/u.test(decoded) || decoded.split('/').some((s) => s === '.' || s === '..')) throw new Error('unsafe path');
  return decoded.toLowerCase().replace(/\/+$/, '').replace(/\/readme\.md$/, '').replace(/\.md$/, '') || '/';
}

function validBase(base) {
  if (!/^\/([A-Za-z0-9_-]+\/)*[A-Za-z0-9_-]*\/?$/.test(base)) throw new Error('invalid base');
  return base;
}

function validateTarget(target) {
  if (typeof target !== 'string') throw new Error('missing target');
  if (target.startsWith(REPO_DOCS)) {
    const rel = target.slice(REPO_DOCS.length);
    if (!/^[A-Za-z0-9_.\/-]+\.md$/.test(rel) || rel.split('/').some((s) => !s || s === '.' || s === '..')) throw new Error('unsafe external target');
    return target;
  }
  if (!/^\/(?:[a-z0-9-]+\/)*$/.test(target)) throw new Error('unsafe local target');
  return target;
}

function createIndex(entries) {
  const index = Object.create(null);
  for (const [source, target] of entries) {
    const key = normalizePath(source);
    const checked = validateTarget(target);
    if (Object.hasOwn(index, key) && index[key] !== checked) throw new Error('conflicting route: ' + key);
    index[key] = checked;
  }
  return index;
}

function parseHash(hash) {
  if (typeof hash !== 'string' || !hash.startsWith('#/')) return null;
  if (hash.length > 4096) throw new Error('hash too long');
  const raw = hash.slice(1);
  const i = raw.indexOf('#');
  const before = i < 0 ? raw : raw.slice(0, i);
  const secondary = i < 0 ? '' : raw.slice(i + 1);
  const q = before.indexOf('?');
  const path = q < 0 ? before : before.slice(0, q);
  let anchor = secondary ? decodeURIComponent(secondary) : '';
  if (!anchor && q >= 0) anchor = new URLSearchParams(before.slice(q + 1)).get('id') || '';
  if (anchor.length > 512 || /[\u0000-\u001f\u007f]/u.test(anchor)) throw new Error('invalid anchor');
  return { key: normalizePath(path), anchor };
}

function resolveHistory(hash, index, base = BASE_PATH) {
  // Normaliza la base: quita barra final si la tiene, para construir targets sin dobles barras.
  const b = base.replace(/\/$/, '');
  validBase(b + '/');
  if (typeof hash !== 'string' || !hash.startsWith('#/')) return { kind: 'preserve', target: null };
  let parsed;
  try {
    parsed = parseHash(hash);
  } catch {
    return { kind: 'not_found', target: b + '/404.html?from=invalid-route' };
  }
  const entry = Object.hasOwn(index, parsed.key) ? index[parsed.key] : null;
  if (!entry) {
    const query = new URLSearchParams({ from: parsed.key });
    if (parsed.anchor) query.set('anchor', parsed.anchor);
    return { kind: 'not_found', target: b + '/404.html?' + query.toString() };
  }
  const target = validateTarget(entry);
  const external = target.startsWith(REPO_DOCS);
  return {
    kind: external ? 'external' : 'local',
    target: (external ? target : b + '/' + target.slice(1)) + (parsed.anchor ? '#' + encodeURIComponent(parsed.anchor) : ''),
  };
}

function applyHistory(location, index, base) {
  const result = resolveHistory(location.hash, index, base);
  if (result.target && result.target !== location.pathname + location.search + location.hash) location.replace(result.target);
  return result;
}

function browserScript(index, base) {
  validBase(base);
  const safeJson = (v) => JSON.stringify(v).replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/&/g, '\\u0026');
  return (
    '(function(){ "use strict"; const REPO_DOCS=' +
    safeJson(REPO_DOCS) +
    ';\n' +
    [normalizePath, validBase, validateTarget, parseHash, resolveHistory, applyHistory].map((f) => f.toString()).join('\n') +
    '\nconst index=Object.assign(Object.create(null),' +
    safeJson(index) +
    '); const base=' +
    safeJson(base) +
    '; function run(){applyHistory(window.location,index,base);} run(); window.addEventListener("hashchange",run);})();'
  );
}

export { REPO_DOCS, normalizePath, validBase, validateTarget, createIndex, parseHash, resolveHistory, applyHistory, browserScript };
