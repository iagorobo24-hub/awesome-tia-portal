#!/usr/bin/env node
/**
 * Servidor estático de pruebas — reproducción local de GitHub Pages.
 *
 * Objetivo: validar el HTML construido en `dist/` bajo la URL pública real del
 * despliegue (`/awesome-tia-portal/...`), sin el servidor de desarrollo de Astro
 * (que reescribe rutas y no reproduce los 404 de Pages).
 *
 * Contrato:
 *   - Escucha solo en 127.0.0.1 (loopback), nunca en todas las interfaces.
 *   - Sirve exclusivamente bajo la base `/awesome-tia-portal/`; cualquier otra
 *     ruta devuelve 404, igual que GitHub Pages.
 *   - No hay fallback a index.html para rutas desconocidas: un enlace roto debe
 *     dar 404, no una página válida enmascarando el defecto.
 *   - Resuelve directorios a su `index.html` y rutas sin extensión a `.html`.
 *   - Rechaza traversal fuera de `dist/` (resolución canónica + prefijo).
 *   - GET y HEAD; el resto, 405.
 *   - Ruta de fixture `/awesome-tia-portal/error500` -> 500 real, usada por
 *     check-html.cjs para probar la detección de errores del servidor.
 *   - Si el puerto preferido está ocupado, prueba los 10 siguientes y devuelve
 *     el puerto realmente escuchado.
 */

'use strict';

const http = require('http');
const fs = require('fs');
const path = require('path');

const DIST_DIR = path.join(__dirname, 'dist');
const BASE_PATH = '/awesome-tia-portal/';
const DEFAULT_PORT = 4321;
const MAX_PORT_ATTEMPTS = 10;

const CONTENT_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.mp4': 'video/mp4',
  '.vtt': 'text/vtt; charset=utf-8',
  '.ico': 'image/x-icon',
  '.csv': 'text/csv; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.scl': 'text/plain; charset=utf-8',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.ttf': 'font/ttf',
  '.webmanifest': 'application/manifest+json',
};

const DIST_PREFIX = DIST_DIR.endsWith(path.sep) ? DIST_DIR : DIST_DIR + path.sep;

/**
 * Traduce una URL pública a la ruta de archivo dentro de dist/.
 * @param {string} urlPath
 * @returns {string|null} ruta absoluta o null si está fuera de la base/dist
 */
function resolveFile(urlPath) {
  if (!urlPath.startsWith(BASE_PATH)) return null;
  let rel = urlPath.slice(BASE_PATH.length);
  if (rel === '' || rel.endsWith('/')) rel += 'index.html';
  const resolved = path.resolve(DIST_DIR, rel);
  if (resolved !== DIST_DIR && !resolved.startsWith(DIST_PREFIX)) return null;
  return resolved;
}

/** Busca el archivo real: exacto, como directorio o con extensión .html. */
function findFile(filePath) {
  const candidatos = [filePath];
  if (path.extname(filePath) === '') {
    candidatos.push(`${filePath}.html`, path.join(filePath, 'index.html'));
  }
  for (const c of candidatos) {
    try {
      const st = fs.statSync(c);
      if (st.isFile()) return c;
    } catch (e) {
      // Se prueba el siguiente candidato.
    }
  }
  return null;
}

function send(res, status, body, headers = {}, method = 'GET') {
  res.writeHead(status, {
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
    ...headers,
  });
  if (method === 'HEAD') res.end();
  else res.end(body);
}

const server = http.createServer((req, res) => {
  const method = req.method || 'GET';
  if (method !== 'GET' && method !== 'HEAD') {
    send(res, 405, '405 Method Not Allowed', { 'Content-Type': 'text/plain; charset=utf-8', Allow: 'GET, HEAD' }, method);
    return;
  }

  let urlPath;
  try {
    urlPath = decodeURIComponent(new URL(req.url, 'http://127.0.0.1').pathname);
  } catch (e) {
    send(res, 400, '400 Bad Request', { 'Content-Type': 'text/plain; charset=utf-8' }, method);
    return;
  }

  // Fixture deliberado: 500 para probar que el validador detecta errores 5xx.
  if (urlPath === `${BASE_PATH}error500` || urlPath === '/error500') {
    send(res, 500, '500 Internal Server Error (fixture)', { 'Content-Type': 'text/plain; charset=utf-8' }, method);
    return;
  }

  const candidato = resolveFile(urlPath);
  if (!candidato) {
    send(res, 404, '404 Not Found', { 'Content-Type': 'text/plain; charset=utf-8' }, method);
    return;
  }

  const archivo = findFile(candidato);
  if (!archivo) {
    send(res, 404, '404 Not Found', { 'Content-Type': 'text/plain; charset=utf-8' }, method);
    return;
  }

  fs.readFile(archivo, (err, data) => {
    if (err) {
      send(res, 500, '500 Internal Server Error', { 'Content-Type': 'text/plain; charset=utf-8' }, method);
      return;
    }
    const tipo = CONTENT_TYPES[path.extname(archivo).toLowerCase()] || 'application/octet-stream';
    // The static MP4 server must expose seekable byte ranges, not simply return 200.
    const headers = { 'Content-Type': tipo, 'Content-Length': data.length };
    if (tipo === 'video/mp4') {
      headers['Accept-Ranges'] = 'bytes';
      if (method === 'GET' && req.headers.range !== undefined) {
        const match = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range);
        let start = 0, end = data.length - 1;
        if (match && (match[1] || match[2])) {
          if (!match[1]) start = Math.max(0, data.length - Number(match[2]));
          else {
            start = Number(match[1]);
            if (match[2]) end = Math.min(end, Number(match[2]));
          }
        }
        if (!match || (!match[1] && !match[2]) || !Number.isSafeInteger(start) || !Number.isSafeInteger(end) || start < 0 || start > end || start >= data.length) {
          send(res, 416, '', { ...headers, 'Content-Range': 'bytes */' + data.length, 'Content-Length': 0 }, method);
          return;
        }
        send(res, 206, data.subarray(start, end + 1), { ...headers, 'Content-Range': 'bytes ' + start + '-' + end + '/' + data.length, 'Content-Length': end - start + 1 }, method);
        return;
      }
    }
    send(res, 200, data, headers, method);
  });
});

/**
 * Arranca el servidor en loopback.
 * @param {number} [port]
 * @returns {Promise<number>} puerto realmente ocupado
 */
function startServer(port = DEFAULT_PORT) {
  return new Promise((resolve, reject) => {
    let intento = 0;
    const probar = (p) => {
      const onError = (err) => {
        server.removeListener('listening', onListening);
        if (err.code === 'EADDRINUSE' && intento < MAX_PORT_ATTEMPTS) {
          intento++;
          probar(p + 1);
        } else {
          reject(err);
        }
      };
      const onListening = () => {
        server.removeListener('error', onError);
        resolve(server.address().port);
      };
      server.once('error', onError);
      server.once('listening', onListening);
      server.listen(p, '127.0.0.1');
    };
    probar(port);
  });
}

module.exports = { server, startServer, BASE: BASE_PATH, DIST_DIR, resolveFile };

if (require.main === module) {
  startServer(Number(process.env.PORT) || DEFAULT_PORT)
    .then((p) => console.log(`Servidor de pruebas en http://127.0.0.1:${p}${BASE_PATH}`))
    .catch((err) => {
      console.error('No se pudo iniciar el servidor:', err.message);
      process.exit(1);
    });
}
