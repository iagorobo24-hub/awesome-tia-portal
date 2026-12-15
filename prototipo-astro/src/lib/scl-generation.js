// =============================================================================
// src/lib/scl-generation.js
//
// Generación de llamadas SCL a partir de interfaces canónicas.
//
// Contrato:
//   - No genera asignaciones de retorno para funciones Void.
//   - No añade prefijos automáticamente a nombres de parámetros.
//   - No inventa parámetros no documentados.
//   - Valida nombres, valores y expresiones admitidas según el tipo del parámetro.
//   - Distingue DB de instancia y multiinstancia.
//   - Conecta salidas en los ejemplos de llamada usando la sintaxis => de SCL.
//   - Los resultados se identifican como borradores pendientes de validación industrial.
//   - Las interfaces se derivan de los archivos SCL originales (ver interfaces.js).
// =============================================================================

import { obtenerInterfaz, esParametroValido, listarInterfaces } from './interfaces.js';
import { analizarLiteralTIME } from './math/time.js';
import { validarInt, validarReal, validarIdentificadorSCL } from './validation.js';

// Caracteres no permitidos en identificadores SCL.
const ID_INVALIDO = /[^a-zA-Z0-9_]/;

/**
 * Valida un valor literal para un parámetro SCL según su tipo.
 * @param {string} valor - Valor como cadena.
 * @param {string} tipo - Tipo SCL: 'Bool', 'Int', 'Real', 'Time', u otro.
 * @returns {object} { valido, error }
 */
function validarValorPorTipo(valor, tipo) {
  if (valor === null || valor === undefined) {
    return { valido: false, error: 'Valor no definido.' };
  }
  const v = String(valor).trim();
  if (v === '') {
    return { valido: false, error: 'Valor vacío.' };
  }

  switch (tipo) {
    case 'Bool': {
      if (!/^(TRUE|FALSE)$/i.test(v)) {
        return { valido: false, error: `Se espera TRUE o FALSE, se recibió "${v}".` };
      }
      return { valido: true, error: null };
    }
    case 'Int': {
      const r = validarInt(v);
      if (!r.valido) return { valido: false, error: r.error };
      return { valido: true, error: null };
    }
    case 'Real': {
      const r = validarReal(v);
      if (!r.valido) return { valido: false, error: r.error };
      return { valido: true, error: null };
    }
    case 'Time': {
      const r = analizarLiteralTIME(v);
      if (!r.valido) return { valido: false, error: `Literal TIME inválido: ${r.error}` };
      return { valido: true, error: null };
    }
    default:
      // Para otros tipos, validación básica
      return { valido: true, error: null };
  }
}

/**
 * Formatea un valor para SCL según su tipo.
 * @param {string} valor - Valor como cadena.
 * @param {string} tipo - Tipo SCL.
 * @returns {string}
 */
