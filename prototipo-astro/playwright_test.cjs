const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

process.env.PORT = '0';
const { startServer, BASE: BASE_PATH } = require('./test-server.cjs');

const HOST = 'localhost';
let PORT = null;
let BASE = null;
const OUT = path.join(__dirname, 'screenshots_rec');
fs.mkdirSync(OUT, { recursive: true });

let passed = 0;
let failed = 0;
const results = [];
const errors = [];

function log(status, test, detail = '') {
  const mark = status === 'PASS' ? '✓' : '✗';
  results.push(`${mark} ${test}${detail ? ' — ' + detail : ''}`);
  if (status === 'PASS') passed++; else if (status === 'FAIL') failed++;
  console.log(`${mark} ${test}${detail ? ' — ' + detail : ''}`);
}

async function gatherErrors(page) {
  page.on('console', msg => {
    if (msg.type() === 'error') errors.push(`CONSOLE [${page.url()}] ${msg.text()}`);
  });
  page.on('pageerror', err => errors.push(`PAGE [${page.url()}] ${err.message}`));
  page.on('requestfailed', req => errors.push(`REQ FAIL [${req.url()}] ${req.failure().errorText}`));
  page.on('response', res => {
    if (res.status() >= 400) errors.push(`HTTP ${res.status()} [${res.url()}]`);
  });
}

async function expectText(page, selector, expected, testName) {
  const el = page.locator(selector).first();
  const val = await el.textContent().catch(() => '');
  const ok = val.trim() === expected;
  log(ok ? 'PASS' : 'FAIL', testName, `esperado: "${expected}", obtenido: "${val.trim()}"`);
}

async function expectContains(page, selector, text, testName) {
  const el = page.locator(selector).first();
  const val = await el.textContent().catch(() => '');
  const ok = val.includes(text);
  log(ok ? 'PASS' : 'FAIL', testName, `esperado contener "${text}", obtenido: "${val.trim()}"`);
}

async function expectElementCount(page, selector, expectedCount, testName) {
  const count = await page.locator(selector).count();
  const ok = count === expectedCount;
  log(ok ? 'PASS' : 'FAIL', testName, `esperado ${expectedCount}, obtenido: ${count}`);
}

