/**
 * Registro único de rutas — Awesome TIA Portal.
 *
 * Única fuente de verdad para:
 *   - Navegación principal y lateral.
 *   - Catálogo y fichas.
 *   - Migas de pan.
 *   - Recursos relacionados.
 *   - Sitemap.
 *   - Compatibilidad histórica con URLs de Docsify (fragmento #/).
 *
 * Cada entrada describe:
 *   id:       identificador único de la ruta.
 *   label:    etiqueta para la navegación.
 *   path:     ruta nueva en el portal Astro (relativa a la base de GitHub Pages).
 *   category: categoría de navegación (inicio, biblioteca, aprender, herramientas, ia, validacion, proyecto).
 *   status:   'available' (página construida) | 'pending' (destino provisional: documento original en GitHub).
 *   docsUrl:  cuando status === 'pending', URL del documento original en GitHub.
 *   parent:   ID de la ruta padre para migas de pan.
 */

export type RouteStatus = "available" | "pending";

export interface RouteEntry {
  id: string;
  label: string;
  path: string;
  category: string;
  status: RouteStatus;
  docsUrl?: string;
  parent?: string;
}

/**
 * Navegación principal del portal (órden de presentación).
 * Cada entrada puede agrupar subcategorías.
 */
export const NAVIGATION: RouteEntry[] = [
  { id: "inicio", label: "Inicio", path: "/", category: "inicio", status: "available" },
  { id: "biblioteca", label: "Biblioteca", path: "/biblioteca/", category: "biblioteca", status: "available" },
  { id: "aprender", label: "Aprender", path: "/aprender/", category: "aprender", status: "available" },
  { id: "tutoriales", label: "Tutoriales", path: "/tutoriales/", category: "tutoriales", status: "available" },
  { id: "demostraciones", label: "Demostraciones", path: "/demostraciones/", category: "demostraciones", status: "available" },
  { id: "herramientas", label: "Herramientas", path: "/herramientas/", category: "herramientas", status: "available" },
  { id: "ia", label: "IA y automatización", path: "/ia/", category: "ia", status: "available" },
  { id: "validacion", label: "Validación", path: "/validacion/", category: "validacion", status: "available" },
  { id: "dependencias", label: "Dependencias", path: "/dependencias/", category: "dependencias", status: "available" },
  { id: "diagramas", label: "Diagramas de interfaces", path: "/biblioteca/diagramas/", category: "biblioteca", status: "available" },
  { id: "guias", label: "Guías prácticas", path: "/aprender/guias/", category: "aprender", status: "available" },
  { id: "referencias", label: "Referencias formativas", path: "/aprender/referencias/", category: "aprender", status: "available" },
  { id: "ia-catalogo", label: "Catálogo de herramientas IA", path: "/ia/catalogo/", category: "ia", status: "available" },
  { id: "ia-comparador", label: "Comparador de herramientas IA", path: "/ia/comparador/", category: "ia", status: "available" },
  { id: "cronologia", label: "Cronología de validaciones", path: "/validacion/cronologia/", category: "validacion", status: "available" },
  { id: "proyecto", label: "Proyecto", path: "/proyecto/", category: "proyecto", status: "available" },
];

/**
 * Todas las rutas de fichas de recursos (generadas desde los README originales).
 * Se rellena en tiempo de build desde la colección de contenido.
 */
export const RESOURCE_ROUTES: RouteEntry[] = [];

/**
 * Devuelve una entrada de navegación por su ID.
 */
export function getNavEntry(id: string): RouteEntry | undefined {
  return NAVIGATION.find((n) => n.id === id);
}

/**
 * Devuelve todas las entradas de navegación con estado 'available'.
 */
export function getAvailableNav(): RouteEntry[] {
  return NAVIGATION.filter((n) => n.status === "available");
}

/**
 * Devuelve todas las entradas de navegación (incluyendo pendientes).
 */
export function getAllNav(): RouteEntry[] {
  return NAVIGATION;
}
