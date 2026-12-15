// =============================================================================
// src/lib/dependencies.js
//
// Modelo de dependencias de recursos para el explorador WEB19.
//
// Las relaciones se extraen de fuentes canónicas (documentación, SCL, XML).
// Se distinguen:
//   - Confirmadas: verificadas mediante evidencia industrial.
//   - Declaradas: indicadas en la documentación pero sin evidencia de ejecución.
//   - Inferidas: deducidas automáticamente del código o estructura.
//
// No se inventan dependencias faltantes.
// =============================================================================

export const TIPO_RELACION = {
  CONFIRMADA: 'confirmada',
  DECLARADA: 'declarada',
  INFERIDA: 'inferida',
};

export const TIPO_DEPENDENCIA = {
  DEPENDS_ON: 'depends_on',
  USED_BY: 'used_by',
  EXTERNA: 'externa',
  DOCUMENTAL: 'documental',
};

/**
 * Una dependencia entre dos recursos.
 * @typedef {object} Dependencia
 * @property {string} origen - ID del recurso origen.
 * @property {string} destino - ID del recurso destino.
 * @property {string} tipo - Tipo de dependencia.
 * @property {string} grado - 'confirmada' | 'declarada' | 'inferida'.
 * @property {string|null} fuente - Fuente de la relación.
 * @property {string|null} evidencia - Evidencia de respaldo.
 */

/**
 * Modelo de grafo de dependencias.
 */
export class GrafoDependencias {
  constructor() {
    /** @type {Map<string, Dependencia[]>} Aristas de salida (origen → destino). */
    this.adyacencia = new Map();
    /** @type {Set<string>} Todos los nodos. */
    this.nodos = new Set();
  }

  /**
   * Añade un recurso (nodo) al grafo.
   */
  addNodo(id) {
    this.nodos.add(id);
    if (!this.adyacencia.has(id)) {
      this.adyacencia.set(id, []);
    }
  }

  /**
   * Añade una dependencia (arista dirigida).
   */
  addDependencia(origen, destino, tipo, grado, fuente = null, evidencia = null) {
    this.addNodo(origen);
    this.addNodo(destino);
    const arista = { origen, destino, tipo, grado, fuente, evidencia };
    this.adyacencia.get(origen).push(arista);
    return arista;
  }

  /**
   * Devuelve las dependencias directas de un recurso (a qué depende).
   */
  getDirectas(id) {
    return (this.adyacencia.get(id) || []).slice();
  }

  /**
   * Devuelve los recursos que dependen de uno dado (quiénes lo usan).
   */
  getDependientes(id) {
    const result = [];
    for (const [origen, aristas] of this.adyacencia) {
      for (const a of aristas) {
        if (a.destino === id) result.push({ ...a, origen });
      }
    }
    return result;
  }

  /**
   * Devuelve dependencias transitivas (BFS) desde un recurso.
   * @returns {Set<string>} IDs de recursos alcanzables.
   */
  getTransitivas(id) {
    const visitados = new Set();
    const cola = [id];
    while (cola.length > 0) {
      const actual = cola.shift();
      for (const a of this.adyacencia.get(actual) || []) {
        if (!visitados.has(a.destino)) {
          visitados.add(a.destino);
          cola.push(a.destino);
        }
      }
    }
    return visitados;
  }

  /**
   * Detecta ciclos en el grafo (DFS).
   * @returns {string[][]} Lista de ciclos (cada uno es un array de IDs).
   */
  detectarCiclos() {
    const ciclos = [];
    const visitado = new Set();
    const pila = [];

    const dfs = (nodo, camino) => {
      if (camino.includes(nodo)) {
        const idx = camino.indexOf(nodo);
        ciclos.push(camino.slice(idx));
        return;
      }
      if (visitado.has(nodo)) return;
      visitado.add(nodo);
      camino.push(nodo);
      for (const a of this.adyacencia.get(nodo) || []) {
        dfs(a.destino, camino);
      }
      camino.pop();
    };

    for (const nodo of this.nodos) {
      if (!visitado.has(nodo)) {
        dfs(nodo, []);
      }
    }
    return ciclos;
  }

  /**
   * Orden topológico de los recursos (Kahn's algorithm).
   * @returns {string[]|null} Orden topológico o null si hay ciclos.
   */
  ordenTopologico() {
    const gradoEntrada = new Map();
    for (const nodo of this.nodos) gradoEntrada.set(nodo, 0);
    for (const [origen, aristas] of this.adyacencia) {
      for (const a of aristas) {
        gradoEntrada.set(a.destino, (gradoEntrada.get(a.destino) || 0) + 1);
      }
    }

    const cola = [...this.nodos].filter(n => gradoEntrada.get(n) === 0);
    const orden = [];

    while (cola.length > 0) {
      const n = cola.shift();
      orden.push(n);
      for (const a of this.adyacencia.get(n) || []) {
        const g = gradoEntrada.get(a.destino) - 1;
        gradoEntrada.set(a.destino, g);
        if (g === 0) cola.push(a.destino);
      }
    }

    return orden.length === this.nodos.size ? orden : null;
  }

  /**
   * Recursos aislados (sin dependencias entrantes ni salientes reales).
   * Un nodo añadido con addNodo pero sin aristas no se considera con relaciones.
   */
  getAislados() {
    const conRelacionesSalientes = new Set();
    const conRelacionesEntrantes = new Set();
    for (const [origen, aristas] of this.adyacencia) {
      if (aristas.length > 0) conRelacionesSalientes.add(origen);
      for (const a of aristas) conRelacionesEntrantes.add(a.destino);
    }
    const conRelaciones = new Set([...conRelacionesSalientes, ...conRelacionesEntrantes]);
    return [...this.nodos].filter(n => !conRelaciones.has(n));
  }
}