(async () => {
  PORT = await startServer();
  BASE = `http://${HOST}:${PORT}${BASE_PATH.replace(/\/$/, '')}`;
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    ignoreHTTPSErrors: true,
    viewport: { width: 1366, height: 768 },
    permissions: ['clipboard-read', 'clipboard-write'],
  });

  // ============ PORTADA ============
  {
    const page = await context.newPage();
    gatherErrors(page);
    try {
      const res = await page.goto(BASE + '/', { waitUntil: 'networkidle', timeout: 20000 });
      log(res.status() === 200 ? 'PASS' : 'FAIL', 'Portada carga', `HTTP ${res.status()}`);
      const title = await page.title();
      log(title.includes('Awesome TIA Portal') ? 'PASS' : 'FAIL', 'Portada title', title);
      const h1 = await page.locator('h1').count();
      log(h1 > 0 ? 'PASS' : 'FAIL', 'Portada tiene h1', `${h1} elemento(s)`);
      await page.screenshot({ path: path.join(OUT, 'portada.png'), fullPage: true });
    } catch (e) { log('FAIL', 'Portada', e.message); }
    await page.close();
  }

  // ---------- NAVEGACIÓN PRINCIPAL ----------
  const areas = [
    { name: 'Inicio', url: '/' },
    { name: 'Biblioteca', url: '/biblioteca/' },
    { name: 'Aprender', url: '/aprender/' },
    { name: 'Herramientas', url: '/herramientas/' },
    { name: 'IA y automatización', url: '/ia/' },
    { name: 'Validación', url: '/validacion/' },
    { name: 'Proyecto', url: '/proyecto/' },
  ];
  for (const a of areas) {
    const page = await context.newPage();
    gatherErrors(page);
    try {
      const res = await page.goto(BASE + a.url, { waitUntil: 'networkidle', timeout: 20000 });
      const ok = res.status() === 200;
      log(ok ? 'PASS' : 'FAIL', `Navegación: ${a.name}`, `HTTP ${res.status()}`);
      const h1Count = await page.locator('h1').count();
      log(h1Count > 0 ? 'PASS' : 'FAIL', `  ${a.name} tiene h1`, `${h1Count}`);
      await page.screenshot({ path: path.join(OUT, `nav_${a.name.replace(/[^a-z0-9]/gi,'_')}.png`), fullPage: true });
    } catch (e) { log('FAIL', `Navegación: ${a.name}`, e.message); }
    await page.close();
  }

  // ---------- CALCULADORA ANALÓGICA (contenido exacto) ----------
  {
    const page = await context.newPage();
    gatherErrors(page);
    try {
      await page.goto(BASE + '/herramientas/calculadora-analogica/', { waitUntil: 'networkidle', timeout: 20000 });
      log('PASS', 'Calculadora analógica carga', 'Página accesible');

      const rawInput = page.locator('#raw').first();
      await rawInput.click();
      await rawInput.fill('13824');
      await page.waitForTimeout(500);
      const res1 = await page.locator('#resultadoValor').textContent();
      log(Math.abs(parseFloat(res1) - 5) < 0.01 ? 'PASS' : 'FAIL', 'Calculadora analógica cálculo exacto', `raw 13824 → 5.00, obtenido: ${res1}`);

      await rawInput.fill('27648');
      await page.waitForTimeout(500);
      const res2 = await page.locator('#resultadoValor').textContent();
      log(Math.abs(parseFloat(res2) - 10) < 0.01 ? 'PASS' : 'FAIL', 'Calculadora analógica cambio consecutivo', `raw 27648 → 10.00, obtenido: ${res2}`);

      await page.locator('#escalaMin').fill('5');
      await page.locator('#escalaMax').fill('5');
      const constant = await page.locator('#resultadoValor').textContent();
      const svgOk = await page.locator('#graficaEscala').evaluate(svg =>
        svg.querySelectorAll('line').length > 0 &&
        [...svg.querySelectorAll('*')].every(el => [...el.attributes].every(a => !/NaN|Infinity/.test(a.value))));
      log(svgOk && Math.abs(parseFloat(constant) - 5) < 0.01 ? 'PASS' : 'FAIL', 'Escala constante sin coordenadas invalidas', constant);
      await page.locator('#escalaMin').fill('0');
      await page.locator('#escalaMax').fill('10');
      await rawInput.fill('');
      const invalidScl = await page.locator('#codigoSCL').textContent();
      log(invalidScl.startsWith('// No se puede generar la llamada:') ? 'PASS' : 'FAIL', 'SCL no inventa valores ausentes', invalidScl);

      // Datos invalidos
      await rawInput.fill('abc');
      await page.waitForTimeout(300);
      const err = await page.locator('#errorMensaje').textContent();
      log(err.trim().length > 0 ? 'PASS' : 'FAIL', 'Calculadora analógica dato inválido', `mensaje: "${err.trim()}"`);

      // Recuperación con valor válido
      await rawInput.fill('1000');
      await page.waitForTimeout(500);
      const res3 = await page.locator('#resultadoValor').textContent();
      log(Math.abs(parseFloat(res3) - 0.36) < 0.01 ? 'PASS' : 'FAIL', 'Calculadora analógica recuperación', `raw 1000 → 0.36, obtenido: ${res3}`);

      // Copiar resultado con permisos de portapapeles
      const btnCopiar = page.locator('#copiarResultado').first();
      if ((await btnCopiar.count()) > 0) {
        await btnCopiar.click();
        await page.waitForTimeout(400);
        const estado = await page.locator('#estadoCopia').textContent();
        log(estado.includes('Resultado') ? 'PASS' : 'FAIL', 'Calculadora analógica portapapeles', `estado: "${estado.trim()}"`);
      }

      await page.screenshot({ path: path.join(OUT, 'calc_analogica.png'), fullPage: true });
    } catch (e) { log('FAIL', 'Calculadora analógica', e.message); }
    await page.close();
  }

  // ---------- CONVERSOR NUMÉRICO ----------
  {
    const page = await context.newPage();
    gatherErrors(page);
    try {
      await page.goto(BASE + '/herramientas/conversor-numerico/', { waitUntil: 'networkidle', timeout: 20000 });
      log('PASS', 'Conversor numérico carga', 'Página accesible');

      const tipoSelect = page.locator('#tipo').first();
      await tipoSelect.selectOption({ value: 'SINT' });
      await page.waitForTimeout(300);

      const valorInput = page.locator('#valor').first();
      await valorInput.click();
      await valorInput.fill('-1');
      await page.waitForTimeout(500);

      const resDec = await page.locator('#resDecimal').textContent();
      const resBin = await page.locator('#resBinario').textContent();
      const resHex = await page.locator('#resHex').textContent();
      log(resDec.includes('-1') ? 'PASS' : 'FAIL', 'Conversor SINT -1 decimal', `Valor: ${resDec}`);
      log(resBin.includes('11111111') ? 'PASS' : 'FAIL', 'Conversor SINT -1 binario', `Valor: ${resBin}`);
      log(resHex.includes('FF') ? 'PASS' : 'FAIL', 'Conversor SINT -1 hexadecimal', `Valor: ${resHex}`);

      await page.screenshot({ path: path.join(OUT, 'conv_numerico.png'), fullPage: true });
    } catch (e) { log('FAIL', 'Conversor numérico', e.message); }
    await page.close();
  }

  // ---------- EXPLORADOR DE BITS ----------
  {
    const page = await context.newPage();
    gatherErrors(page);
    try {
      await page.goto(BASE + '/herramientas/explorador-bits/', { waitUntil: 'networkidle', timeout: 20000 });
      log('PASS', 'Explorador de bits carga', 'Página accesible');

      const tipoSelect = page.locator('#tipoPalabra').first();
      await tipoSelect.selectOption({ value: 'BYTE' });
      await page.waitForTimeout(300);

      const bit3 = page.locator('.bit[data-index="3"]').first();
      if ((await bit3.count()) > 0) {
        await bit3.click();
        await page.waitForTimeout(300);
        const palDec = await page.locator('#palDec').textContent();
        log(palDec.includes('8') ? 'PASS' : 'FAIL', 'Explorador bits activar bit 3 BYTE', `Decimal: ${palDec}`);
      }

      await tipoSelect.selectOption({ value: 'WORD' });
      await page.waitForTimeout(300);
      const tipoActual = await tipoSelect.evaluate(el => el.value);
      log(tipoActual === 'WORD' ? 'PASS' : 'FAIL', 'Explorador bits cambiar ancho', `Ancho: ${tipoActual}`);

      // NOT(0) BYTE → 255 (0xFF)
      await page.locator('#opTipo').first().selectOption({ value: 'NOT' });
      await page.waitForTimeout(300);
      const opA = page.locator('#opA').first();
      await opA.click();
      await opA.fill('0');
      const btnOp = page.locator('#btnOp').first();
      await btnOp.click();
      await page.waitForTimeout(300);
      const resOp = await page.locator('#resOp').textContent();
      log(resOp.includes('255') || resOp.includes('FF') ? 'PASS' : 'FAIL', 'Explorador NOT(0) BYTE = 255', `Resultado: ${resOp}`);

      await page.screenshot({ path: path.join(OUT, 'explorador_bits.png'), fullPage: true });
    } catch (e) { log('FAIL', 'Explorador de bits', e.message); }
    await page.close();
  }

  // ---------- CALCULADORA DE TIEMPOS ----------
  {
    const page = await context.newPage();
    gatherErrors(page);
    try {
      await page.goto(BASE + '/herramientas/calculadora-tiempos/', { waitUntil: 'networkidle', timeout: 20000 });
      log('PASS', 'Calculadora de tiempos carga', 'Página accesible');

      const valInput = page.locator('#valTiempo').first();
      await valInput.click();
      await valInput.fill('1000');
      const btnConvertir = page.locator('#btnConvertirTiempo').first();
      await btnConvertir.click();
      await page.waitForTimeout(300);
      const resTiempo = await page.locator('#resTiempo').textContent();
      log(resTiempo.includes('1') ? 'PASS' : 'FAIL', 'Calculadora tiempos 1000ms→s', `Resultado: ${resTiempo}`);

      // Generar literal TIME desde valor
      const btnGenerarLiteral = page.locator('#btnGenerarLiteral').first();
      if ((await btnGenerarLiteral.count()) > 0) {
        await btnGenerarLiteral.click();
        await page.waitForTimeout(300);
        const litTime = await page.locator('#resLiteralNormalizado').textContent();
        log(litTime !== '—' && litTime.trim().length > 0 ? 'PASS' : 'FAIL', 'Calculadora tiempos generar literal', `Literal: ${litTime}`);
      }

      await page.screenshot({ path: path.join(OUT, 'calc_tiempos.png'), fullPage: true });
    } catch (e) { log('FAIL', 'Calculadora de tiempos', e.message); }
    await page.close();
  }

  // ---------- DIRECCIONAMIENTO ----------
  {
    const page = await context.newPage();
    gatherErrors(page);
    try {
      await page.goto(BASE + '/herramientas/direccionamiento/', { waitUntil: 'networkidle', timeout: 20000 });
      log('PASS', 'Direccionamiento carga', 'Página accesible');

      const dirInput = page.locator('#dirEntrada').first();
      await dirInput.click();
      await dirInput.fill('I0.0');
      const btnAnalizar = page.locator('#btnAnalizarDir').first();
      await btnAnalizar.click();
      await page.waitForTimeout(300);
      const resArea = await page.locator('#resArea').textContent();
      log(resArea.includes('Entrada') ? 'PASS' : 'FAIL', 'Direccionamiento analizar I0.0', `Área: ${resArea}`);

      const areaDir = page.locator('#areaDir').first();
      await areaDir.selectOption({ value: 'M' });
      const tipoDir = page.locator('#tipoDir').first();
      await tipoDir.selectOption({ value: 'W' });
      const numDir = page.locator('#numDir').first();
      await numDir.click();
      await numDir.fill('10');
      const btnGenerar = page.locator('#btnGenerarDir').first();
      await btnGenerar.click();
      await page.waitForTimeout(300);
      const resDirGen = await page.locator('#resDirGen').textContent();
      log(resDirGen.includes('MW10') ? 'PASS' : 'FAIL', 'Direccionamiento generar MW10', `Resultado: ${resDirGen}`);

      await page.screenshot({ path: path.join(OUT, 'direccionamiento.png'), fullPage: true });
    } catch (e) { log('FAIL', 'Direccionamiento', e.message); }
    await page.close();
  }

  // ---------- GENERADOR FB/FC ----------
  {
    const page = await context.newPage();
    gatherErrors(page);
    try {
      await page.goto(BASE + '/herramientas/generador-llamadas/', { waitUntil: 'networkidle', timeout: 20000 });
      log('PASS', 'Generador FB/FC carga', 'Página accesible');

      const btnGenerar = page.locator('#btnGenerarLlamada').first();
      await btnGenerar.click();
      await page.waitForTimeout(300);
      const resLlamada = await page.locator('#resLlamada').textContent();

      log(resLlamada.includes('FC_Escalado') ? 'PASS' : 'FAIL', 'Generador FC_Escalado', `Contiene FC_Escalado: ${resLlamada.includes('FC_Escalado')}`);
      log(resLlamada.includes('iValorCrudo') ? 'PASS' : 'FAIL', 'Generador FC_Escalado parámetro', `Contiene iValorCrudo: ${resLlamada.includes('iValorCrudo')}`);
      log(!resLlamada.includes('#rEscalado :=') ? 'PASS' : 'FAIL', 'Generador FC_Escalado sin retorno', 'No usa asignación de retorno con #');
      log(resLlamada.includes('rEscalado =>') ? 'PASS' : 'FAIL', 'Generador FC_Escalado salida conectada', `Contiene rEscalado =>`);

      const btnCopiar = page.locator('#btnCopiarLlamada').first();
      if ((await btnCopiar.count()) > 0) {
        await btnCopiar.click();
        await page.waitForTimeout(300);
        log('PASS', 'Generador FB/FC copiar código', 'Botón clickeado');
      }

      await page.screenshot({ path: path.join(OUT, 'generador_llamadas.png'), fullPage: true });
    } catch (e) { log('FAIL', 'Generador FB/FC', e.message); }
    await page.close();
  }

  // ---------- TABLA DE VARIABLES ----------
  {
    const page = await context.newPage();
    gatherErrors(page);
    try {
      await page.goto(BASE + '/herramientas/tabla-variables/', { waitUntil: 'networkidle', timeout: 20000 });
      log('PASS', 'Tabla de variables carga', 'Página accesible');

      const nombreInput = page.locator('#varNombre').first();
      await nombreInput.click();
      await nombreInput.fill('Motor1_Actual');
      const tipoSelect = page.locator('#varTipo').first();
      await tipoSelect.selectOption({ value: 'INT' });
      const dirInput = page.locator('#varDireccion').first();
      await dirInput.click();
      await dirInput.fill('MW10');
      const btnAgregar = page.locator('#btnAgregarFila').first();
      await btnAgregar.click();
      await page.waitForTimeout(500);

      const filas = await page.locator('#tbodyVars tr').count();
      log(filas > 0 ? 'PASS' : 'FAIL', 'Tabla de variables agregar fila', `${filas} fila(s)`);

      // Solapamiento: agregar MW10 otra vez (debe advertir)
      await nombreInput.click();
      await nombreInput.fill('Motor2_Actual');
      await btnAgregar.click();
      await page.waitForTimeout(500);
      const filas2 = await page.locator('#tbodyVars tr').count();
      const alerta = await page.locator('#alertaVar').isVisible();
      log(filas2 >= filas ? 'PASS' : 'FAIL', 'Tabla de variables segunda fila', `${filas2} fila(s)`);
      log(alerta ? 'PASS' : 'FAIL', 'Tabla de variables solapamiento advertencia', `alerta visible: ${alerta}`);

      const btnExportar = page.locator('#btnExportarCSV').first();
      if ((await btnExportar.count()) > 0) {
        await btnExportar.click();
        await page.waitForTimeout(500);
        log('PASS', 'Tabla de variables exportar CSV', 'Botón clickeado');
      }

      await page.screenshot({ path: path.join(OUT, 'tabla_variables.png'), fullPage: true });
    } catch (e) { log('FAIL', 'Tabla de variables', e.message); }
    await page.close();
  }

  // ---------- MÁQUINA DE ESTADOS ----------
  {
    const page = await context.newPage();
    gatherErrors(page);
    try {
      await page.goto(BASE + '/herramientas/maquina-estados/', { waitUntil: 'networkidle', timeout: 20000 });
      log('PASS', 'Máquina de estados carga', 'Página accesible');

      const estadoInicialInput = page.locator('#estadoInicial').first();
      await estadoInicialInput.click();
      await estadoInicialInput.fill('INICIO');
      await page.locator('#btnAgregarEstado').first().click();
      await page.waitForTimeout(300);
      await estadoInicialInput.click();
      await estadoInicialInput.fill('INICIO');

      const btnAnalizar = page.locator('#btnAnalizar').first();
      await btnAnalizar.click();
      await page.waitForTimeout(300);
      const resAnalisis = await page.locator('#resAnalisisTexto').textContent();
      log(resAnalisis !== '' ? 'PASS' : 'FAIL', 'Máquina de estados analizar', `Resultado generado: ${resAnalisis.length > 0}`);

      await page.screenshot({ path: path.join(OUT, 'maquina_estados.png'), fullPage: true });
    } catch (e) { log('FAIL', 'Máquina de estados', e.message); }
    await page.close();
  }

  // ---------- ASISTENTE DE ALARMAS ----------
  {
    const page = await context.newPage();
    gatherErrors(page);
    try {
      await page.goto(BASE + '/herramientas/asistente-alarmas/', { waitUntil: 'networkidle', timeout: 20000 });
      log('PASS', 'Asistente de alarmas carga', 'Página accesible');

      const idInput = page.locator('#almId').first();
      await idInput.click();
      await idInput.fill('ALM_TEST');
      const nombreInput = page.locator('#almNombre').first();
      await nombreInput.click();
      await nombreInput.fill('Alarma de prueba');
      const condicionInput = page.locator('#almCondicion').first();
      await condicionInput.click();
      await condicionInput.fill('Condición de prueba');
      const btnAgregar = page.locator('#btnAgregarAlarma').first();
      await btnAgregar.click();
      await page.waitForTimeout(300);

      const filas = await page.locator('#tbodyAlarmas tr').count();
      log(filas > 0 ? 'PASS' : 'FAIL', 'Asistente alarmas agregar fila', `${filas} fila(s)`);

      const btnExportar = page.locator('#btnExportarAlarmas').first();
      if ((await btnExportar.count()) > 0) {
        await btnExportar.click();
        await page.waitForTimeout(300);
        log('PASS', 'Asistente alarmas exportar JSON', 'Botón clickeado');
      }

      await page.screenshot({ path: path.join(OUT, 'asistente_alarmas.png'), fullPage: true });
    } catch (e) { log('FAIL', 'Asistente de alarmas', e.message); }
    await page.close();
  }

  // ---------- GENERADOR UDT ----------
  {
    const page = await context.newPage();
    gatherErrors(page);
    try {
      await page.goto(BASE + '/herramientas/generador-udt/', { waitUntil: 'networkidle', timeout: 20000 });
      log('PASS', 'Generador UDT carga', 'Página accesible');

      const udtNombre = page.locator('#udtNombre').first();
      await udtNombre.click();
      await udtNombre.fill('UDT_Motor_Test');
      // Agregar al menos un campo (requerido por el generador)
      await page.locator('#btnAgregarCampo').first().click();
      await page.waitForTimeout(300);
      const campoNombre = page.locator('.campo-nombre').first();
      if ((await campoNombre.count()) > 0) {
        await campoNombre.click();
        await campoNombre.fill('Motor');
      }
      const btnGenerarUDT = page.locator('#btnGenerarUDT').first();
      await btnGenerarUDT.click();
      await page.waitForTimeout(500);
      const resUDTJson = await page.locator('#resUDTJson').textContent();
      log(resUDTJson.includes('UDT_Motor_Test') ? 'PASS' : 'FAIL', 'Generador UDT genera JSON', `Contiene nombre: ${resUDTJson.includes('UDT_Motor_Test')}`);
      log(resUDTJson.includes('{') ? 'PASS' : 'FAIL', 'Generador UDT JSON válido', `Empieza con llave: ${resUDTJson.trim().startsWith('{')}`);

      await page.screenshot({ path: path.join(OUT, 'generador_udt.png'), fullPage: true });
    } catch (e) { log('FAIL', 'Generador UDT', e.message); }
    await page.close();
  }

  // ---------- EXPLORADOR DE DEPENDENCIAS ----------
  {
    const page = await context.newPage();
    gatherErrors(page);
    try {
      await page.goto(BASE + '/dependencias/', { waitUntil: 'networkidle', timeout: 20000 });
      log('PASS', 'Explorador de dependencias carga', 'Página accesible');

      const recursoSel = page.locator('#recursoSel').first();
      await recursoSel.selectOption({ value: 'fb-motor' });
      await page.waitForTimeout(500);
      const resDirectas = await page.locator('#resDirectas').textContent();
      log(resDirectas.toLowerCase().includes('udt') ? 'PASS' : 'FAIL', 'Explorador dependencias seleccionar recurso', `fb-motor → ${resDirectas.trim().slice(0, 80)}`);

      await page.screenshot({ path: path.join(OUT, 'dependencias.png'), fullPage: true });
    } catch (e) { log('FAIL', 'Explorador de dependencias', e.message); }
    await page.close();
  }

  // ---------- CENTRO DE DESCARGAS ----------
  {
    const page = await context.newPage();
    gatherErrors(page);
    try {
      await page.goto(BASE + '/descargas/', { waitUntil: 'networkidle', timeout: 20000 });
      log('PASS', 'Centro de descargas carga', 'Página accesible');

      const buscador = page.locator('#buscador').first();
      await buscador.click();
      await buscador.fill('FC_Escalado');
      await page.waitForTimeout(500);
      const filas = await page.locator('#tbodyDescargas tr').count();
      log(filas > 0 ? 'PASS' : 'FAIL', 'Centro de descargas buscar', `${filas} fila(s)`);

      await page.screenshot({ path: path.join(OUT, 'descargas.png'), fullPage: true });
    } catch (e) { log('FAIL', 'Centro de descargas', e.message); }
    await page.close();
  }

  // ---------- BÚSQUEDA PAGEFIND ----------
  {
    const page = await context.newPage();
    gatherErrors(page);
    try {
      await page.goto(BASE + '/buscar/', { waitUntil: 'networkidle', timeout: 20000 });
      log('PASS', 'Búsqueda carga', 'Página accesible');
      const h1 = await page.locator('h1').count();
      log(h1 > 0 ? 'PASS' : 'FAIL', 'Búsqueda tiene h1', `${h1} elemento(s)`);
      const query = page.getByLabel('Texto de búsqueda', { exact: true });
      await query.waitFor({ state: 'visible', timeout: 10000 });
      log('PASS', 'Buscador etiqueta visible asociada', await query.getAttribute('id'));
      const originalTheme = await page.locator('html').getAttribute('data-theme');
      for (const theme of ['dark', 'light']) {
        await page.locator('html').evaluate((html, value) => html.setAttribute('data-theme', value), theme);
        const styles = await query.evaluate(input => {
          const s = getComputedStyle(input);
          const placeholder = getComputedStyle(input, '::placeholder');
          const luminance = value => {
            const channels = value.match(/[\d.]+/g).slice(0, 3).map(Number);
            return channels.map(n => n / 255).map(n => n <= 0.04045 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4)
              .reduce((acc, n, i) => acc + n * [0.2126, 0.7152, 0.0722][i], 0);
          };
          const contrast = (a, b) => {
            const l = [luminance(a), luminance(b)].sort((x, y) => y - x);
            return (l[0] + 0.05) / (l[1] + 0.05);
          };
          const expected = getComputedStyle(document.documentElement).getPropertyValue('--sl-color-dark').trim();
          const probe = document.createElement('span');
          probe.style.backgroundColor = expected;
          input.parentElement.append(probe);
          const surface = getComputedStyle(probe).backgroundColor;
          probe.remove();
          return { surfaceMatches: s.backgroundColor === surface, text: contrast(s.color, s.backgroundColor),
            placeholder: contrast(placeholder.color, s.backgroundColor), opacity: Number(placeholder.opacity) };
        });
        log(styles.surfaceMatches && styles.text >= 4.5 && styles.placeholder >= 4.5 && styles.opacity === 1 ? 'PASS' : 'FAIL',
          'Pagefind contraste ' + theme, JSON.stringify(styles));
        await page.screenshot({path: path.join(OUT, 'buscar-' + theme + '.png'), fullPage: true});
      }
      await page.locator('html').evaluate((html, value) => value === null ? html.removeAttribute('data-theme') : html.setAttribute('data-theme', value), originalTheme);
      await query.fill('FC_Escalado');
      const result = page.locator('#pagefind-search a[href*="/biblioteca/ficha/fc-escalado/"]').first();
      await result.waitFor({ state: 'visible', timeout: 15000 });
      log('PASS', 'Pagefind devuelve ficha FC_Escalado', await result.getAttribute('href'));
      await page.screenshot({ path: path.join(OUT, 'buscar.png'), fullPage: true });
    } catch (e) { log('FAIL', 'Búsqueda', e.message); }
    await page.close();
  }

  // ---------- NAVEGACIÓN MÓVIL (320px) ----------
  {
    const page = await browser.newPage({
      ignoreHTTPSErrors: true,
      viewport: { width: 320, height: 900 },
      permissions: ['clipboard-read', 'clipboard-write'],
    });
    try {
      const res = await page.goto(BASE + '/', { waitUntil: 'networkidle', timeout: 20000 });
      log(res.status() === 200 ? 'PASS' : 'FAIL', 'Móvil portada carga', `HTTP ${res.status()}`);
      const sw = await page.evaluate(() => document.documentElement.scrollWidth);
      const vw = 320;
      log(sw <= vw + 2 ? 'PASS' : 'FAIL', 'Móvil portada sin overflow', `scrollWidth ${sw}px ≤ ${vw}px`);
      const btnMenu = page.locator('#mobile-menu-toggle').first();
      if ((await btnMenu.count()) > 0) {
        await btnMenu.click();
        await page.waitForTimeout(300);
        log('PASS', 'Móvil menú hamburguesa', 'Botón clickeado');
      }
    } catch (e) { log('FAIL', 'Móvil portada', e.message); }
    await page.close();
  }

  // ---------- TEMAS CLARO/OSCURO ----------
  {
    const page = await context.newPage();
    gatherErrors(page);
    try {
      await page.goto(BASE + '/', { waitUntil: 'networkidle', timeout: 20000 });
      log('PASS', 'Tema carga', 'Página accesible');
      const btnTheme = page.locator('#theme-toggle').first();
      if ((await btnTheme.count()) > 0) {
        const temaInicial = await page.locator('html').getAttribute('data-theme');
        log(['dark', 'light', null].includes(temaInicial) ? 'PASS' : 'FAIL', 'Tema inicial válido', `data-theme="${temaInicial}"`);
        await btnTheme.click();
        await page.waitForTimeout(300);
        const temaTrasClick = await page.locator('html').getAttribute('data-theme');
        log(temaTrasClick !== temaInicial ? 'PASS' : 'FAIL', 'Tema cambia al hacer clic', `antes: ${temaInicial}, después: ${temaTrasClick}`);
      }
      await page.screenshot({ path: path.join(OUT, 'tema.png'), fullPage: true });
    } catch (e) { log('FAIL', 'Tema', e.message); }
    await page.close();
  }

  // ---------- RUTAS HISTÓRICAS ----------
  {
    const rutasHistoricas = ['/biblioteca/ficha/fc-escalado/', '/biblioteca/ficha/fb-alarmlatch/'];
    for (const r of rutasHistoricas) {
      const page = await context.newPage();
      gatherErrors(page);
      try {
        const res = await page.goto(BASE + r, { waitUntil: 'networkidle', timeout: 20000 });
        log(res.status() === 200 ? 'PASS' : 'FAIL', `Ruta histórica ${r}`, `HTTP ${res.status()}`);
      } catch (e) { log('FAIL', `Ruta histórica ${r}`, e.message); }
      await page.close();
    }
  }

  await browser.close();

  console.log('\n=== RESUMEN PLAYWRIGHT ===');
  console.log(`PASS: ${passed}`);
  console.log(`FAIL: ${failed}`);
  console.log(`\n=== ERRORES JAVASCRIPT (${errors.length}) ===`);
  errors.forEach(e => console.log('- ' + e));
  process.exit(failed > 0 || errors.length > 0 ? 1 : 0);
})();
