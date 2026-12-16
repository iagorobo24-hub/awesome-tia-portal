const assert=require('node:assert/strict');
const fs=require('node:fs');const path=require('node:path');
const {chromium}=require('playwright');const {startServer,server,BASE}=require('../test-server.cjs');const axe=require('axe-core');
(async()=>{
 const port=await startServer(0),base='http://127.0.0.1:'+port+BASE.replace(/\/$/,'');
 const browser=await chromium.launch();const out=path.join(__dirname,'..','screenshots_rec','laboratory');fs.mkdirSync(out,{recursive:true});
 let checks=0;const check=(condition,label)=>{assert.ok(condition,label);checks++;console.log('PASS',label)};
 try{
  const context=await browser.newContext({viewport:{width:1366,height:900},acceptDownloads:true,permissions:['clipboard-read','clipboard-write']});const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.accept());
  const go=async(p)=>{const response=await page.goto(base+p,{waitUntil:'networkidle'});check(response.ok(),'HTTP '+p)};
  const lab='/herramientas/';
  const download=async(selector)=>{const pending=page.waitForEvent('download');await page.locator(selector).click();const result=await pending;return fs.readFileSync(await result.path(),'utf8')};
  await go(lab+'simulador-temporizadores/');check(await page.locator('#lab-results').isVisible(),'TON initial');
  await page.locator('#lab-pt').fill('200');await page.locator('#lab-input').fill('0 1 1 1 0');await page.locator('#lab-run').click();
  check((await page.locator('#lab-rows tr').allTextContents()).length===5,'Five samples');check((await page.locator('#lab-rows tr').nth(3).locator('td').allTextContents()).join(',')==='300,1,1,200','TON boundary');
  await page.locator('#lab-mode').selectOption('TOF');await page.locator('#lab-run').click();check((await page.locator('#lab-rows tr').nth(4).locator('td').allTextContents()).join(',')==='400,0,1,0','TOF falling edge');
  await page.locator('#lab-mode').selectOption('TP');await page.locator('#lab-run').click();check((await page.locator('#lab-rows tr').nth(3).locator('td').allTextContents()).join(',')==='300,1,0,200','TP expiry');
  check((await download('#lab-export')).includes('300,1,0,200'),'Trace CSV');await page.locator('#lab-pt').fill('0');await page.locator('#lab-run').click();check(await page.locator('#lab-export').isDisabled()&&!await page.locator('#lab-results').isVisible(),'Invalid PT invalidates output');
  await page.locator('#lab-reset').click();check(await page.locator('#lab-results').isVisible(),'Reset');
  await go(lab+'simulador-histeresis/');await page.locator('#lab-input').fill('39 60 50 40');await page.locator('#lab-run').click();check((await page.locator('#lab-rows tr').nth(2).locator('td').allTextContents()).join(',')==='2,50,1,0','Hysteresis hold');
  await go(lab+'mapa-memoria/');check((await page.locator('#lab-conflicts').innerText()).includes('MW10 ↔ MB11'),'True overlap');await page.locator('#lab-area').selectOption('M');check(await page.locator('#lab-window [data-occupied=overlap]').count()===8,'Eight overlapping bits');await page.locator('#lab-input').fill('I0.8');await page.locator('#lab-run').click();check(await page.locator('#lab-export').isDisabled(),'Reject invalid address');
  await go(lab+'comparar-tipos/');check((await page.locator('#lab-rows tr').filter({hasText:'SINT'}).first().innerText()).includes('-1'),'Signed pattern');await page.locator('#lab-mode').selectOption('value');await page.locator('#lab-input').fill('256');await page.locator('#lab-run').click();check((await page.locator('#lab-rows tr').first().innerText()).includes('Fuera de rango'),'No silent truncation');
  await go(lab+'tabla-variables/');await page.locator('#varExample').click();check(await page.locator('#tbodyVars tr').count()===4&&!await page.locator('#alertaVar').isVisible(),'Example no false overlap');
  await page.locator('#varArea').selectOption('A');check(await page.locator('#tbodyVars tr').count()===1,'Area filter');await page.locator('#varArea').selectOption('');
  await page.getByRole('button',{name:'Editar Confirmacion',exact:true}).click();await page.locator('#varDireccion').fill('I0.0');await page.locator('#btnAgregarFila').click();check(await page.locator('#tbodyVars [data-conflict]').count()===2,'Exact bit overlap after edit');
  const json=await download('#varExportJSON');check(JSON.parse(json).signals.length===4,'JSON export');
  await page.locator('#varImport').setInputFiles({name:'invalid.csv',mimeType:'text/csv',buffer:Buffer.from('bad')});await page.locator('#varLoad').click();await page.waitForFunction(()=>document.querySelector('#varImportStatus').textContent.includes('No se modificó'));check(await page.locator('#tbodyVars tr').count()===4,'Atomic invalid import');
  await page.locator('#varImport').setInputFiles({name:'lista.json',mimeType:'application/json',buffer:Buffer.from(json)});await page.locator('#varLoad').click();await page.waitForFunction(()=>document.querySelector('#varImportStatus').textContent.includes('4 señales importadas'));check(await page.locator('#tbodyVars tr').count()===4,'JSON round trip');
  await page.locator('#varImport').setInputFiles({name:'lista.csv',mimeType:'text/csv',buffer:Buffer.from('Nombre,Tipo,Dirección,Grupo,Comentario\r\nB,BOOL,I0.1,Motor,"a,b"')});await page.locator('#varLoad').click();await page.waitForFunction(()=>document.querySelector('#varImportStatus').textContent.includes('1 señales importadas'));check((await page.locator('#tbodyVars').innerText()).includes('a,b'),'CSV quoted import');
  await go(lab+'maquina-estados/');await page.locator('#stateExample').click();await page.locator('#stateStart').click();await page.locator('#stateStep').click();check((await page.locator('#stateCurrent').innerText()).includes('MARCHA'),'Sequence START');await page.locator('#stateDiagram button').first().click();check((await page.locator('#stateCurrent').innerText()).includes('PARADA'),'Diagram event');check(JSON.parse(await download('#stateExport')).transitions.length===3,'Sequence design export');
  await go(lab+'calculadora-analogica/');await page.locator('#valorObjetivo').fill('3.14159');check((await page.locator('#inversoMeta').innerText()).includes('Cuantización'),'Inverse residual');await page.locator('#rawSlider').fill('13824');check(await page.locator('#raw').inputValue()==='13824','Slider sync');
  await go(lab+'explorador-bits/');await page.locator('#valorPalabra').fill('0');await page.locator('#contenedorBits [data-index="0"]').click();check((await page.locator('#palDec').innerText())==='1'&&(await page.locator('#valorPalabra').inputValue())==='0x01','Bit and input sync');
  await page.locator('#valorPalabra').fill('1.5');check((await page.locator('#palDec').innerText())==='—','Fraction rejected');
  await go(lab+'generador-udt/');await page.locator('.campo-nombre').first().fill('Marcha');await page.locator('#btnGenerarUDT').click();check(await page.locator('#udtPreviewRows tr').count()===1,'UDT preview');await page.locator('.campo-nombre').first().fill('Cambio');check(await page.locator('#udtDownload').isDisabled(),'No stale UDT export');
  await go(lab+'asistente-alarmas/');await page.locator('#almId').fill('ALM1');await page.locator('#almNombre').fill('Motor');await page.locator('#almCondicion').fill('Condicion');await page.locator('#btnAgregarAlarma').click();await page.getByRole('button',{name:'Editar ALM1',exact:true}).click();await page.locator('#almNombre').fill('Bomba');await page.locator('#btnAgregarAlarma').click();check((await page.locator('#tbodyAlarmas').innerText()).includes('Bomba'),'Edit alarm');await page.locator('#alarmFilter').fill('no existe');check(await page.locator('#tbodyAlarmas tr').count()===0,'Alarm filter');
  await go('/dependencias/');await page.locator('#recursoSel').selectOption('fb-motor');check(await page.locator('#dependencyVisual .lab-graph-focus').count()===1,'Canonical focused graph');
  for(const width of [320,768,1366])for(const theme of ['dark','light']){
   await page.setViewportSize({width,height:900});await page.evaluate(t=>localStorage.setItem('tia-portal-theme',t),theme);
   for(const slug of ['', 'simulador-temporizadores/','simulador-histeresis/','mapa-memoria/','comparar-tipos/','tabla-variables/','maquina-estados/']){
    await go(lab+slug);if(slug==='tabla-variables/')await page.locator('#varExample').click();if(slug==='maquina-estados/'){await page.locator('#stateExample').click();await page.locator('#stateStart').click()}
    check(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+1),'No overflow '+slug+' '+width+' '+theme);
    await page.screenshot({path:path.join(out,(slug.replace('/','')||'hub')+'-'+width+'-'+theme+'.png'),fullPage:true});
    if(width!==768){await page.addScriptTag({content:axe.source});const a=await page.evaluate(()=>axe.run());check(a.violations.length===0,'Axe '+slug+' '+width+' '+theme+' '+JSON.stringify(a.violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)}))))}
   }
  }
  check(errors.length===0,'No browser exceptions: '+errors.join('; '));console.log('WEB-FIN 06: '+checks+' comprobaciones');
 }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