/**
 * Crea un grafo vacío.
 */
export function crearGrafo() {
  return new GrafoDependencias();
}

// =============================================================================
// Normalización de identificadores
// =============================================================================

/**
 * Reduce una referencia (ruta de repositorio o id de colección) a su nombre base
 * sin extensión. Ejemplos:
 *   'tipos-de-datos/udt-analog-input' -> 'udt-analog-input'
 *   '/biblioteca/ficha/udt-motor/'    -> 'udt-motor'
 *   'udt-motor.md'                    -> 'udt-motor'
 *
 * @param {unknown} valor
 * @returns {string}
 */
export function normalizarId(valor) {
  if (typeof valor !== 'string') return '';
  const limpio = valor.trim().replace(/^\/+/, '').replace(/\/+$/, '');
  if (!limpio) return '';
  const base = limpio.split('/').pop() || '';
  return base.replace(/\.md$/i, '');
}

/**
 * Clave de comparación tolerante a separadores. Permite emparejar referencias
 * como 'udt-analog-input' con el id de colección 'udt-analoginput' sin
 * inventar equivalencias semánticas: solo ignora separadores y mayúsculas.
 *
 * @param {unknown} valor
 * @returns {string}
 */
export function claveRecurso(valor) {
  return normalizarId(valor).toLowerCase().replace(/[^a-z0-9]/g, '');
}

/**
 * Clave canónica de una relación dirigida, usada en el registro de evidencias.
 * @param {string} origen
 * @param {string} destino
 * @returns {string}
 */
export function claveRelacion(origen, destino) {
  return `${origen}->${destino}`;
}

// =============================================================================
// Construcción de relaciones desde metadatos canónicos
// =============================================================================

/**
 * Construye aristas dirigidas (origen depende de destino) a partir de los
 * metadatos `depends_on` y `used_by` de cada recurso.
 *
 * Semántica:
 *   - `A.depends_on = [B]` -> arista A -> B (A depende de B).
 *   - `A.used_by = [X]`    -> arista X -> A (X depende de A; relación invertida).
 *
 * Un destino que no corresponde a ningún recurso conocido no se inventa: se
 * registra en `noResueltas` con su origen y la fuente que lo declara.
 *
 * Grado de la relación (evidencia específica):
 *   - `confirmada` SOLO si existe una entrada en `evidencias` para la pareja
 *     concreta con una referencia de evidencia no vacía.
 *   - `declarada` en el resto de los casos. Que ambos recursos estén
 *     verificados individualmente NO confirma su relación.
 *
 * @param {Array<{id: string, depends_on?: string[], used_by?: string[]}>} recursos
 * @param {{evidencias?: Record<string, {evidencia: string, fuente?: string}>}} [opciones]
 * @returns {{relaciones: import('./dependencies.js').Dependencia[], noResueltas: Array<object>}}
 */
export function construirRelaciones(recursos, opciones = {}) {
  const evidencias = opciones.evidencias || {};
  const indice = new Map();
  for (const recurso of recursos) {
    const id = normalizarId(recurso && recurso.id);
    if (id) indice.set(claveRecurso(id), id);
  }

  const relaciones = [];
  const noResueltas = [];
  const vistas = new Set();

  function emitir(origen, destinoDeclarado, tipo, fuente) {
    const destino = indice.get(claveRecurso(destinoDeclarado));
    if (!destino) {
      noResueltas.push({ origen, destino: destinoDeclarado, tipo, fuente });
      return;
    }
    if (destino === origen) {
      noResueltas.push({ origen, destino, tipo, fuente, motivo: 'autodependencia' });
      return;
    }
    const clave = claveRelacion(origen, destino);
    if (vistas.has(clave)) return;
    vistas.add(clave);

    const registro = Object.prototype.hasOwnProperty.call(evidencias, clave)
      ? evidencias[clave]
      : null;
    const refEvidencia =
      registro && typeof registro.evidencia === 'string' ? registro.evidencia.trim() : '';
    const grado = refEvidencia ? TIPO_RELACION.CONFIRMADA : TIPO_RELACION.DECLARADA;

    relaciones.push({
      origen,
      destino,
      tipo,
      grado,
      fuente,
      evidencia: refEvidencia || null,
    });
  }

  for (const recurso of recursos) {
    if (!recurso) continue;
    const id = normalizarId(recurso.id);
    if (!id) continue;

    for (const destino of recurso.depends_on || []) {
      emitir(id, destino, TIPO_DEPENDENCIA.DEPENDS_ON, `frontmatter depends_on de ${id}`);
    }
    for (const origen of recurso.used_by || []) {
      emitir(normalizarId(origen), id, TIPO_DEPENDENCIA.USED_BY, `frontmatter used_by de ${id}`);
    }
  }

  return { relaciones, noResueltas };
}

/**
 * Crea un grafo poblado con recursos y relaciones.
 * @param {Array<{id: string}>} recursos
 * @param {Array<object>} relaciones
 * @returns {GrafoDependencias}
 */
export function construirGrafo(recursos, relaciones) {
  const grafo = crearGrafo();
  for (const recurso of recursos) {
    const id = normalizarId(recurso && recurso.id);
    if (id) grafo.addNodo(id);
  }
  for (const r of relaciones || []) {
    grafo.addDependencia(r.origen, r.destino, r.tipo, r.grado, r.fuente, r.evidencia);
  }
  return grafo;
}
