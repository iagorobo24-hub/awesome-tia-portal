// =============================================================================
// src/lib/interfaces.js
//
// Modelo canónico de interfaces de bloques TIA Portal, extraído de fuentes
// canónicas (SCL, XML). No se inventan parámetros.
//
// Cada interfaz incluye:
//   - nombre: nombre del bloque.
//   - tipo: 'FC' | 'FB'.
//   - estado: 'implementada' | 'propuesta'.
//   - fuente: origen de la interfaz (archivo SCL, XML, etc.).
//   - entradas: array de { nombre, tipo, valorDefecto, descripcion }.
//   - salidas: array de { nombre, tipo, descripcion }.
//   - inOut: array de { nombre, tipo, descripcion }.
//   - requiereDB: boolean (FB necesita DB de instancia).
//   - esVoid: boolean (FC sin valor de retorno asignable).
// =============================================================================

// ---------------------------------------------------------------------------
// FC_Escalado — Interfaz extraída de bloques-de-funcion/fc-escalado/FC_Escalado.scl
//
// FUNCTION "FC_Escalado" : Void
//   VAR_INPUT: iValorCrudo : Int, iRawMin : Int, iRawMax : Int,
//              rEscalaMin : Real, rEscalaMax : Real
//   VAR_OUTPUT: rEscalado : Real
// Es Void: no se puede asignar su retorno; la salida es rEscalado.
// ---------------------------------------------------------------------------
export const INTERFC_Escalado = {
  nombre: 'FC_Escalado',
  tipo: 'FC',
  estado: 'implementada',
  fuente: 'bloques-de-funcion/fc-escalado/FC_Escalado.scl',
  esVoid: true,
  requiereDB: false,
  entradas: [
    { nombre: 'iValorCrudo', tipo: 'Int', valorDefecto: 0, descripcion: 'Valor crudo de la entrada analógica' },
    { nombre: 'iRawMin', tipo: 'Int', valorDefecto: 0, descripcion: 'Raw que corresponde al mínimo de escala' },
    { nombre: 'iRawMax', tipo: 'Int', valorDefecto: 27648, descripcion: 'Raw que corresponde al máximo de escala' },
    { nombre: 'rEscalaMin', tipo: 'Real', valorDefecto: 0.0, descripcion: 'Valor de ingeniería del raw mínimo' },
    { nombre: 'rEscalaMax', tipo: 'Real', valorDefecto: 10.0, descripcion: 'Valor de ingeniería del raw máximo' },
  ],
  salidas: [
    { nombre: 'rEscalado', tipo: 'Real', descripcion: 'Valor escalado en unidades de ingeniería' },
  ],
  inOut: [],
};

// ---------------------------------------------------------------------------
// FB_AlarmLatch — Interfaz extraída de bloques-de-funcion/fb-alarm-latch/FB_AlarmLatch.scl
//
// FUNCTION_BLOCK "FB_AlarmLatch"
//   VAR_INPUT: Condition : Bool, CmdAck : Bool, Enable : Bool := TRUE,
//              OnDelay : Time := T#0S
//   VAR_OUTPUT: Active : Bool, Latched : Bool, Unacked : Bool,
//              GoneUnacked : Bool, Horn : Bool
// Requiere DB de instancia.
// ---------------------------------------------------------------------------
export const INTERF_FB_AlarmLatch = {
  nombre: 'FB_AlarmLatch',
  tipo: 'FB',
  estado: 'implementada',
  fuente: 'bloques-de-funcion/fb-alarm-latch/FB_AlarmLatch.scl',
  esVoid: false,
  requiereDB: true,
  entradas: [
    { nombre: 'Condition', tipo: 'Bool', valorDefecto: false, descripcion: 'Condición de alarma, ya evaluada' },
    { nombre: 'CmdAck', tipo: 'Bool', valorDefecto: false, descripcion: 'Reconocimiento del operador' },
    { nombre: 'Enable', tipo: 'Bool', valorDefecto: true, descripcion: 'FALSE: alarma inhibida (bypass)' },
    { nombre: 'OnDelay', tipo: 'Time', valorDefecto: 'T#0S', descripcion: 'Filtro antirrebote de la condición' },
  ],
  salidas: [
    { nombre: 'Active', tipo: 'Bool', descripcion: 'La condición está presente ahora' },
    { nombre: 'Latched', tipo: 'Bool', descripcion: 'Enclavada: hubo alarma y falta ack' },
    { nombre: 'Unacked', tipo: 'Bool', descripcion: 'Pendiente de reconocer' },
    { nombre: 'GoneUnacked', tipo: 'Bool', descripcion: 'La causa se fue y nadie la reconoció' },
    { nombre: 'Horn', tipo: 'Bool', descripcion: 'Debe sonar la sirena' },
  ],
  inOut: [],
};

// ---------------------------------------------------------------------------
// Registro de todas las interfaces disponibles.
// ---------------------------------------------------------------------------
export const INTERFACES = {
  FC_Escalado: INTERFC_Escalado,
  FB_AlarmLatch: INTERF_FB_AlarmLatch,
};

/**
 * Obtiene una interfaz por nombre del bloque.
 * @param {string} nombreBloque
 * @returns {object|null}
 */
export function obtenerInterfaz(nombreBloque) {
  return INTERFACES[nombreBloque] || null;
}

/**
 * Lista todas las interfaces disponibles.
 * @returns {object[]}
 */
export function listarInterfaces() {
  return Object.values(INTERFACES);
}

/**
 * Valida si un nombre de parámetro pertenece a una interfaz dada.
 * @param {string} nombreBloque
 * @param {string} nombreParametro
 * @returns {boolean}
 */
export function esParametroValido(nombreBloque, nombreParametro) {
  const iface = obtenerInterfaz(nombreBloque);
  if (!iface) return false;
  const todos = [
    ...iface.entradas.map(e => e.nombre),
    ...iface.salidas.map(s => s.nombre),
    ...iface.inOut.map(io => io.nombre),
  ];
  return todos.includes(nombreParametro);
}
