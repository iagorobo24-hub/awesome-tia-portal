// Construcción del índice de rutas históricas Docsify → rutas nuevas del portal.
// Única fuente de verdad para el resolvedor del cliente (legacy-resolver.js).
//
// Las entradas se derivan de dos fuentes:
//   1. Colección canónica: cada Markdown de src/content/docs/ cuya primera línea
//      es `# Fuente: .../README.md` mapea la ruta histórica del repositorio a
//      la ficha generada en /biblioteca/ficha/<slug>/.
//   2. Política explícita de rutas no migradas: entradas hardcodeadas para los
//      casos que no son fichas generadas (catálogo, matriz, snippets, rutas de
//      aprender, etc.) y fallbacks externos a documentos originales de GitHub
//      que aún no se han migrado a página local.
//
// No se convierte la fixture de auditoría del coordinador en fuente de
// producción; esta se usa únicamente como regresión en los tests.
import { readFileSync, readdirSync, existsSync } from 'fs';
import { join } from 'path';

const BASE_PATH = '/awesome-tia-portal/';
const REPO_ROOT = join(process.cwd(), '..');
const DOCS_DIR = join(REPO_ROOT, 'prototipo-astro', 'src', 'content', 'docs');

// Entradas explícitas de rutas no migradas (no derivadas de # Fuente:).
// Los targets locales deben existir en dist tras el build.
// Los targets externos apuntan a documentos originales del repositorio (permitidos
// por la política del coordinador: solo documentos propios de este repo).
const EXPLICIT_ENTRIES = [
  // Catálogo y trazabilidad
  ['/catalog.md', '/biblioteca/'],
  ['/matriz-trazabilidad.md', '/validacion/matriz/'],
  // Categorías raíz de la biblioteca (rutas históricas de Docsify)
  ['/tipos-de-datos/', '/biblioteca/udt/'],
  ['/bloques-de-funcion/', '/biblioteca/fb-fc/'],
  ['/bloques-de-organizacion/', '/biblioteca/ob/'],
  ['/hmi/', '/biblioteca/hmi/'],
  ['/plantillas-de-proyecto/', '/biblioteca/plantillas/'],
  // Ruta de principiante se mantiene en /rutas-principiante/ (decisión de candidato)
  ['/docs/rutas/', '/aprender/'],
  ['/docs/rutas/principiante', '/rutas-principiante/'],
  ['/docs/rutas/intermedio/', '/aprender/rutas/intermedio/'],
  ['/docs/rutas/avanzado/', '/aprender/rutas/avanzado/'],
  // IA y automatización
  ['/ia-tia-portal/', '/ia/'],
  ['/ia-tia-portal/guias/conexion-profesional-v20.md', '/ia/conexion-v20/'],
  ['/ia-tia-portal/tutoriales/', '/ia/tutoriales/'],
  // Raíz y readme
  ['/', '/'],
  ['/readme.md', '/'],
  // Glosario trasladado a Aprender
  ['/docs/glosario', '/aprender/glosario/'],
  // Centro de herramientas existente
  ['/snippets', '/herramientas/snippets/'],
  // Documentos no migrados -> fallback explícito al documento original de GitHub.
  ['/docs/faq', 'https://github.com/iagorobo24-hub/awesome-tia-portal/blob/main/docs/faq.md'],
  ['/docs/hoja-de-ruta', 'https://github.com/iagorobo24-hub/awesome-tia-portal/blob/main/docs/hoja-de-ruta.md'],
  ['/docs/calidad', 'https://github.com/iagorobo24-hub/awesome-tia-portal/blob/main/docs/calidad.md'],
  ['/docs/metricas', 'https://github.com/iagorobo24-hub/awesome-tia-portal/blob/main/docs/metricas.md'],
  ['/docs/videos', 'https://github.com/iagorobo24-hub/awesome-tia-portal/blob/main/docs/videos.md'],
  ['/docs/referencias-awesome', 'https://github.com/iagorobo24-hub/awesome-tia-portal/blob/main/docs/referencias-awesome.md'],
  ['/contributing', 'https://github.com/iagorobo24-hub/awesome-tia-portal/blob/main/CONTRIBUTING.md'],
  ['/style', 'https://github.com/iagorobo24-hub/awesome-tia-portal/blob/main/STYLE.md'],
  ['/changelog', 'https://github.com/iagorobo24-hub/awesome-tia-portal/blob/main/CHANGELOG.md'],
  ['/security', 'https://github.com/iagorobo24-hub/awesome-tia-portal/blob/main/SECURITY.md'],
];

function normalizeKey(raw) {
  const decoded = decodeURIComponent(raw);
  return decoded.toLowerCase().replace(/\/+$/, '').replace(/\/readme\.md$/, '').replace(/\.md$/, '') || '/';
}

function collectCanonical() {
  const entries = [];
  for (const name of readdirSync(DOCS_DIR).filter((n) => n.endsWith('.md')).sort()) {
    const src = readFileSync(join(DOCS_DIR, name), 'utf8').match(/^# Fuente:\s*(.+?\/README\.md)\s*$/m);
    if (!src) continue;
    const rel = src[1].trim();
    if (!/^[a-z0-9_/-]+\/README\.md$/i.test(rel) || !existsSync(join(REPO_ROOT, rel))) {
      throw new Error('unresolved original: ' + rel);
    }
    // La clave histórica es la ruta del repositorio (sin /README.md); el target es la ficha generada.
    entries.push(['/' + rel, '/biblioteca/ficha/' + name.slice(0, -3) + '/']);
  }
  if (entries.length !== 26) {
    throw new Error('review required: canonical count ' + entries.length);
  }
  return entries;
}

export function buildHistoryIndex() {
  const canonical = collectCanonical();
  const entries = [...canonical, ...EXPLICIT_ENTRIES];
  const index = Object.create(null);
  for (const [source, target] of entries) {
    const key = normalizeKey(source);
    if (Object.hasOwn(index, key) && index[key] !== target) {
      throw new Error('conflicting route: ' + key);
    }
    index[key] = target;
  }
  return index;
}

export { BASE_PATH, REPO_ROOT, EXPLICIT_ENTRIES };