function formatearValorSCL(valor, tipo) {
  const v = String(valor).trim();
  if (tipo === 'Int') return String(validarInt(v).valor);

  if (/^(TRUE|FALSE)$/i.test(v)) return v.toUpperCase();
  if (/^T#/i.test(v)) return v;
  if (/^".*"$/.test(v)) return v;
  return v;
}

/**
 * Valida un nombre de identificador SCL.
 * @param {string} nombre
 * @returns {boolean}
 */
function esIdentificadorValido(nombre) {
  if (!nombre || typeof nombre !== 'string') return false;
  if (ID_INVALIDO.test(nombre)) return false;
  if (/^\d/.test(nombre)) return false;
  return true;
}

/**
 * Genera una llamada SCL a un bloque FC o FB a partir de su interfaz canónica
 * y los valores proporcionados por el usuario.
 *
 * Contrato de llamada (contrastado con los arneses originales del repositorio):
 *   - FC:      "FC"(entradas := ..., salidas => "destino");
 *   - FB:      "NombreDBInstancia"(entradas := ..., salidas => "destino");
 *   - Multi:   #nombreInstancia(...) declarada como Static del FB contenedor.
 *
 * @param {string} nombreBloque - Nombre del bloque (FC_Escalado, FB_AlarmLatch, etc.).
 * @param {object} valores - Mapa de nombre de parámetro → valor.
 * @param {object} opciones - {
 *   nombreInstancia, dbInstancia (alias heredado), multiinstancia,
 *   destinosSalida: { nombreParametro: 'variableDestino' }
 * }.
 * @returns {object} { codigo, valido, errores, tipoInterfaz }
 */
export function generarLlamadaSCL(nombreBloque, valores = {}, opciones = {}) {
  const iface = obtenerInterfaz(nombreBloque);
  if (!iface) {
    return {
      codigo: null,
      valido: false,
      errores: [`Bloque "${nombreBloque}" no tiene interfaz documentada.`],
      tipoInterfaz: null,
    };
  }

  const errores = [];
  const asignaciones = [];

  // Validar parámetros de entrada.
  for (const entrada of iface.entradas) {
    const nombre = entrada.nombre;
    const valor = valores[nombre] !== undefined ? valores[nombre] : entrada.valorDefecto;

    if (!esIdentificadorValido(nombre)) {
      errores.push(`Nombre de parámetro inválido: ${nombre}`);
      continue;
    }

    const vr = validarValorPorTipo(valor, entrada.tipo);
    if (!vr.valido) {
      errores.push(`Parámetro "${nombre}" (${entrada.tipo}): ${vr.error}`);
      continue;
    }
    asignaciones.push(`  ${nombre} := ${formatearValorSCL(valor, entrada.tipo)}`);
  }

  // Validar que no se proporcionen parámetros no documentados.
  for (const clave of Object.keys(valores)) {
    if (!esParametroValido(nombreBloque, clave)) {
      errores.push(`Parámetro no documentado en ${nombreBloque}: "${clave}".`);
    }
  }

  if (errores.length > 0) {
    return {
      codigo: null,
      valido: false,
      errores,
      tipoInterfaz: iface,
    };
  }

  // Construir la llamada SCL.
  const destinosSalida = opciones.destinosSalida || {};
  // Deliberately narrow candidate: simple quoted symbols or local # identifiers.
  for (const [name,dest] of Object.entries(destinosSalida)) {
    if (!iface.salidas.some(s=>s.nombre===name) || typeof dest!=="string" || !/^(?:"[A-Za-z_][A-Za-z0-9_]*"|#[A-Za-z_][A-Za-z0-9_]*)$/.test(dest)) {
      errores.push("Destino de salida no admitido: "+name);
    }
  }
  if (errores.length) return {codigo:null,valido:false,errores,tipoInterfaz:iface};

  // Cada salida se conecta con => a una variable destino. Si no se indica
  // destino, se usa el mismo nombre entre comillas como marcador explícito.
  const parametrosSalida = iface.salidas.map((s) => {
    const destino = destinosSalida[s.nombre] || `"${s.nombre}"`;
    return `  ${s.nombre} => ${destino}`;
  });

  let codigo;
  if (iface.tipo === 'FC') {
    // FC: llamada directa. Para funciones Void, los parámetros de salida se
    // conectan usando => para asignar el resultado a una variable externa.
    const allParams = asignaciones.concat(parametrosSalida);
    codigo = `"${iface.nombre}"(\n${allParams.join(",\n")}\n);`;

    // Añadir nota sobre las salidas.
    if (iface.salidas.length > 0) {
      const salidas = iface.salidas
        .map(
          (s) =>
            `// ${s.nombre}: sustituir ${destinosSalida[s.nombre] || `"${s.nombre}"`} por la variable PLC que recibe el resultado.`
        )
        .join('\n');
      codigo += `\n${salidas}`;
    }
  } else {
    // FB: la llamada se hace sobre el nombre del DB de instancia, no sobre el
    // tipo. Contrato del arnés original:
    //   "AlarmPump"(Condition := "Condition", Active => "Active");
    const nombreInstancia = opciones.nombreInstancia || opciones.dbInstancia || iface.nombre;

    if (!esIdentificadorValido(nombreInstancia)) {
      errores.push(`Nombre de instancia inválido: "${nombreInstancia}".`);
      return { codigo: null, valido: false, errores, tipoInterfaz: iface };
    }

    if (opciones.multiinstancia) {
      // Multiinstancia: instancia declarada como variable Static del FB que la
      // contiene. En SCL se invoca con #nombreInstancia.
      codigo = `#${nombreInstancia}(\n${asignaciones.concat(parametrosSalida).join(',\n')}\n);`;
      codigo += `\n// Multiinstancia: declarar "${nombreInstancia}" : "${iface.nombre}"; en la sección Static del FB contenedor.`;
    } else {
      // Instancia simple: el nombre del DB de instancia es el que se invoca.
      codigo = `"${nombreInstancia}"(\n${asignaciones.concat(parametrosSalida).join(',\n')}\n);`;
      codigo += `\n// DB de instancia: "${nombreInstancia}" es un DB del tipo "${iface.nombre}".`;
    }

    // Añadir información sobre salidas para FB.
    if (iface.salidas.length > 0) {
      const salidas = iface.salidas
        .map((s) => `// ${s.nombre}: valor retenido en "${nombreInstancia}".${s.nombre} si no se conecta.`)
        .join('\n');
      codigo += `\n${salidas}`;
    }
  }

  return {
    codigo,
    valido: true,
    errores: [],
    tipoInterfaz: iface,
  };
}

/**
 * Genera la declaración asociada a una instancia de FB.
 *
 * En STEP 7 (TIA Portal) un DB de instancia simple se crea en el árbol del
 * proyecto y se invoca por su nombre; no existe una declaración SCL equivalente
 * dentro de un bloque. Una multiinstancia sí se declara como variable estática
 * del FB que la contiene.
 *
 * @param {string} nombreBloque
 * @param {string} nombreInstancia - Nombre del DB de instancia o de la multiinstancia.
 * @param {{multiinstancia?: boolean}} [opciones]
 * @returns {object} { declaracion, nota, valido, errores }
 */
export function generarDeclaracionInstancia(nombreBloque, nombreInstancia, opciones = {}) {
  const iface = obtenerInterfaz(nombreBloque);
  if (!iface) {
    return {
      declaracion: null,
      nota: null,
      valido: false,
      errores: [`Bloque "${nombreBloque}" no encontrado.`],
    };
  }

  if (!iface.requiereDB) {
    return {
      declaracion: null,
      nota: null,
      valido: false,
      errores: [`${nombreBloque} es un FC y no requiere DB de instancia.`],
    };
  }

  const errores = [];
  if (!esIdentificadorValido(nombreInstancia)) {
    errores.push(`Nombre de instancia inválido: "${nombreInstancia}".`);
  }
  if (errores.length > 0) {
    return { declaracion: null, nota: null, valido: false, errores };
  }

  if (opciones.multiinstancia) {
    return {
      declaracion: `${nombreInstancia} : "${iface.nombre}";`,
      nota: `Declarar en la sección Static del FB contenedor; se invoca con #${nombreInstancia}(...).`,
      valido: true,
      errores: [],
    };
  }

  return {
    declaracion: null,
    nota: `Crear en el árbol del proyecto un DB de instancia del tipo "${iface.nombre}" llamado "${nombreInstancia}". La llamada SCL usa directamente ese nombre.`,
    valido: true,
    errores: [],
  };
}

/**
 * Verifica que una interfaz coincida con los parámetros de un archivo SCL.
 * Esta función compara la interfaz canónica con una lista de parámetros
 * extraídos del archivo SCL original.
 *
 * @param {string} nombreBloque - Nombre del bloque.
 * @param {string[]} parametrosSCL - Nombres de parámetros del archivo SCL.
 * @returns {object} { coinciden, faltanEnSCL, faltanEnInterfaz }
 */
export function verificarInterfazContraSCL(nombreBloque, parametrosSCL) {
  const iface = obtenerInterfaz(nombreBloque);
  if (!iface) {
    return { coinciden: false, faltanEnSCL: [], faltanEnInterfaz: [], error: 'Bloque no encontrado' };
  }

  const parametrosInterfaz = new Set([
    ...iface.entradas.map(e => e.nombre),
    ...iface.salidas.map(s => s.nombre),
    ...iface.inOut.map(io => io.nombre),
  ]);

  const parametrosSCLSet = new Set(parametrosSCL);

  const faltanEnSCL = [...parametrosInterfaz].filter(p => !parametrosSCLSet.has(p));
  const faltanEnInterfaz = [...parametrosSCLSet].filter(p => !parametrosInterfaz.has(p));

  return {
    coinciden: faltanEnSCL.length === 0 && faltanEnInterfaz.length === 0,
    faltanEnSCL,
    faltanEnInterfaz,
  };
}

/**
 * Lista todas las interfaces disponibles.
 * @returns {object[]}
 */
export { listarInterfaces };
